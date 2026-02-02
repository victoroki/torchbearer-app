# Torchbearer App - Offline Functionality Implementation Plan

## 📋 Executive Summary

This document outlines a comprehensive strategy to make the Torchbearer training app fully functional offline, ensuring learners can access their training materials, complete lessons, and track progress without an internet connection.

---

## 🎯 Goals

1. **Access Training Materials Offline**: Cache PDFs, videos, and course content locally
2. **Track Progress Offline**: Record lesson completions and quiz scores locally
3. **Seamless Sync**: Automatically sync data when connection is restored
4. **Zero Data Loss**: Queue all user actions for reliable sync
5. **Clear UI Feedback**: Show offline status and sync progress
6. **Performance**: Fast app experience regardless of connection

---

## 🏗️ Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                     React Native App                         │
├─────────────────────────────────────────────────────────────┤
│  UI Layer (Screens)                                          │
│    ↓ ↑                                                       │
│  Offline Context (Network State + Sync Status)               │
│    ↓ ↑                                                       │
│  Data Layer                                                  │
│  ┌──────────────┬──────────────┬──────────────────────┐    │
│  │ Cache Manager│ Sync Queue   │ File Cache Manager   │    │
│  │ (AsyncStorage│ (Pending     │ (expo-file-system)   │    │
│  │  + SQLite)   │  Actions)    │                      │    │
│  └──────────────┴──────────────┴──────────────────────┘    │
│    ↓ ↑            ↓ ↑            ↓ ↑                        │
│  API Interceptor (axios)                                     │
│    ↓ ↑                                                       │
├─────────────────────────────────────────────────────────────┤
│  Network Layer                                               │
│  ┌─────────────────────────────────────────────────────┐   │
│  │ Online: Direct API → Cache → UI                     │   │
│  │ Offline: Cache → UI, Queue Actions                  │   │
│  │ Reconnect: Sync Queue → API → Update Cache          │   │
│  └─────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

---

## 📦 Required Dependencies

```json
{
  "@react-native-community/netinfo": "^11.3.1",     // Network state detection
  "expo-sqlite": "~14.0.3",                         // Local database
  "react-native-mmkv": "^2.12.2",                   // Fast key-value storage
  "expo-file-system": "~19.0.21"                    // Already installed - file caching
}
```

**Why these choices:**
- **NetInfo**: Industry standard for network detection in React Native
- **expo-sqlite**: Relational database for structured data (courses, progress)
- **react-native-mmkv**: 30x faster than AsyncStorage for frequent reads/writes
- **expo-file-system**: Already in your project, perfect for PDF/media caching

---

## 🔧 Implementation Components

### 1. Network State Management

**File**: `src/context/NetworkContext.js`

**Responsibilities:**
- Monitor network connectivity in real-time
- Provide connection status to all components
- Trigger sync when connection is restored
- Expose offline mode state

**Key Features:**
```javascript
const { isConnected, isOfflineMode, connectionType } = useNetwork();
```

---

### 2. Local Database Schema (SQLite)

**File**: `src/services/database.js`

**Tables:**

```sql
-- Training Programs
CREATE TABLE training_programs (
  id INTEGER PRIMARY KEY,
  title TEXT NOT NULL,
  image_url TEXT,
  status TEXT,
  total_days INTEGER,
  synced_at TIMESTAMP,
  updated_at TIMESTAMP
);

-- Training Days
CREATE TABLE training_days (
  id INTEGER PRIMARY KEY,
  program_id INTEGER,
  day_number INTEGER,
  title TEXT,
  description TEXT,
  is_locked BOOLEAN,
  is_completed BOOLEAN,
  is_revision BOOLEAN,
  is_exam BOOLEAN,
  synced_at TIMESTAMP,
  FOREIGN KEY (program_id) REFERENCES training_programs(id)
);

-- Materials
CREATE TABLE materials (
  id INTEGER PRIMARY KEY,
  day_id INTEGER,
  title TEXT,
  type TEXT,
  file_url TEXT,
  local_path TEXT,        -- Path to cached file
  size TEXT,
  is_downloaded BOOLEAN,
  synced_at TIMESTAMP,
  FOREIGN KEY (day_id) REFERENCES training_days(id)
);

-- User Progress
CREATE TABLE user_progress (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  day_id INTEGER,
  completed_at TIMESTAMP,
  synced BOOLEAN DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (day_id) REFERENCES training_days(id)
);

-- Sync Queue (for offline actions)
CREATE TABLE sync_queue (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  action_type TEXT,      -- 'complete_day', 'register_certificate', etc.
  endpoint TEXT,
  method TEXT,           -- 'POST', 'PUT', 'DELETE'
  payload TEXT,          -- JSON string
  retry_count INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  error_message TEXT
);
```

