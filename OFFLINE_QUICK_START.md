# Offline Functionality - Quick Start Guide

## 🚀 Getting Started

This guide will help you implement offline functionality in your Torchbearer training app step by step.

---

## Step 1: Install Dependencies

Run the following command to install required packages:

```bash
npm install @react-native-community/netinfo@^11.3.1
```

**Optional (for future enhancements):**
```bash
npm install expo-sqlite@~14.0.3 react-native-mmkv@^2.12.2
```

---

## Step 2: Update App.js

Wrap your app with the NetworkProvider:

```javascript
// App.js
import { NetworkProvider } from './src/context/NetworkContext';

export default function App() {
    return (
        <AuthProvider>
            <NetworkProvider>  {/* Add this */}
                <StatusBar style="dark" />
                <NavigationContainer>
                    <Navigation />
                </NavigationContainer>
            </NetworkProvider>  {/* Add this */}
        </AuthProvider>
    );
}
```

---

## Step 3: Add Offline Banner to Screens

Add the OfflineBanner component to your main screens:

```javascript
// Example: DashboardScreen.js
import OfflineBanner from '../components/OfflineBanner';

export default function DashboardScreen({ navigation }) {
    return (
        <View style={styles.container}>
            <OfflineBanner />  {/* Add this at the top */}
            <ScrollView>
                {/* Your existing content */}
            </ScrollView>
        </View>
    );
}
```

Add to these screens:
- ✅ DashboardScreen.js
- ✅ MyCoursesScreen.js
- ✅ ModuleScreen.js
- ✅ MaterialViewerScreen.js
- ✅ ProfileScreen.js
- ✅ RewardsScreen.js

---

## Step 4: Update MaterialViewerScreen for Offline Support

Modify the handleMarkComplete function to use the sync queue:

```javascript
// MaterialViewerScreen.js
import { useNetwork } from '../context/NetworkContext';
import { syncQueueManager } from '../services/syncQueueManager';

export default function MaterialViewerScreen({ route, navigation }) {
    const { isConnected } = useNetwork();
    
    const handleMarkComplete = async () => {
        if (completing) return;
        setCompleting(true);
        
        try {
            if (!isConnected) {
                // Queue for offline sync
                await syncQueueManager.enqueue('complete_day', { dayId });
                Alert.alert(
                    'Saved Offline', 
                    'Your progress will sync when you\'re back online.'
                );
                navigation.goBack();
            } else {
                // Online - sync immediately
                const response = await api.post(`/api/training-days/${dayId}/complete`, {});
                if (response.data.success || response.data.queued) {
                    navigation.goBack();
                } else {
                    throw new Error(response.data.message || 'Failed to mark as complete');
                }
            }
        } catch (error) {
            console.error('Error marking day as complete:', error);
            const errorMessage = error.response?.data?.message || error.message || 'Failed to mark day as complete. Please try again.';
            Alert.alert('Error', errorMessage);
        } finally {
            setCompleting(false);
        }
    };
}
```

---

## Step 5: (Optional) Replace API Service

If you want full offline support with automatic caching:

1. **Backup your current api.js:**
   ```bash
   cp src/services/api.js src/services/api-backup.js
   ```

2. **Replace with offline-enabled version:**
   ```bash
   cp src/services/api-offline.js src/services/api.js
   ```

3. **Test thoroughly** - the new API service will:
   - ✅ Automatically cache GET requests
   - ✅ Queue POST/PUT/DELETE when offline
   - ✅ Serve cached data when offline
   - ✅ Auto-sync when connection restored

---

## Step 6: Test Offline Functionality

### Test Scenario 1: View Cached Content
1. Open the app while online
2. Navigate through a few training days
3. Enable Airplane Mode
4. Navigate back - you should see cached content
5. Check for offline banner at the top

### Test Scenario 2: Complete Day Offline
1. Enable Airplane Mode
2. Open a training day
3. Click "MARK COMPLETED"
4. Should see "Saved Offline" message
5. Disable Airplane Mode
6. Wait a few seconds - should see "Syncing..." banner
7. Verify completion synced on server

### Test Scenario 3: Cache Expiration
1. Clear app data
2. Open app while online
3. Wait for cache TTL to expire (or manually clear cache)
4. Go offline
5. Should see "No cached data" message for expired items

---

## Step 7: Add Network Status Indicator (Optional)

Add a network status indicator to your profile or settings screen:

```javascript
// ProfileScreen.js
import { useNetwork } from '../context/NetworkContext';

export default function ProfileScreen() {
    const { isConnected, syncStatus } = useNetwork();
    
    return (
        <View>
            {/* Network Status Card */}
            <View style={styles.networkCard}>
                <Text style={styles.networkLabel}>Network Status</Text>
                <Text style={styles.networkStatus}>
                    {isConnected ? '🟢 Online' : '🔴 Offline'}
                </Text>
                
                {syncStatus.queueCount > 0 && (
                    <Text style={styles.queueInfo}>
                        {syncStatus.queueCount} items waiting to sync
                    </Text>
                )}
            </View>
        </View>
    );
}
```

---

## 🎯 What You Get

After completing these steps, your app will:

✅ **Work offline** - Users can view cached training materials  
✅ **Queue actions** - Completions are saved and synced later  
✅ **Show status** - Clear indicators for offline/syncing states  
✅ **Auto-sync** - Automatically syncs when connection restored  
✅ **Cache smart** - Different TTLs for different data types  
✅ **Handle errors** - Graceful degradation and retry logic  

---

## 📊 Monitoring & Debugging

### View Cache Stats

Add this to your settings/debug screen:

```javascript
import { cacheManager } from '../services/cacheManager';

const stats = await cacheManager.getStats();
console.log('Cache stats:', stats);
// Output: { totalEntries: 15, validEntries: 12, expiredEntries: 3, totalSizeMB: "2.45" }
```

### View Sync Queue

```javascript
import { syncQueueManager } from '../services/syncQueueManager';

const queue = await syncQueueManager.getQueue();
console.log('Pending sync items:', queue);
```

### Clear Cache (for testing)

```javascript
await cacheManager.clearAll();
console.log('Cache cleared');
```

---

## 🐛 Troubleshooting

### Issue: "Cannot find module '@react-native-community/netinfo'"

**Solution:**
```bash
npm install @react-native-community/netinfo
# Then rebuild
npx expo start -c
```

### Issue: Sync not triggering when online

**Solution:**
- Check NetworkContext is properly wrapped in App.js
- Verify NetInfo is detecting connection changes
- Check console for sync logs

### Issue: Cached data not showing offline

**Solution:**
- Ensure you visited the screen while online first (to cache data)
- Check cache TTL hasn't expired
- Verify cacheManager.get() is returning data

---

## 🚀 Next Steps

Once basic offline functionality is working:

1. **Add File Caching** - Download PDFs for offline viewing
2. **Implement SQLite** - For more robust data storage
3. **Add Download Manager** - Let users download entire days
4. **Optimize Cache Size** - Auto-delete old cached items
5. **Add Conflict Resolution** - Handle multi-device scenarios

Refer to `OFFLINE_IMPLEMENTATION_PLAN.md` for the complete roadmap.

---

## 📞 Need Help?

- Check the full implementation plan: `OFFLINE_IMPLEMENTATION_PLAN.md`
- Review example code in `src/services/` and `src/context/`
- Test with the scenarios above
- Monitor console logs for debugging info

---

**Last Updated**: February 2, 2026  
**Version**: 1.0
