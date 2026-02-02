# Offline Architecture - Visual Guide

## 🎨 System Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────────┐
│                         TORCHBEARER APP                              │
│                      (React Native + Expo)                           │
└─────────────────────────────────────────────────────────────────────┘
                                  │
                                  ▼
┌─────────────────────────────────────────────────────────────────────┐
│                          UI LAYER                                    │
├─────────────────────────────────────────────────────────────────────┤
│  DashboardScreen  │  MyCoursesScreen  │  ModuleScreen  │  etc.      │
│                                                                      │
│  ┌────────────────────────────────────────────────────────────┐   │
│  │              OfflineBanner Component                        │   │
│  │  Shows: 🔴 Offline | 🔄 Syncing | ✅ Synced                │   │
│  └────────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────┘
                                  │
                                  ▼
┌─────────────────────────────────────────────────────────────────────┐
│                      CONTEXT LAYER                                   │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  ┌──────────────────────┐        ┌──────────────────────┐         │
│  │   AuthContext        │        │  NetworkContext      │         │
│  │                      │        │                      │         │
│  │  • user              │        │  • isConnected       │         │
│  │  • login()           │        │  • syncStatus        │         │
│  │  • logout()          │        │  • syncNow()         │         │
│  │  • isAuthenticated   │        │  • toggleOffline()   │         │
│  └──────────────────────┘        └──────────────────────┘         │
│                                                                      │
└─────────────────────────────────────────────────────────────────────┘
                                  │
                                  ▼
┌─────────────────────────────────────────────────────────────────────┐
│                      SERVICE LAYER                                   │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  ┌──────────────────┐  ┌──────────────────┐  ┌─────────────────┐  │
│  │  CacheManager    │  │  SyncQueueMgr    │  │  FileCacheMgr   │  │
│  │                  │  │                  │  │  (Future)       │  │
│  │  • set()         │  │  • enqueue()     │  │  • download()   │  │
│  │  • get()         │  │  • syncAll()     │  │  • getLocal()   │  │
│  │  • clearExpired()│  │  • getQueue()    │  │  • isCached()   │  │
│  │  • getStats()    │  │  • dequeue()     │  │  • clearCache() │  │
│  └──────────────────┘  └──────────────────┘  └─────────────────┘  │
│                                                                      │
│  ┌────────────────────────────────────────────────────────────┐   │
│  │                    API Service (Enhanced)                   │   │
│  │                                                              │   │
│  │  Request Interceptor:                                       │   │
│  │    1. Add auth token                                        │   │
│  │    2. Check network status                                  │   │
│  │    3. If offline + GET → serve from cache                   │   │
│  │    4. If offline + POST/PUT → queue for sync                │   │
│  │                                                              │   │
│  │  Response Interceptor:                                      │   │
│  │    1. Cache successful GET responses                        │   │
│  │    2. Handle offline cache responses                        │   │
│  │    3. Handle queued action responses                        │   │
│  └────────────────────────────────────────────────────────────┘   │
│                                                                      │
└─────────────────────────────────────────────────────────────────────┘
                                  │
                                  ▼
┌─────────────────────────────────────────────────────────────────────┐
│                      STORAGE LAYER                                   │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  ┌──────────────────┐  ┌──────────────────┐  ┌─────────────────┐  │
│  │  AsyncStorage    │  │  SQLite          │  │  FileSystem     │  │
│  │                  │  │  (Future)        │  │  (Future)       │  │
│  │  • @AuthData     │  │  • Programs      │  │  • PDFs         │  │
│  │  • @Cache:*      │  │  • Days          │  │  • Videos       │  │
│  │  • @SyncQueue    │  │  • Materials     │  │  • Images       │  │
│  │  • @CacheIndex   │  │  • Progress      │  │                 │  │
│  └──────────────────┘  └──────────────────┘  └─────────────────┘  │
│                                                                      │
└─────────────────────────────────────────────────────────────────────┘
                                  │
                                  ▼
┌─────────────────────────────────────────────────────────────────────┐
│                      NETWORK LAYER                                   │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  ┌────────────────────────────────────────────────────────────┐   │
│  │                    NetInfo (Network Detection)              │   │
│  │                                                              │   │
│  │  • Monitors connection state                                │   │
│  │  • Detects connection type (WiFi, Cellular, None)           │   │
│  │  • Triggers events on state change                          │   │
│  └────────────────────────────────────────────────────────────┘   │
│                                                                      │
└─────────────────────────────────────────────────────────────────────┘
                                  │
                                  ▼
