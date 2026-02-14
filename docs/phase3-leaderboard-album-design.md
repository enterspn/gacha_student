# Phase 3 Technical Design: Leaderboard + Collection Album System

**Project:** Classroom Legends - Gacha System  
**Phase:** 3  
**Technology Stack:** React 18 + Vite + Tailwind CSS + Firebase Firestore  
**Last Updated:** 2026-02-10

---

## Table of Contents

1. [Executive Summary](#executive-summary)
2. [Firestore Data Model](#firestore-data-model)
3. [Leaderboard System Design](#leaderboard-system-design)
4. [Collection Album System Design](#collection-album-system-design)
5. [Profile Page Design](#profile-page-design)
6. [UI Components & Pages](#ui-components--pages)
7. [Firebase Services](#firebase-services)
8. [Integration Plan](#integration-plan)
9. [Performance Considerations](#performance-considerations)
10. [Mermaid Diagrams](#mermaid-diagrams)
11. [ASCII Wireframes](#ascii-wireframes)

---

## Executive Summary

Phase 3 introduces three interconnected systems:

1. **Leaderboard System** - Multi-dimensional ranking with time/_scope filters
2. **Collection Album** - Visual character gallery with set bonuses and wishlist
3. **Profile Page** - Personalized student dashboard with stats and showcase

These systems are designed to increase student engagement through competition, collection rewards, and social recognition.

---

## 1. Firestore Data Model

### 1.1 Updated Student Collection Schema

```javascript
// students/{studentId}
{
  studentId: string,
  name: string,
  classroom: string,                    // NEW: For classroom-scoped leaderboards
  points: number,
  stardust: number,
  inventory: Array<{ charId, theme, obtainedAt }>,
  
  // NEW: Stats tracking for leaderboards
  stats: {
    totalPulls: number,                  // Pull Leaderboard
    totalPointsEarned: number,           // Points Leaderboard
    total5StarCount: number,             // Rarity Leaderboard
    total4StarCount: number,
    loginDays: number,                   // Streak Leaderboard
    luckyScore: number,                 // Lucky Leaderboard (calculated)
    charactersCollected: number,        // Collection Leaderboard
    firstLoginAt: Date,
    lastLoginAt: Date,
    dailyPointsEarned: { [date: string]: number },   // For time-filtered queries
    dailyPulls: { [date: string]: number }
  },
  
  // NEW: Profile customization
  profile: {
    avatarCharId: string,                // Character shown as avatar
    showcase: [string, string, string], // 3 character IDs for showcase
    achievements: [string, string, string, string, string], // 5 badges
    bio: string,                         // Short description
    wishlist: [string],                  // Character IDs wanted
    theme: 'default' | 'dark' | 'cyber'
  },
  
  // NEW: Friend system
  friends: {
    incoming: [string],                 // Student IDs who sent request
    outgoing: [string],                 // Student IDs user requested
    accepted: [string],                 // Friend IDs (mutual)
    blocked: [string]
  },
  
  // NEW: Leaderboard preferences
  leaderboardPreferences: {
    publicProfile: boolean,             // Show in public leaderboards
    showInFriendsOnly: boolean
  },
  
  // Existing fields
  achievements: {
    earned: [string],
    progress: { [achievementId]: { current: number, target: number } },
    details: { [achievementId]: { earnedAt: Date, progress: number } }
  },
  loginStreak: {
    current: number,
    longest: number,
    lastLoginDate: string,
    updatedAt: Date
  },
  pityCounter: number,
  bannerPity: { [bannerId]: number },
  createdAt: Date,
  updatedAt: Date
}
```

### 1.2 New Collection: `leaderboard_caches`

For efficient leaderboard queries with time filtering:

```javascript
// leaderboard_caches/{cacheId}
{
  type: 'points' | 'collection' | 'rarity' | 'pull' | 'streak' | 'lucky',
  scope: 'school' | 'classroom',
  scopeValue: string,                   // classroom ID if scope='classroom'
  period: 'alltime' | 'month' | 'week' | 'day',
  periodValue: string,                  // '2026-02' for month, '2026-02-10' for day
  rankings: [
    { rank: 1, studentId: 'S001', value: 15000, updatedAt: Date },
    { rank: 2, studentId: 'S002', value: 14200, updatedAt: Date },
    // ... up to top 1000
  ],
  generatedAt: Date,
  expiresAt: Date
}
```

### 1.3 New Collection: `album_sets`

Defines collection sets with bonuses:

```javascript
// album_sets/{setId}
{
  id: string,
  name: string,
  description: string,
  theme: 'football' | 'anime' | 'famous',
  rarity: 3 | 4 | 5 | 'mixed',
  characters: [string],                 // Character IDs in set
  bonus: {
    type: 'points' | 'stardust' | 'title',
    value: number,
    description: string
  },
  isActive: boolean,
  createdAt: Date
}
```

### 1.4 New Collection: `student_set_progress`

Tracks student progress on album sets:

```javascript
// student_set_progress/{progressId}
{
  studentId: string,
  setId: string,
  collected: [string],                  // Character IDs collected
  progress: { current: number, total: number },
  isCompleted: boolean,
  claimedBonus: boolean,
  completedAt: Date,
  updatedAt: Date
}
```

### 1.5 New Collection: `recent_activity`

For profile recent activity feed:

```javascript
// recent_activity/{activityId}
{
  studentId: string,
  type: 'pull' | 'achievement' | 'quest' | 'set_complete' | 'level_up',
  data: object,                         // Type-specific data
  timestamp: Date,
  expiresAt: Date                        // Auto-delete after 30 days
}
```

---

## 2. Leaderboard System Design

### 2.1 Leaderboard Types

| Type | Metric | Sort |
|------|--------|------|
| **Points** | `stats.totalPointsEarned` | DESC |
| **Collection** | `stats.charactersCollected` | DESC |
| **Rarity** | `stats.total5StarCount * 100 + stats.total4StarCount` | DESC |
| **Pull** | `stats.totalPulls` | DESC |
| **Streak** | `loginStreak.current` | DESC |
| **Lucky** | Calculated luck score | DESC |

**Lucky Score Formula:**
```
luckScore = (5StarPulls / totalPulls) * 1000 + (total5StarCount / charactersCollected) * 500
           + (uniqueDuplicates / totalPulls) * 100
```

### 2.2 Time Filters

| Period | Filter Logic |
|--------|--------------|
| **All-time** | No date filter |
| **This Month** | `stats.dailyPointsEarned['2026-02']` or filter on `updatedAt` |
| **This Week** | Sum of last 7 days in `stats.dailyPointsEarned` |
| **Today** | `stats.dailyPointsEarned['2026-02-10']` |

### 2.3 Scope Filters

| Scope | Requirement |
|-------|-------------|
| **School-wide** | All students with `leaderboardPreferences.publicProfile = true` |
| **Classroom** | Students with matching `classroom` field |
| **Friends** | Students in `friends.accepted` array |

### 2.4 Data Flow Architecture

```mermaid
graph TD
    A[Student Action] --> B{Trigger Event?}
    B -->|Points Earned| C[Update Student Stats]
    B -->|Character Pulled| C
    B -->|Login| D[Update Login Streak]
    
    C --> E[Firestore Update]
    D --> E
    
    E --> F[Leaderboard Cache Service]
    F --> G{Time Filter Changed?}
    G -->|Yes| H[Regenerate Cache for Period]
    G -->|No| I[Update Cache Incrementally]
    
    H --> J[Write to leaderboard_caches]
    I --> J
    
    K[Client Request] --> L[Fetch from Cache]
    L --> M[Apply Scope Filter]
    M --> N[Return Ranked List]
    
    O[Admin/Teacher] --> P[Manual Cache Refresh]
    P --> J
```

### 2.5 Cache Update Strategy

**Incremental Updates (Real-time):**
- Student actions trigger immediate cache updates via Firestore transactions
- Suitable for: Points, Pulls, Collection count

**Periodic Regeneration (Scheduled):**
- Cloud Function runs every 15 minutes for time-filtered leaderboards
- Suitable for: Today, This Week, This Month

**Manual Refresh:**
- Teachers can force cache refresh from Teacher Dashboard
- Triggers full regeneration for all periods

---

## 3. Collection Album System Design

### 3.1 Album Views

```mermaid
graph LR
    A[Album Page] --> B[View Selector]
    B --> C[By Theme]
    B --> D[By Rarity]
    B --> E[By Release Order]
    B --> F[Grid View]
    
    C --> G[Tabs: Football Anime Famous]
    D --> H[Tabs: 3★ 4★ 5★]
    E --> I[Chronological List]
    F --> J[Responsive Grid]
```

### 3.2 Album Features

| Feature | Description |
|---------|-------------|
| **Progress Tracking** | Show `collected / total` for each filter |
| **Completion Percentage** | Animated progress bar `85%` |
| **Missing Indicators** | Silhouettes with low opacity for uncollected |
| **Character Preview** | Modal with full character details |
| **Filter & Search** | Text search + rarity/theme filters |
| **Wishlist** | Toggle heart icon, stored in `profile.wishlist` |
| **Set Bonuses** | Progress ring for each set completion |

### 3.3 Set Bonus System

```javascript
// Example Set Definitions
const ALBUM_SETS = [
  {
    id: 'football-5star',
    name: 'Football Legends',
    theme: 'football',
    rarity: 5,
    characters: ['char_001', 'char_002', 'char_003', 'char_004'],
    bonus: { type: 'stardust', value: 500, description: '+500 Stardust' }
  },
  {
    id: 'anime-complete',
    name: 'Anime Collection',
    theme: 'anime',
    rarity: 'mixed',
    characters: ['char_010', 'char_011', 'char_012', 'char_013', 'char_014', 'char_015'],
    bonus: { type: 'title', value: 'Anime Expert', description: 'Title Badge' }
  }
]
```

### 3.4 Album Data Model

```javascript
// Character with collection status
{
  charId: 'char_001',
  name: 'Lionel M.',
  rarity: 5,
  theme: 'football',
  imageUrl: '/images/football/lionel.jpg',
  releaseDate: '2026-01-01',
  isCollected: true,
  duplicates: 2,
  obtainedAt: '2026-01-15T10:30:00Z',
  inWishlist: false,
  inShowcase: false
}
```

---

## 4. Profile Page Design

### 4.1 Profile Sections

```mermaid
graph TD
    A[Profile Page] --> B[Profile Header]
    A --> C[Stats Display]
    A --> D[Showcase Section]
    A --> E[Recent Activity]
    
    B --> B1[Avatar]
    B --> B2[Student ID & Name]
    B --> B3[Join Date]
    B --> B4[Streak]
    
    C --> C1[Total Points]
    C --> C2[Stardust]
    C --> C3[Total Pulls]
    C --> C4[5★ Count]
    C --> C5[Collection %]
    C --> C6[Rank Positions]
    
    D --> D1[3-5 Favorite Characters]
    D --> D2[5 Achievement Badges]
    
    E --> E1[Recent Pulls - Last 10]
    E --> E2[Recent Achievements]
    E --> E3[Recent Quest Completions]
```

### 4.2 Profile Header Wireframe

```
┌─────────────────────────────────────────────────────┐
│  ┌─────────┐  CLASSROOM LEGENDS - PROFILE           │
│  │  Avatar │                                         │
│  │   Img   │  S001 • Alex Chen                       │
│  └─────────┘  Joined: Jan 15, 2026                   │
│               🔥 7 Day Streak                        │
├─────────────────────────────────────────────────────┤
│  ⭐ 15,240 PTS  │  ✨ 2,500 Stardust  │  📊 Top 5%   │
└─────────────────────────────────────────────────────┘
```

### 4.3 Stats Display

```
┌─────────────────────────────────────────────────────┐
│  STATISTICS                                       │
├─────────────────────────────────────────────────────┤
│  ⚡ 1,247 Total Pulls     ★★★ 42 Characters         │
│  💎 8× 5★ Pulls          🎯 100% Collection        │
│  📈 Rank #23 Points      📈 Rank #15 Collection    │
│  🏆 3 Achievements       ⚔️  5 Sets Completed      │
└─────────────────────────────────────────────────────┘
```

### 4.4 Showcase Section

```
┌─────────────────────────────────────────────────────┐
│  SHOWCASE                                          │
├─────────────────────────────────────────────────────┤
│  ┌─────────┐  ┌─────────┐  ┌─────────┐             │
│  │ Char 1  │  │ Char 2  │  │ Char 3  │             │
│  │ ⭐⭐⭐⭐⭐│  │ ⭐⭐⭐⭐  │  │ ⭐⭐⭐⭐⭐│             │
│  │ Name    │  │ Name    │  │ Name    │             │
│  └─────────┘  └─────────┘  └─────────┘             │
│                                                      │
│  🏆 🏅 🎖️  Achievement Badges                        │
└─────────────────────────────────────────────────────┘
```

### 4.5 Recent Activity Feed

```
┌─────────────────────────────────────────────────────┐
│  RECENT ACTIVITY                                   │
├─────────────────────────────────────────────────────┤
│  🎰 Pulled 5★ "Dragon Slayer"                      │
│     2 hours ago                                    │
│  ─────────────────────────────────────────────────  │
│  🏆 Achievement: "Century Club"                     │
│     5 hours ago                                    │
│  ─────────────────────────────────────────────────  │
│  ✅ Quest: "Daily Login" completed                   │
│     Yesterday                                      │
│  ─────────────────────────────────────────────────  │
│  🎰 Pulled 4★ "Speedster"                          │
│     Yesterday                                      │
└─────────────────────────────────────────────────────┘
```

---

## 5. UI Components & Pages

### 5.1 New Pages

| Page | Route | Description |
|------|-------|-------------|
| `LeaderboardPage` | `/leaderboard` | Main leaderboard hub |
| `AlbumPage` | `/album` | Collection album |
| `ProfilePage` | `/profile` | Student profile |
| `ProfileEditPage` | `/profile/edit` | Edit profile settings |
| `FriendsPage` | `/friends` | Friend management |

### 5.2 New Components

| Component | Location | Purpose |
|-----------|----------|---------|
| `LeaderboardCard` | `/leaderboard/LeaderboardCard` | Individual leaderboard entry |
| `LeaderboardFilters` | `/leaderboard/LeaderboardFilters` | Time/scope/type selectors |
| `TopThreePodium` | `/leaderboard/TopThreePodium` | Trophy animation for top 3 |
| `AroundYouSection` | `/leaderboard/AroundYouSection` | Show rank relative to user |
| `AlbumGrid` | `/album/AlbumGrid` | Character grid display |
| `AlbumFilters` | `/album/AlbumFilters` | Theme/rarity/search filters |
| `SetBonusCard` | `/album/SetBonusCard` | Set completion progress |
| `CharacterPreview` | `/album/CharacterPreview` | Modal for character details |
| `WishlistToggle` | `/album/WishlistToggle` | Heart button component |
| `ProfileHeader` | `/profile/ProfileHeader` | Avatar and basic info |
| `StatsGrid` | `/profile/StatsGrid` | Statistics display |
| `ShowcaseSection` | `/profile/ShowcaseSection` | Favorite characters |
| `ActivityFeed` | `/profile/ActivityFeed` | Recent activity list |
| `FriendsList` | `/friends/FriendsList` | Friend management UI |
| `FriendRequests` | `/friends/FriendRequests` | Incoming/outgoing requests |

### 5.3 Updated Components

| Component | Changes |
|------------|---------|
| `Navbar` | Add navigation links: Leaderboard, Album, Profile |
| `CyberCard` | Add variants: `trophy`, `album`, `profile` |
| `CyberButton` | Add sizes: `sm`, `lg`, `icon-only` |

### 5.4 Updated Pages

| Page | Changes |
|------|---------|
| `HomePage` | Add quick access cards to Leaderboard and Album |
| `TeacherDashboard` | Add teacher leaderboard management panel |
| `InventoryPage` | Link to new AlbumPage as enhanced version |

---

## 6. Firebase Services

### 6.1 New Service Functions

```javascript
// Leaderboard Services
// ====================

/**
 * Get leaderboard rankings with filters
 * @param {string} type - 'points' | 'collection' | 'rarity' | 'pull' | 'streak' | 'lucky'
 * @param {string} period - 'alltime' | 'month' | 'week' | 'day'
 * @param {string} scope - 'school' | 'classroom' | 'friends'
 * @param {string} scopeValue - classroom ID or null
 * @param {number} limit - Number of entries to return
 * @returns {Promise<Array>}
 */
export async function getLeaderboard(type, period, scope, scopeValue, limit = 50)

/**
 * Get current student's rank and nearby entries
 * @param {string} studentId
 * @param {string} type
 * @param {string} period
 * @param {string} scope
 * @returns {Promise<{ rank: number, nearby: Array }>}
 */
export async function getStudentRank(studentId, type, period, scope)

/**
 * Get teacher's view of classroom leaderboard with award actions
 * @param {string} classroomId
 * @param {string} type
 * @param {string} period
 * @returns {Promise<Array>}
 */
export async function getClassroomLeaderboardForTeacher(classroomId, type, period)

/**
 * Award bonus points to top students (teacher action)
 * @param {string} studentDocId
 * @param {number} bonusPoints
 * @param {string} reason
 */
export async function awardBonusPoints(studentDocId, bonusPoints, reason)


// Album Services
// ==============

/**
 * Get student's album data with collection status
 * @param {string} studentId
 * @returns {Promise<{ collected: Array, uncollected: Array, sets: Array }>}
 */
export async function getAlbumData(studentId)

/**
 * Toggle character in wishlist
 * @param {string} studentId
 * @param {string} charId
 * @param {boolean} add
 */
export async function toggleWishlist(studentId, charId, add)

/**
 * Get set bonus progress for student
 * @param {string} studentId
 * @returns {Promise<Array>}
 */
export async function getSetProgress(studentId)

/**
 * Claim set bonus reward
 * @param {string} studentId
 * @param {string} setId
 */
export async function claimSetBonus(studentId, setId)

/**
 * Set character as avatar/showcase
 * @param {string} studentId
 * @param {string} charId
 * @param {string} type - 'avatar' | 'showcase1' | 'showcase2' | 'showcase3'
 */
export async function updateShowcase(studentId, charId, type)


// Profile Services
// ===============

/**
 * Update student profile
 * @param {string} studentId
 * @param {object} profileData
 */
export async function updateProfile(studentId, profileData)

/**
 * Get student profile with full details
 * @param {string} studentId
 * @returns {Promise<object>}
 */
export async function getStudentProfile(studentId)

/**
 * Get recent activity feed
 * @param {string} studentId
 * @param {number} limit
 * @returns {Promise<Array>}
 */
export async function getRecentActivity(studentId, limit = 20)


// Friend Services
// =============

/**
 * Send friend request
 * @param {string} fromStudentId
 * @param {string} toStudentId
 */
export async function sendFriendRequest(fromStudentId, toStudentId)

/**
 * Accept friend request
 * @param {string} studentId
 * @param {string} requesterId
 */
export async function acceptFriendRequest(studentId, requesterId)

/**
 * Reject friend request
 * @param {string} studentId
 * @param {string} requesterId
 */
export async function rejectFriendRequest(studentId, requesterId)

/**
 * Get friend's list
 * @param {string} studentId
 * @returns {Promise<{ incoming: Array, outgoing: Array, accepted: Array }>}
 */
export async function getFriendsList(studentId)

/**
 * Remove friend
 * @param {string} studentId
 * @param {string} friendId
 */
export async function removeFriend(studentId, friendId)

/**
 * Search students by ID or name
 * @param {string} query
 * @param {string} classroomId - Optional classroom filter
 * @returns {Promise<Array>}
 */
export async function searchStudents(query, classroomId)
```

### 6.2 Cloud Functions (Recommended)

```javascript
// Scheduled Functions

/**
 * regenerateLeaderboardCaches - Runs every 15 minutes
 * Regenerates caches for time-filtered leaderboards
 */
exports.regenerateLeaderboardCaches = functions.pubsub
  .schedule('every 15 minutes')
  .onRun(async () => { /* ... */ })

/**
 * cleanupExpiredActivity - Runs daily
 * Removes activity entries older than 30 days
 */
exports.cleanupExpiredActivity = functions.pubsub
  .schedule('every day 00:00')
  .onRun(async () => { /* ... */ })

// Trigger Functions

/**
 * onActivityCreated - Log new activity for profiles
 */
exports.onActivityCreated = functions.firestore
  .document('recent_activity/{activityId}')
  .onCreate(async (snap, context) => { /* ... */ })

/**
 * onSetCompleted - Award set bonus automatically
 */
exports.onSetCompleted = functions.firestore
  .document('student_set_progress/{progressId}')
  .onUpdate(async (change, context) => { /* ... */ })
```

---

## 7. Integration Plan

### 7.1 Navigation Integration

Update [`Navbar.jsx`](src/components/layout/Navbar.jsx:1):

```javascript
// Add to nav links:
<Link to="/leaderboard" className="nav-link">
  <Trophy className="w-4 h-4" />
  <span>Leaderboard</span>
</Link>

<Link to="/album" className="nav-link">
  <BookOpen className="w-4 h-4" />
  <span>Album</span>
</Link>

<Link to="/profile" className="nav-link">
  <User className="w-4 h-4" />
  <span>Profile</span>
</Link>

<Link to="/friends" className="nav-link">
  <Users className="w-4 h-4" />
  <span>Friends</span>
</Link>
```

### 7.2 Home Page Quick Access

Update [`HomePage.jsx`](src/pages/HomePage.jsx:1):

```javascript
// Add quick access cards after banners section:
<div className="grid md:grid-cols-3 gap-6 mb-12">
  <QuickAccessCard
    icon={<Trophy />}
    title="Leaderboard"
    subtitle="See your rank"
    to="/leaderboard"
  />
  <QuickAccessCard
    icon={<BookOpen />}
    title="Collection Album"
    subtitle="View your collection"
    to="/album"
  />
  <QuickAccessCard
    icon={<User />}
    title="Your Profile"
    subtitle="Manage your profile"
    to="/profile"
  />
</div>
```

### 7.3 Route Integration

Update [`App.jsx`](src/App.jsx:1):

```javascript
import LeaderboardPage from './pages/LeaderboardPage'
import AlbumPage from './pages/AlbumPage'
import ProfilePage from './pages/ProfilePage'
import FriendsPage from './pages/FriendsPage'

// Add routes:
<Route path="/leaderboard" element={<ProtectedRoute><LeaderboardPage /></ProtectedRoute>} />
<Route path="/album" element={<ProtectedRoute><AlbumPage /></ProtectedRoute>} />
<Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
<Route path="/profile/edit" element={<ProtectedRoute><ProfileEditPage /></ProtectedRoute>} />
<Route path="/friends" element={<ProtectedRoute><FriendsPage /></ProtectedRoute>} />
```

### 7.4 Teacher Dashboard Integration

Update [`TeacherDashboard.jsx`](src/pages/TeacherDashboard.jsx:1):

```javascript
// Add leaderboard management section:
<div className="teacher-leaderboard-panel">
  <h2>Classroom Leaderboards</h2>
  <LeaderboardFilters
    onFilterChange={handleFilterChange}
    onRefresh={refreshCache}
    onAwardBonus={handleAwardBonus}
  />
  <ClassroomLeaderboardTable
    data={leaderboardData}
    onSelectStudent={handleSelectStudent}
  />
</div>
```

---

## 8. Performance Considerations

### 8.1 Caching Strategy

| Data | Cache Strategy | TTL |
|------|---------------|-----|
| Leaderboard (all-time) | Static cache | 1 hour |
| Leaderboard (period) | 15-min refresh | 15 min |
| Album data | Client-side cache + refetch on update | 5 min |
| Profile data | Real-time listener (onSnapshot) | N/A |
| Friends list | Real-time listener | N/A |

### 8.2 Pagination

```javascript
// Leaderboard pagination
const LEADERBOARD_PAGE_SIZE = 20

// Initial load: Get top 20
const initialData = await getLeaderboard(type, period, scope, 0, 20)

// Infinite scroll: Load more on demand
const moreData = await getLeaderboard(type, period, scope, offset, 20)
```

### 8.3 Real-time Updates

```javascript
// Use Firestore onSnapshot for leaderboard updates
useEffect(() => {
  const unsubscribe = onSnapshot(
    doc(db, 'leaderboard_caches', cacheId),
    (doc) => {
      if (doc.exists()) {
        setLeaderboardData(doc.data().rankings)
      }
    }
  )
  return () => unsubscribe()
}, [cacheId])
```

### 8.4 Optimistic Updates

```javascript
// Update UI immediately, then sync with server
function updateWishlist(charId, add) {
  // Optimistic update
  setWishlist(prev => add ? [...prev, charId] : prev.filter(id => id !== charId))
  
  // Server sync
  toggleWishlist(user.id, charId, add)
    .catch(() => {
      // Revert on error
      setWishlist(prev => add ? prev.filter(id => id !== charId) : [...prev, charId])
    })
}
```

### 8.5 Firestore Security Rules

Update [`firestore.rules`](firestore.rules:1):

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    
    // Students can read leaderboard (public data only)
    match /students/{studentId} {
      allow read: if request.auth != null 
        && (resource.data.leaderboardPreferences.publicProfile == true 
            || resource.data.leaderboardPreferences.showInFriendsOnly == true);
      
      // Students can read their own profile
      allow read: if request.auth != null && request.auth.uid == studentId;
      
      // Students can update their own profile/wishlist/showcase
      allow update: if request.auth != null && request.auth.uid == studentId;
    }
    
    // Leaderboard caches - readable by all authenticated users
    match /leaderboard_caches/{cacheId} {
      allow read: if request.auth != null;
    }
    
    // Recent activity - only own data
    match /recent_activity/{activityId} {
      allow read, write: if request.auth != null 
        && resource.data.studentId == request.auth.uid;
    }
    
    // Friend requests
    match /friend_requests/{requestId} {
      allow read: if request.auth != null 
        && (resource.data.to == request.auth.uid || resource.data.from == request.auth.uid);
      allow create: if request.auth != null;
    }
  }
}
```

---

## 9. Mermaid Diagrams

### 9.1 Complete System Architecture

```mermaid
graph TB
    subgraph Client Layer
        R[React App]
        N[Navbar]
        L[LeaderboardPage]
        A[AlbumPage]
        P[ProfilePage]
        F[FriendsPage]
    end
    
    subgraph Components
        LC[LeaderboardCard]
        LG[LeaderboardFilters]
        TP[TopThreePodium]
        AG[AlbumGrid]
        AF[AlbumFilters]
        SB[SetBonusCard]
        PH[ProfileHeader]
        SS[ShowcaseSection]
    end
    
    subgraph Firebase Services
        FS[Firebase Firestore]
        CF[Cloud Functions]
        Auth[Firebase Auth]
    end
    
    subgraph Data Layer
        S[students Collection]
        LC[leaderboard_caches Collection]
        AS[album_sets Collection]
        SP[student_set_progress Collection]
        RA[recent_activity Collection]
        FR[friend_requests Collection]
    end
    
    R --> N
    N --> L
    N --> A
    N --> P
    N --> F
    
    L --> LC
    L --> LG
    L --> TP
    
    A --> AG
    A --> AF
    A --> SB
    
    P --> PH
    P --> SS
    
    LC --> FS
    AS --> FS
    SP --> FS
    RA --> FS
    FR --> FS
    
    CF --> S
    CF --> LC
    CF --> RA
    
    Auth --> S
    Auth --> FR
```

### 9.2 Leaderboard Data Flow

```mermaid
sequenceDiagram
    participant S as Student
    participant C as Client
    participant F as Firebase
    participant CF as Cloud Functions
    participant LC as leaderboard_caches
    
    S->>C: Perform action (pull/points)
    C->>F: Update student stats
    F-->>C: Update confirmed
    
    C->>CF: Trigger cache update
    CF->>F: Read affected students
    F-->>CF: Student data
    
    CF->>F: Update cache document
    F->>LC: Write cache
    
    C->>F: Request leaderboard
    F-->>C: Return cached rankings
    C->>C: Render leaderboard UI
    
    Note over CF: Runs every 15 min
    CF->>F: Regenerate all caches
    F->>LC: Write regenerated caches
```

### 9.3 Album Set Bonus Flow

```mermaid
graph TD
    A[Student Pulls Character] --> B[Update Inventory]
    B --> C[Check Set Completion]
    C --> D{All chars collected?}
    D -->|No| E[Update Progress]
    D -->|Yes| F[Mark Set Complete]
    F --> G[Show Bonus Available]
    G --> H[Student Claims Bonus]
    H --> I[Award Reward]
    I --> J[Update Stats]
    J --> K[Show Notification]
    
    E --> L[Update Set Progress in DB]
    L --> M[Refresh Album UI]
```

### 9.4 Profile Data Flow

```mermaid
graph LR
    A[Profile Page Load] --> B[Fetch Profile Data]
    A --> C[Fetch Stats]
    A --> D[Fetch Showcase]
    A --> E[Fetch Activity]
    
    B --> F[Render Header]
    C --> G[Render Stats Grid]
    D --> H[Render Showcase]
    E --> I[Render Activity Feed]
    
    F --> J[Complete Profile UI]
    G --> J
    H --> J
    I --> J
    
    K[Profile Edit] --> L[Update Profile]
    L --> M[Refresh Profile Data]
    M --> B
```

---

## 10. ASCII Wireframes

### 10.1 Leaderboard Page

```
┌─────────────────────────────────────────────────────────────────────┐
│  CLASSROOM LEGENDS                                                  │
├─────────────────────────────────────────────────────────────────────┤
│  🏠 🏆 📖 👤 👥                      ⭐ 15,240 │ ✨ 2,500           │
├─────────────────────────────────────────────────────────────────────┤
│                                                                     │
│  ┌────────────────────────────────────────────────────────────────┐ │
│  │  LEADERBOARD                                                  │ │
│  ├────────────────────────────────────────────────────────────────┤ │
│  │  Type: [Points ▼]  Period: [All ▼]  Scope: [School ▼] [↻]    │ │
│  └────────────────────────────────────────────────────────────────┘ │
│                                                                     │
│  ┌────────────────────────────────────────────────────────────────┐ │
│  │                    🥇 1st 🥈 2nd 🥉 3rd                         │ │
│  │               ┌─────┐ ┌─────┐ ┌─────┐                         │ │
│  │               │ S001│ │ S042│ │ S015│                         │ │
│  │               │     │ │     │ │     │                         │ │
│  │               │ Alex│ │Mayo │ │John │                         │ │
│  │               │15,240│ │14,200│ │13,800│                       │ │
│  │               └─────┘ └─────┘ └─────┘                         │ │
│  │                 🏆      🥈      🥉                             │ │
│  └────────────────────────────────────────────────────────────────┘ │
│                                                                     │
│  ┌────────────────────────────────────────────────────────────────┐ │
│  │  #  Student        Points    Pulls   5★  Streak               │ │
│  ├────────────────────────────────────────────────────────────────┤ │
│  │  4  S023 Lisa      13,500    1,150   7    🔥 5                 │ │
│  │  5  [YOU] Alex     12,800    980     5    🔥 3                 │ │
│  │  6  S089 Mike      12,400    920     4    🔥 2                 │ │
│  │  7  S044 Sarah     12,100    890     6    🔥 7                 │ │
│  │  8  S067 Tom       11,900    850     3    🔥 1                 │ │
│  │  9  S012 Emma      11,700    820     4    🔥 4                 │ │
│  │ 10  S033 James     11,500    780     5    🔥 2                 │ │
│  └────────────────────────────────────────────────────────────────┘ │
│                                                                     │
│  [◀ Prev] Page 2 of 15 [Next ▶]                                    │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘
```

### 10.2 Collection Album Page

```
┌─────────────────────────────────────────────────────────────────────┐
│  CLASSROOM LEGENDS                                                  │
├─────────────────────────────────────────────────────────────────────┤
│  🏠 🏆 📖 👤 👥                      ⭐ 15,240 │ ✨ 2,500           │
├─────────────────────────────────────────────────────────────────────┤
│                                                                     │
│  ┌────────────────────────────────────────────────────────────────┐ │
│  │  COLLECTION ALBUM                          42/50 🎯 84%      │ │
│  ├────────────────────────────────────────────────────────────────┤ │
│  │  [All] [Football] [Anime] [Famous]  |  [3★] [4★] [5★]         │ │
│  │  [🔍 Search characters...]                                        │ │
│  │                                                                    │ │
│  │  🏆 Set Bonuses: 2/5 Completed                                     │ │
│  │  [⚽ Football Legends ✓] [🎭 Anime Collection ✗]                  │ │
│  │                                                                    │ │
│  └────────────────────────────────────────────────────────────────┘ │
│                                                                     │
│  ┌────────────────────────────────────────────────────────────────┐ │
│  │  ⚽ Football Theme - 14/14 Complete ✅                           │ │
│  ├────────────────────────────────────────────────────────────────┤ │
│  │  ┌────┐ ┌────┐ ┌────┐ ┌────┐ ┌────┐ ┌────┐ ┌────┐             │ │
│  │  │⭐⭐⭐│ │⭐⭐⭐│ │⭐⭐⭐⭐│ │⭐⭐⭐⭐│ │⭐⭐⭐⭐│ │⭐⭐⭐│ │⭐⭐⭐│  │ │
│  │  │Lion│ │Mesi│ │Rona│ │Neym│ │Haan│ │Lewa│ │Kane│  │ │
│  │  │ el │ │  i │ │ ldo│ │ ar │ │  i │ │  w │ │  n │  │ │
│  │  └────┘ └────┘ └────┘ └────┘ └────┘ └────┘ └────┘             │ │
│  │  ┌────┐ ┌────┐ ┌────┐ ┌────┐ ┌────┐ ┌────┐ ┌────┐             │ │
│  │  │💤💤│ │💤💤│ │💤💤│ │💤💤│ │💤💤│ │💤💤│ │💤💤│  │ │
│  │  │Kyli│ │Mbap│ │De B│ │Viní│ │Hall│ │Sa  │ │Jude│  │ │
│  │  │ an │ │ pe │ │  ru │ │ ci │ │ and│ │nch │ │ Belli│ │ │
│  │  │👤  │ │👤  │ │👤  │ │👤  │ │👤  │ │👤  │ │👤  │  │ │
│  │  └────┘ └────┘ └────┘ └────┘ └────┘ └────┘ └────┘             │ │
│  └────────────────────────────────────────────────────────────────┘ │
│                                                                     │
│  💡 Click on a character to view details | ❤️ Toggle wishlist     │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘
```

### 10.3 Profile Page

```
┌─────────────────────────────────────────────────────────────────────┐
│  CLASSROOM LEGENDS                                                  │
├─────────────────────────────────────────────────────────────────────┤
│  🏠 🏆 📖 👤 👥                      ⭐ 15,240 │ ✨ 2,500           │
├─────────────────────────────────────────────────────────────────────┤
│                                                                     │
│  ┌─────────────────────────┐  ┌─────────────────────────────────┐ │
│  │                         │  │  STATISTICS                     │ │
│  │    ┌─────────────────┐  │  ├─────────────────────────────────┤ │
│  │    │                 │  │  │  ⚡ 1,247 Total Pulls            │ │
│  │    │   CHARACTER     │  │  │  💎 8× 5★ Characters            │ │
│  │    │     IMAGE       │  │  │  📊 100% Collection (50/50)      │ │
│  │    │                 │  │  │  🏆 Rank #23 Points             │ │
│  │    │  ⭐⭐⭐⭐⭐       │  │  │  🎯 Rank #5 Collection          │ │
│  │    │                 │  │  │  🔥 7 Day Streak               │ │
│  │    │   "Nickname"    │  │  │  ⭐ 42 Achievements              │ │
│  │    │                 │  │  └─────────────────────────────────┘ │
│  │    └─────────────────┘  │                                     │
│  │                         │  ┌─────────────────────────────────┐ │
│  │  S001 • Alex Chen       │  │  SHOWCASE                       │ │
│  │  🏫 Class 1-A            │  ├─────────────────────────────────┤ │
│  │  📅 Joined Jan 15, 2026  │  │  ⭐ ⭐ ⭐  Favorite Characters    │ │
│  │  🔥 7 Day Streak 🏆      │  │  ┌───┐ ┌───┐ ┌───┐ ┌───┐       │ │
│  │  [✏️ Edit Profile]      │  │  │ C │ │ C │ │ C │ │ C │       │ │
│  │                         │  │  │ 1 │ │ 2 │ │ 3 │ │ 4 │       │ │
│  └─────────────────────────┘  │  └───┘ └───┘ └───┘ └───┘       │ │
│                                │                                     │
│                                │  🏆 Achievement Badges             │ │
│                                │  🏅 🥇 🥈 🎖️ 🎗️                    │ │
│                                └─────────────────────────────────┘ │
│                                                                     │
│  ┌────────────────────────────────────────────────────────────────┐ │
│  │  RECENT ACTIVITY                             [View All ▶]      │ │
│  ├────────────────────────────────────────────────────────────────┤ │
│  │  🎰 Pulled [5★] Dragon Slayer - "Finally got the legendary!"   │ │
│  │     2 hours ago                                                 │ │
│  │  ─────────────────────────────────────────────────────────────  │ │
│  │  🏆 Achievement Unlocked: "Century Club" (100 pulls)           │ │
│  │     5 hours ago                                                 │ │
│  │  ─────────────────────────────────────────────────────────────  │ │
│  │  ✅ Quest Completed: "Daily Login" (+50 pts)                   │ │
│  │     Yesterday                                                   │ │
│  │  ─────────────────────────────────────────────────────────────  │ │
│  │  🎰 Pulled [4★] Speedster - "Speed boost activated!"           │ │
│  │     Yesterday                                                   │ │
│  └────────────────────────────────────────────────────────────────┘ │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘
```

### 10.4 Friends Page

```
┌─────────────────────────────────────────────────────────────────────┐
│  CLASSROOM LEGENDS                                                  │
├─────────────────────────────────────────────────────────────────────┤
│  🏠 🏆 📖 👤 👥                      ⭐ 15,240 │ ✨ 2,500           │ ├─────────────────────────────────────────────────────────────────────┤
│                                                                     │
│  ┌─────────────────────────────────┐ ┌─────────────────────────────┐ │
│  │  🔍 Add Friend                  │ │  FRIEND REQUESTS (2)         │ │
│  │  [Search by ID or name...] [🔍]│ ├─────────────────────────────┤ │ └─────────────────────────────────┘ │ │  📥 Incoming:                    │ │
│                                  │ │  • S042 Mayo wants to connect│ │
│                                  │ │    [Accept] [Decline]        │ │
│                                  │ │  • S089 Mike wants to connect│ │
│                                  │ │    [Accept] [Decline]        │ │
│                                  │ │                               │ │
│                                  │ ├─────────────────────────────┤ │
│                                  │ │  📤 Outgoing:                 │ │
│                                  │ │  • S044 Sarah - Pending      │ │
│                                  │ │    [Cancel Request]          │ │
│                                  │ │                               │ │
│                                  └───────────────────────────────┘ │
│                                                                     │
│  ┌────────────────────────────────────────────────────────────────┐ │
│  │  MY FRIENDS (12)                            [Online: 5]       │ │
│  ├────────────────────────────────────────────────────────────────┤ │
│  │  🟢 S023 Lisa        Rank #5   Points: 13,500   Pulls: 1,150  │ │
│  │     [View Profile] [Send Gift] [Challenge] [Remove]          │ │
│  │  ─────────────────────────────────────────────────────────────  │ │
│  │  🟢 S044 Sarah       Rank #8   Points: 12,100   Pulls: 890    │ │
│  │     [View Profile] [Send Gift] [Challenge] [Remove]          │ │
│  │  ─────────────────────────────────────────────────────────────  │ │
│  │  🔴 S067 Tom         Rank #12  Points: 11,900   Pulls: 850    │ │
│  │     [View Profile] [Send Gift] [Challenge] [Remove]          │
│  │  ─────────────────────────────────────────────────────────────  │ │
│  │  🟢 S012 Emma        Rank #9   Points: 11,700   Pulls: 820    │ │
│  │     [View Profile] [Send Gift] [Challenge] [Remove]          │ │
│  │  ─────────────────────────────────────────────────────────────  │ │
│  │  🟢 S033 James       Rank #15  Points: 11,500   Pulls: 780    │ │
│  │     [View Profile] [Send Gift] [Challenge] [Remove]          │ │
│  └────────────────────────────────────────────────────────────────┘ │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘
```

---

## Implementation Priority

| Priority | Feature | Effort | Impact |
|----------|---------|--------|--------|
| P0 | Leaderboard core (types, filters, display) | High | High |
| P0 | Album core (views, progress, missing indicators) | High | High |
| P0 | Profile page (header, stats, showcase) | Medium | High |
| P1 | Teacher leaderboard management | Medium | Medium |
| P1 | Set bonus system | Medium | Medium |
| P1 | Real-time updates | Medium | Medium |
| P2 | Friends system | High | Medium |
| P2 | Wishlist feature | Low | Low |
| P2 | Lucky leaderboard calculation | Low | Low |

---

## Next Steps

1. **Review and approve** this design document
2. **Create Firestore indexes** for efficient queries
3. **Implement Cloud Functions** for cache regeneration and triggers
4. **Build UI components** following the cyberpunk theme
5. **Test performance** with simulated data (1000 students)
6. **Deploy to staging** for teacher feedback

---

*Document Version: 1.0*  
*Author: Architect Mode*  
*Review Status: Pending*