---

### 3. Cache Manager

**File**: `src/services/cacheManager.js`

**Responsibilities:**
- Store API responses in SQLite
- Retrieve cached data when offline
- Implement cache invalidation strategies
- Handle cache size limits

**Key Methods:**
```javascript
// Store data
await cacheManager.set('training_programs', data, { ttl: 3600 });

// Retrieve data
const programs = await cacheManager.get('training_programs');

// Clear old cache
await cacheManager.clearExpired();
```

**Caching Strategy:**
- **Training Programs**: Cache for 24 hours
- **Training Days**: Cache for 24 hours
- **Materials List**: Cache for 7 days
- **User Progress**: Always fetch fresh when online, use cache offline

---

### 4. File Cache Manager

**File**: `src/services/fileCacheManager.js`

**Responsibilities:**
- Download and cache PDF files locally
- Manage storage space (auto-delete old files)
- Provide local file paths for offline viewing
- Track download progress

**Key Features:**
```javascript
// Download material for offline use
await fileCacheManager.downloadMaterial(materialId, fileUrl);

// Get local path (returns cached path or null)
const localPath = await fileCacheManager.getLocalPath(materialId);

// Check if material is cached
const isCached = await fileCacheManager.isCached(materialId);

// Clear cache for a specific day/program
await fileCacheManager.clearCache({ dayId: 5 });
```

**Storage Strategy:**
- Store files in `FileSystem.documentDirectory + 'materials/'`
- Limit total cache size to 500MB
- Auto-delete least recently used files when limit reached
- Priority: Current day > Next 3 days > Previous days

---

### 5. Sync Queue Manager

**File**: `src/services/syncQueueManager.js`

**Responsibilities:**
- Queue user actions when offline
- Retry failed requests with exponential backoff
- Sync queue when connection restored
- Handle conflicts (e.g., duplicate completions)

**Queued Actions:**
1. Mark day as complete
2. Register for certificate
3. Submit quiz/exam answers
4. Update profile information

**Sync Process:**
```
1. Detect connection restored
2. Fetch queue from SQLite (ORDER BY created_at ASC)
3. For each queued action:
   a. Send API request
   b. If success: Remove from queue, update local cache
   c. If fail: Increment retry_count, store error
   d. If retry_count > 5: Mark as failed, notify user
4. Update UI with sync status
```

---

### 6. API Interceptor Enhancement

**File**: `src/services/api.js` (modify existing)

**Enhancements:**
```javascript
// Request Interceptor
api.interceptors.request.use(async (config) => {
  // Check if offline
  const isConnected = await NetInfo.fetch().then(state => state.isConnected);
  
  if (!isConnected && config.method === 'get') {
    // Try to serve from cache
    const cachedData = await cacheManager.get(config.url);
    if (cachedData) {
      return Promise.reject({
        isOfflineCache: true,
        data: cachedData
      });
    }
  }
  
  if (!isConnected && ['post', 'put', 'delete'].includes(config.method)) {
    // Queue the action
    await syncQueueManager.enqueue({
      endpoint: config.url,
      method: config.method,
      payload: config.data
    });
    
    return Promise.reject({
      isOfflineQueued: true,
      message: 'Action queued for sync when online'
    });
  }
  
  return config;
});

// Response Interceptor
api.interceptors.response.use(
  async (response) => {
    // Cache successful GET responses
    if (response.config.method === 'get') {
      await cacheManager.set(response.config.url, response.data);
    }
    return response;
  },
  async (error) => {
    // Handle offline cache responses
    if (error.isOfflineCache) {
      return { data: error.data, fromCache: true };
    }
    
    if (error.isOfflineQueued) {
      return { data: { success: true, queued: true }, fromCache: false };
    }
    
    return Promise.reject(error);
  }
);
```

---

### 7. Offline Context Provider

**File**: `src/context/OfflineContext.js`

**Provides:**
```javascript
const {
  isConnected,           // Boolean: network status
  isOfflineMode,         // Boolean: user-forced offline mode
  syncStatus,            // Object: { syncing, queueCount, lastSync }
  toggleOfflineMode,     // Function: manually enable/disable offline
  syncNow,               // Function: trigger manual sync
  downloadForOffline     // Function: download materials for a day
} = useOffline();
```