┌─────────────────────────────────────────────────────────────────────┐
│                      BACKEND API                                     │
├─────────────────────────────────────────────────────────────────────┤
│  https://admin.torchbearer.co.ke/api                                │
│                                                                      │
│  • /app-user/login                                                  │
│  • /app-user/courses                                                │
│  • /training-programs/{id}/days                                     │
│  • /training-days/{id}/materials                                    │
│  • /training-days/{id}/complete                                     │
│  • /certificates/register                                           │
└─────────────────────────────────────────────────────────────────────┘
```

---

## 🔄 Data Flow Scenarios

### Scenario 1: Online - Fetching Training Programs

```
User opens app (ONLINE)
         │
         ▼
    UI Layer
         │
         ▼
  NetworkContext
  (isConnected: true)
         │
         ▼
   API Service
         │
         ├─→ Request Interceptor
         │   • Add auth token ✓
         │   • Check network (online) ✓
         │   • Proceed with request
         │
         ▼
   Backend API
   GET /api/app-user/courses
         │
         ▼
   Response (200 OK)
         │
         ▼
   API Service
         │
         ├─→ Response Interceptor
         │   • Cache response (TTL: 24h)
         │   • Store in AsyncStorage
         │
         ▼
  CacheManager
  set('app-user/courses', data, {ttl: 86400})
         │
         ▼
    UI Layer
  Display training programs ✓
```

---

### Scenario 2: Offline - Viewing Cached Content

```
User opens app (OFFLINE)
         │
         ▼
    UI Layer
         │
         ▼
  NetworkContext
  (isConnected: false)
         │
         ▼
   API Service
         │
         ├─→ Request Interceptor
         │   • Add auth token ✓
         │   • Check network (offline) ✗
         │   • Try cache lookup
         │
         ▼
  CacheManager
  get('app-user/courses')
         │
         ├─→ Cache HIT ✓
         │   Return cached data
         │
         ▼
   API Service
   Return cached response
   (fromCache: true)
         │
         ▼
    UI Layer
  Display cached programs ✓
  Show offline banner 🔴
```

---

### Scenario 3: Offline - Marking Day Complete

```
User clicks "Mark Complete" (OFFLINE)
         │
         ▼
MaterialViewerScreen
  handleMarkComplete()
         │
         ▼
  NetworkContext
  (isConnected: false)
         │
         ▼
SyncQueueManager
  enqueue('complete_day', {dayId: 5})
         │
         ├─→ Create queue item
         │   {
         │     id: "1738479600000",
         │     actionType: "complete_day",
         │     payload: {dayId: 5},
         │     retryCount: 0,
         │     createdAt: "2026-02-02T08:00:00Z"
         │   }
         │
         ▼
   AsyncStorage
   Save to @SyncQueue
         │
         ▼
    UI Layer
  • Update local state ✓
  • Show "Saved Offline" ✓
  • Navigate back ✓
  • Banner shows "1 item waiting" 📥
```

---

### Scenario 4: Connection Restored - Auto Sync

```
Device reconnects to internet
         │
         ▼
     NetInfo
  Detects connection change
         │
         ▼
  NetworkContext
  addEventListener(state => {
    if (state.isConnected) {
      handleConnectionRestored()
    }
  })
         │
         ▼
SyncQueueManager
  syncAll()
         │
         ├─→ Get queue from storage
         │   [
         │     {actionType: "complete_day", payload: {dayId: 5}},
         │     {actionType: "register_certificate", payload: {...}}
         │   ]
         │
         ▼
   For each item:
         │
         ├─→ processQueueItem()
         │   │
         │   ▼
         │   API Service
         │   POST /api/training-days/5/complete
         │   │
         │   ▼
         │   Backend API
         │   Response (200 OK)
         │   │
         │   ▼
         │   Success ✓
         │   • Remove from queue
         │   • Update cache
         │
         ▼
  NetworkContext
  Update syncStatus
  {
    syncing: false,
    queueCount: 0,
    lastSync: "2026-02-02T08:05:00Z"
  }
         │
         ▼
    UI Layer
  • Banner shows "Synced ✓" 🟢
  • Auto-hide after 3s
  • Refresh data from server
```

---

## 📊 Cache Strategy Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                    CACHE HIERARCHY                           │
└─────────────────────────────────────────────────────────────┘

Level 1: MEMORY (Not implemented yet)
┌──────────────────────────────────────┐
│  In-memory cache (React state)       │
│  • Fastest access                    │
│  • Lost on app restart               │
│  • Current screen data only          │
└──────────────────────────────────────┘
                 │
                 ▼
Level 2: ASYNC STORAGE (Current implementation)
┌──────────────────────────────────────┐
│  AsyncStorage cache                  │
│  • Persistent across restarts        │
│  • TTL-based expiration              │
│  • JSON serialization                │
│  • ~5-50 MB typical size             │
│                                      │
│  Cache Keys:                         │
│  • @Cache:/api/app-user/courses      │
│  • @Cache:/api/training-programs/5   │
│  • @Cache:/api/training-days/10      │
│  • @CacheIndex (list of all keys)    │
└──────────────────────────────────────┘
                 │
                 ▼
Level 3: SQLITE (Future implementation)
┌──────────────────────────────────────┐
│  SQLite database                     │
│  • Structured relational data        │
│  • Complex queries                   │
│  • Better performance at scale       │
│  • ~10-100 MB typical size           │
│                                      │
│  Tables:                             │
│  • training_programs                 │
│  • training_days                     │
│  • materials                         │
│  • user_progress                     │
│  • sync_queue                        │
└──────────────────────────────────────┘
                 │
                 ▼
Level 4: FILE SYSTEM (Future implementation)
┌──────────────────────────────────────┐
│  Local file storage                  │
│  • PDFs, videos, images              │
│  • Large binary files                │
│  • ~100-500 MB typical size          │
│                                      │
│  Structure:                          │
│  • /materials/day_1/lesson_1.pdf     │
│  • /materials/day_2/video.mp4        │
│  • /materials/thumbnails/            │
└──────────────────────────────────────┘
```

---

## 🔄 Sync Queue State Machine

```
┌─────────────────────────────────────────────────────────────┐
│                  SYNC QUEUE STATES                           │
└─────────────────────────────────────────────────────────────┘

                    ┌──────────────┐
                    │   CREATED    │
                    │ retryCount:0 │
                    └──────┬───────┘
                           │
                           ▼
                    ┌──────────────┐
                    │   PENDING    │
                    │ In queue     │
                    └──────┬───────┘
                           │
            ┌──────────────┴──────────────┐
            │                             │
            ▼                             ▼
     ┌──────────────┐            ┌──────────────┐
     │   SYNCING    │            │   WAITING    │
     │ Processing   │            │ For retry    │
     └──────┬───────┘            └──────┬───────┘
            │                           │
            │                           │
     ┌──────┴──────┐                   │
     │             │                   │
     ▼             ▼                   │
┌─────────┐   ┌─────────┐            │
│ SUCCESS │   │  FAILED │            │
│ Remove  │   │ Retry++ │◄───────────┘
└─────────┘   └────┬────┘
                   │
                   │ retryCount >= 5?
                   │
                   ▼
              ┌─────────┐
              │ EXPIRED │
              │ Remove  │
              └─────────┘
```

---

## 📱 UI State Indicators

```
┌─────────────────────────────────────────────────────────────┐
│                    OFFLINE BANNER STATES                     │
└─────────────────────────────────────────────────────────────┘

State 1: ONLINE (No banner)
┌────────────────────────────────────┐
│  [App content - no banner shown]   │
└────────────────────────────────────┘


State 2: OFFLINE
┌────────────────────────────────────┐
│  📡 You're offline                 │
│  Changes will sync when connected  │
├────────────────────────────────────┤
│  [App content with cached data]    │
└────────────────────────────────────┘


State 3: SYNCING
┌────────────────────────────────────┐
│  🔄 Syncing 3 items...             │
├────────────────────────────────────┤
│  [App content]                     │
└────────────────────────────────────┘


State 4: SYNC ERROR
┌────────────────────────────────────┐
│  ⚠️ Sync issue                     │
│  2 items failed to sync            │
├────────────────────────────────────┤
│  [App content]                     │
└────────────────────────────────────┘


State 5: SYNCED (Auto-hide after 3s)
┌────────────────────────────────────┐
│  ✅ All changes synced             │
├────────────────────────────────────┤
│  [App content]                     │
└────────────────────────────────────┘
```

---

## 🎯 Implementation Checklist

```
Phase 1: Foundation
├─ [✓] Install @react-native-community/netinfo
├─ [✓] Create NetworkContext.js
├─ [✓] Create CacheManager.js
├─ [✓] Create SyncQueueManager.js
├─ [✓] Create OfflineBanner.js
└─ [✓] Create api-offline.js

Phase 2: Integration
├─ [ ] Add NetworkProvider to App.js
├─ [ ] Add OfflineBanner to screens
├─ [ ] Update MaterialViewerScreen
├─ [ ] Test offline completion
└─ [ ] Verify sync when online

Phase 3: Enhancement
├─ [ ] Add file caching
├─ [ ] Implement SQLite
├─ [ ] Add download manager
├─ [ ] Add settings screen
└─ [ ] Optimize performance

Phase 4: Testing
├─ [ ] Unit tests
├─ [ ] Integration tests
├─ [ ] User acceptance testing
└─ [ ] Performance testing
```

---

**Created**: February 2, 2026  
**Version**: 1.0  
**Purpose**: Visual guide to offline architecture