---

## 🎨 UI/UX Implementation

### 1. Offline Indicator Banner

**Component**: `src/components/OfflineBanner.js`

```javascript
// Shows at top of screen when offline
<OfflineBanner 
  isConnected={isConnected}
  syncStatus={syncStatus}
/>
```

**States:**
- 🔴 **Offline**: "You're offline. Changes will sync when connected."
- 🟡 **Syncing**: "Syncing 3 items..." (with progress)
- 🟢 **Synced**: "All changes synced" (auto-hide after 3s)

---

### 2. Download for Offline Button

**Location**: ModuleScreen (per training day)

```javascript
<TouchableOpacity onPress={() => downloadDayMaterials(dayId)}>
  <Text>📥 Download for Offline</Text>
</TouchableOpacity>
```

**Features:**
- Show download progress (0-100%)
- Display total size before download
- Allow cancellation
- Show "Downloaded ✓" when complete

---

### 3. Cached Content Indicator

**Location**: Material cards

```javascript
{isCached && <Text style={styles.cachedBadge}>📥 Available Offline</Text>}
```

---

### 4. Settings Screen Addition

**New Section**: Offline Settings

```
OFFLINE MODE
├─ Enable Offline Mode          [Toggle]
├─ Auto-download new materials   [Toggle]
├─ Download quality              [High/Medium/Low]
├─ Cache size limit              [500MB ▼]
└─ Clear cached materials        [Button]

STORAGE USAGE
├─ Cached materials: 245 MB
├─ Database: 12 MB
└─ Total: 257 MB / 500 MB
```

---

## 🔄 Data Sync Strategies

### Strategy 1: Optimistic UI Updates

**When**: User marks a day as complete offline

```javascript
// 1. Update UI immediately
setDayCompleted(dayId, true);

// 2. Update local database
await db.markDayComplete(dayId);

// 3. Queue for sync
await syncQueue.enqueue('complete_day', { dayId });

// 4. When online, sync and reconcile
```

**Benefits:**
- Instant feedback
- App feels fast
- No waiting for network

---

### Strategy 2: Background Sync

**When**: App comes online

```javascript
NetInfo.addEventListener(state => {
  if (state.isConnected && !wasPreviouslyConnected) {
    // Connection restored
    syncQueueManager.syncAll();
  }
});
```

**Process:**
1. Sync user progress first (completions, scores)
2. Sync profile updates
3. Fetch latest course data
4. Update local cache

---

### Strategy 3: Conflict Resolution

**Scenario**: User completes Day 5 offline, but server shows Day 4 incomplete

**Resolution:**
```javascript
if (serverProgress.lastCompletedDay < localProgress.lastCompletedDay) {
  // Local is ahead - sync local to server
  await syncLocalProgressToServer();
} else if (serverProgress.lastCompletedDay > localProgress.lastCompletedDay) {
  // Server is ahead - user may have used another device
  // Show conflict resolution dialog
  showConflictDialog({
    local: localProgress,
    server: serverProgress,
    onResolve: (choice) => {
      if (choice === 'keep_server') {
        updateLocalFromServer();
      } else {
        syncLocalToServer();
      }
    }
  });
}
```

---

## 📊 Performance Optimizations

### 1. Lazy Loading

- Only cache materials for current day + next 2 days by default
- Load older materials on-demand

### 2. Compression

- Compress cached JSON data with gzip
- Store compressed PDFs when possible

### 3. Pagination

- Cache only first 20 training days initially
- Load more as user progresses

### 4. Debouncing

- Debounce sync operations (wait 5s after last action)
- Batch multiple completions into single API call

---

## 🧪 Testing Strategy

### Unit Tests

```javascript
// Test cache manager
test('should cache and retrieve training programs', async () => {
  await cacheManager.set('programs', mockData);
  const cached = await cacheManager.get('programs');
  expect(cached).toEqual(mockData);
});

// Test sync queue
test('should queue action when offline', async () => {
  await syncQueue.enqueue('complete_day', { dayId: 5 });
  const queue = await syncQueue.getAll();
  expect(queue).toHaveLength(1);
});
```

### Integration Tests

1. **Offline to Online Transition**
   - Complete 3 days offline
   - Reconnect
   - Verify all 3 sync successfully

2. **File Download**
   - Download 5 PDFs
   - Go offline
   - Verify all PDFs open correctly

3. **Cache Invalidation**
   - Cache data with 1-hour TTL
   - Wait 1 hour
   - Verify fresh data fetched when online

---

## 🚀 Implementation Phases

### Phase 1: Foundation (Week 1)
- [ ] Install dependencies
- [ ] Set up SQLite database
- [ ] Create NetworkContext
- [ ] Implement basic cache manager

### Phase 2: Core Offline (Week 2)
- [ ] Implement file cache manager
- [ ] Create sync queue system
- [ ] Update API interceptors
- [ ] Add offline UI indicators

### Phase 3: Advanced Features (Week 3)
- [ ] Implement download for offline
- [ ] Add conflict resolution
- [ ] Create offline settings screen
- [ ] Optimize performance

### Phase 4: Testing & Polish (Week 4)
- [ ] Write unit tests
- [ ] Conduct integration testing
- [ ] User acceptance testing
- [ ] Bug fixes and refinements

---

## 🎯 Success Metrics

1. **Offline Availability**: 95% of training materials accessible offline
2. **Sync Success Rate**: 99% of queued actions sync successfully
3. **Performance**: App loads in <2s even offline
4. **Data Loss**: 0% data loss during offline usage
5. **User Satisfaction**: 4.5+ star rating for offline experience

---

## 🔒 Security Considerations

1. **Encrypted Storage**: Use SQLite encryption for sensitive data
2. **Token Refresh**: Handle expired tokens gracefully when offline
3. **File Integrity**: Verify file checksums after download
4. **Secure Deletion**: Properly delete cached files on logout

---

## 📝 Migration Plan

### Existing Users

1. **First Launch After Update**:
   - Show "Setting up offline mode..." screen
   - Download current day materials automatically
   - Cache recent progress data
   - Show "Ready for offline use!" success message

2. **Gradual Migration**:
   - Don't force immediate full download
   - Cache data as user navigates
   - Offer "Download All" option in settings

---

## 🆘 Troubleshooting Guide

### Common Issues

**Issue**: "Sync failed" error
- **Cause**: Server rejected queued action
- **Solution**: Show detailed error, allow manual retry or skip

**Issue**: Storage full
- **Cause**: Cache limit exceeded
- **Solution**: Auto-delete old materials, notify user

**Issue**: Corrupted cache
- **Cause**: App crash during write
- **Solution**: Validate cache on startup, rebuild if corrupted

---

## 📚 Developer Documentation

### Adding a New Cacheable Endpoint

```javascript
// 1. Define cache key
const CACHE_KEY = 'training_programs_list';

// 2. Wrap API call
const fetchPrograms = async () => {
  try {
    const response = await api.get('/api/training-programs');
    await cacheManager.set(CACHE_KEY, response.data, { ttl: 86400 });
    return response.data;
  } catch (error) {
    if (!isConnected) {
      return await cacheManager.get(CACHE_KEY);
    }
    throw error;
  }
};
```

### Adding a New Queueable Action

```javascript
// 1. Define action type
const ACTION_TYPES = {
  COMPLETE_DAY: 'complete_day',
  SUBMIT_QUIZ: 'submit_quiz'
};

// 2. Queue action
await syncQueue.enqueue(ACTION_TYPES.SUBMIT_QUIZ, {
  quizId: 10,
  answers: [...]
});

// 3. Handle in sync processor
syncProcessor.register(ACTION_TYPES.SUBMIT_QUIZ, async (payload) => {
  return await api.post('/api/quizzes/submit', payload);
});
```

---

## 🎓 Best Practices

1. **Always Provide Feedback**: Show loading states, progress, and success/error messages
2. **Graceful Degradation**: If a feature requires internet, explain why
3. **Smart Caching**: Cache what users need, not everything
4. **Regular Cleanup**: Auto-delete old cache to free space
5. **Test Offline First**: Build features assuming offline is the default

---

## 📖 References

- [React Native NetInfo Documentation](https://github.com/react-native-netinfo/react-native-netinfo)
- [Expo SQLite Documentation](https://docs.expo.dev/versions/latest/sdk/sqlite/)
- [Offline-First Design Patterns](https://offlinefirst.org/)
- [Service Worker Strategies](https://developers.google.com/web/fundamentals/instant-and-offline/offline-cookbook)

---

**Last Updated**: February 2, 2026  
**Version**: 1.0  
**Author**: Torchbearer Development Team
