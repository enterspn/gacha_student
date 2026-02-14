# Phase 1 — Enhanced Banner System + Pity Counter UI

## Technical Design Document

**Project:** Classroom Legends (Classroom Gacha System)  
**Stack:** React 18 + Vite + Tailwind CSS + Firebase Firestore  
**Date:** 2026-02-10  

---

## Table of Contents

1. [Overview](#1-overview)
2. [Firestore Data Model](#2-firestore-data-model)
3. [Banner System Architecture](#3-banner-system-architecture)
4. [Modified Gacha Engine](#4-modified-gacha-engine)
5. [UI Components](#5-ui-components)
6. [Firebase Services](#6-firebase-services)
7. [Teacher Dashboard Changes](#7-teacher-dashboard-changes)
8. [Migration Plan](#8-migration-plan)
9. [Implementation Checklist](#9-implementation-checklist)

---

## 1. Overview

### Current State

- **3 hardcoded banners** in `src/pages/HomePage.jsx` — Football/Strikers, Anime/Animeverse, Famous/Hall of Fame
- **Single global pity counter** stored as `pityCounter` on the student document
- **No rate-up system** — all characters of the same rarity have equal probability
- **No 10-pull guarantee** — 10-pulls can yield all 3★ characters
- **No time-limited banners** — all banners are always available

### Target State

- **Firestore-driven banners** — teachers create/manage banners from the dashboard
- **Per-banner pity tracking** — each banner maintains its own pity counter per student
- **Rate-up featured characters** — banners can boost specific character drop rates
- **Limited banners** with start/end dates and countdown timers
- **Standard banners** that are always available (migrated from current hardcoded themes)
- **Guaranteed 4★+ on every 10-pull**
- **Visual pity progress bar** on the gacha page

---

## 2. Firestore Data Model

### 2.1 New Collection: `banners`

```
banners/{bannerId}
├── name: string              // "Strikers Banner"
├── type: string              // "standard" | "limited"
├── theme: string             // "football" | "anime" | "famous" | "custom"
├── description: string       // "World-class football legends await!"
├── bannerImageUrl: string    // URL to banner artwork
├── active: boolean           // Master toggle for visibility
├── featuredCharacterIds: string[]  // Character doc IDs with rate-up
├── rateUpPercent: number     // 50 = 50% chance among same-rarity pool
├── startDate: string         // ISO 8601 timestamp, null for standard
├── endDate: string           // ISO 8601 timestamp, null for standard
├── costSingle: number        // 160 (override per banner if needed)
├── costTen: number           // 1600
├── sortOrder: number         // Display ordering
├── createdAt: string         // ISO 8601 timestamp
├── updatedAt: string         // ISO 8601 timestamp
│
│   // Visual customization
├── style: {
│     bgGradient: string      // "from-green-900/80 to-green-500/20"
│     borderColor: string     // "border-green-500"
│     glowEffect: string      // "shadow-[0_0_20px_rgba(34,197,94,0.4)]"
│     accentColor: string     // "text-green-400"
│     emoji: string           // "⚽"
│   }
```

**Key design decisions:**
- `type: "standard"` banners have no `startDate`/`endDate` and are always shown
- `type: "limited"` banners are only shown when current time is between `startDate` and `endDate` AND `active` is true
- `featuredCharacterIds` references documents in the existing `characters` collection
- `rateUpPercent` controls how much of the same-rarity pool is allocated to featured characters (e.g., 50 means featured characters share 50% of the probability, non-featured share the other 50%)
- `style` object allows teachers to customize the visual appearance per banner

### 2.2 Modified Collection: `students`

```
students/{docId}
├── ... (existing fields unchanged)
├── pityCounter: number       // DEPRECATED — kept for backward compat
│
│   // NEW: Per-banner pity tracking
├── bannerPity: {
│     [bannerId]: number      // e.g., "banner_football_std": 23
│   }
```

**Key design decisions:**
- `bannerPity` is a map where keys are banner IDs and values are pity counters
- The old `pityCounter` field is preserved during migration but no longer used by new code
- When a banner is deleted, its pity data remains (harmless orphaned data)
- New students get `bannerPity: {}` — pity starts at 0 implicitly (missing key = 0)

### 2.3 Unchanged Collection: `characters`

The existing `characters` collection remains as-is:

```
characters/{charId}
├── name: string
├── rarity: number            // 3, 4, or 5
├── theme: string             // "football" | "anime" | "famous"
├── imageUrl: string
```

No changes needed. Banners reference characters by their document ID via `featuredCharacterIds`.

---

## 3. Banner System Architecture

### 3.1 Banner Lifecycle

```mermaid
stateDiagram-v2
    [*] --> Draft: Teacher creates banner
    Draft --> Active: Teacher sets active=true
    Active --> Expired: endDate passes for limited type
    Active --> Inactive: Teacher sets active=false
    Inactive --> Active: Teacher re-enables
    Expired --> [*]: Banner no longer shown
    
    note right of Draft: Banner exists in Firestore but not visible to students
    note right of Active: Banner visible on HomePage, students can pull
    note right of Expired: Limited banners auto-expire, standard banners never expire
```

### 3.2 Banner Visibility Rules

A banner is **visible** to students when ALL of these are true:
1. `active === true`
2. For `type === "limited"`: `now >= startDate AND now <= endDate`
3. For `type === "standard"`: always visible when active

### 3.3 Rate-Up Mechanics

When a student pulls on a banner with featured characters:

1. **Roll rarity** first (3★/4★/5★) using existing pity-aware rates
2. **Check if featured characters exist** at the rolled rarity
3. If featured characters exist at that rarity:
   - Roll a `rateUpPercent`% chance (e.g., 50%)
   - **Win rate-up**: Pick randomly from featured characters of that rarity
   - **Lose rate-up**: Pick randomly from ALL non-featured characters of that rarity in the banner's theme
4. If no featured characters exist at that rarity:
   - Pick randomly from all characters of that rarity in the banner's theme (standard behavior)

**Example with 50% rate-up:**
- Banner theme: football, featured: Messi (5★), Neymar (4★)
- Student rolls a 5★ → 50% chance to get Messi, 50% chance to get any other 5★ football character
- Student rolls a 4★ → 50% chance to get Neymar, 50% chance to get any other 4★ football character
- Student rolls a 3★ → No featured 3★, so normal random from all 3★ football characters

### 3.4 Per-Banner Pity System

```mermaid
flowchart TD
    A[Student pulls on Banner X] --> B{Read bannerPity.bannerX}
    B -->|Key exists| C[pity = bannerPity.bannerX]
    B -->|Key missing| D[pity = 0]
    C --> E[Roll with pity value]
    D --> E
    E --> F{Got 5-star?}
    F -->|Yes| G[Reset: bannerPity.bannerX = 0]
    F -->|No| H[Increment: bannerPity.bannerX += 1]
    G --> I[Save to Firestore]
    H --> I
```

- Each banner has its own independent pity counter per student
- Soft pity starts at pull 75, hard pity at pull 90 (unchanged thresholds)
- Pity counters persist even if a banner becomes inactive (for when it returns)

### 3.5 Guaranteed 4★ on 10-Pull

For every 10-pull batch:
1. Roll all 10 characters normally (with pity system)
2. After rolling, check if any result is 4★ or higher
3. If **none** are 4★+, upgrade the **last roll** (index 9) to 4★
   - Re-roll that slot as a 4★ using the same rate-up logic
   - This preserves the pity counter behavior (the 4★ guarantee does NOT reset 5★ pity)

This approach is standard in gacha games (Genshin Impact, etc.) and ensures:
- The guarantee doesn't interfere with 5★ pity tracking
- Players always feel value from a 10-pull
- The upgrade happens on the last slot for dramatic reveal ordering

---

## 4. UI Components

### 4.1 New Components

#### `src/components/banner/BannerCard.jsx`
Replaces the hardcoded theme cards on HomePage. Renders a single banner card with:
- Banner name, subtitle, emoji/image
- Theme-specific gradient and glow effects from `banner.style`
- **Limited badge** with countdown timer for limited banners
- Links to `/gacha/{bannerId}` instead of `/gacha/{theme}`

#### `src/components/banner/BannerCountdown.jsx`
Countdown timer component for limited banners:
- Shows days, hours, minutes, seconds remaining
- Cyberpunk-styled with neon text
- Auto-hides when timer reaches zero
- Uses `useEffect` with `setInterval` for real-time updates

#### `src/components/gacha/PityProgressBar.jsx`
Visual pity counter display:
- Horizontal progress bar from 0 to 90
- **Segment markers** at 75 (soft pity) and 90 (hard pity)
- Color transitions: blue (0-74) → yellow (75-89) → red (90)
- Current count displayed as `{current}/90`
- Tooltip explaining soft/hard pity mechanics
- Cyberpunk styling with glow effects

```
┌─────────────────────────────────────────────────────────────┐
│ PITY_TRACKER                                    23 / 90     │
│ ████████░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░ │
│                                          ▲ 75        ▲ 90   │
│                                       SOFT_PITY   HARD_PITY  │
└─────────────────────────────────────────────────────────────┘
```

#### `src/components/banner/BannerManager.jsx`
Teacher dashboard component for banner CRUD:
- List all banners with status indicators
- Create new banner form
- Edit existing banner
- Toggle active/inactive
- Select featured characters from existing character pool
- Preview banner appearance

#### `src/components/banner/BannerForm.jsx`
Reusable form for creating/editing banners:
- Fields for all banner properties
- Character multi-select for featured characters (filtered by theme)
- Date pickers for limited banner start/end dates
- Style customization (gradient, border color, glow, emoji)
- Live preview panel

### 4.2 Modified Components

#### `src/pages/HomePage.jsx`
**Changes:**
- Remove hardcoded `THEMES` array
- Fetch active banners from Firestore on mount
- Render `BannerCard` components dynamically
- Show standard banners first, then limited banners sorted by end date
- Loading skeleton while fetching banners

#### `src/pages/GachaPage.jsx`
**Changes:**
- Route changes from `/gacha/:theme` to `/gacha/:bannerId`
- Fetch banner data by ID instead of using hardcoded theme styles
- Pass `bannerId` to `useGacha` hook instead of `theme`
- Add `PityProgressBar` component below the banner display
- Display featured characters section showing rate-up characters
- Show banner-specific costs (from banner document)

#### `src/hooks/useGacha.js`
**Changes:**
- Accept `bannerId` instead of `theme`
- Fetch banner document to get theme, featured characters, rate-up config
- Read pity from `user.bannerPity[bannerId]` instead of `user.pityCounter`
- Pass featured character IDs and rate-up percent to the gacha engine
- Update `bannerPity[bannerId]` in Firestore after pulls
- Support the 10-pull 4★ guarantee

#### `src/pages/TeacherDashboard.jsx`
**Changes:**
- Add new "Banners" tab in the sidebar navigation
- Integrate `BannerManager` component
- Add banner count to sidebar

#### `src/App.jsx`
**Changes:**
- Update route from `/gacha/:theme` to `/gacha/:bannerId`

### 4.3 Component Hierarchy

```mermaid
flowchart TD
    App --> HomePage
    App --> GachaPage
    App --> TeacherDashboard
    
    HomePage --> BannerCard[BannerCard x N]
    BannerCard --> BannerCountdown
    
    GachaPage --> PityProgressBar
    GachaPage --> CardReveal
    GachaPage --> useGacha[useGacha hook]
    
    TeacherDashboard --> BannerManager
    BannerManager --> BannerForm
    
    useGacha --> gachaEngine[gachaEngine.js]
    useGacha --> services[Firebase services]
```

---

## 5. Firebase Services

### 5.1 New Service Functions in `src/firebase/services.js`

#### Banner CRUD

```javascript
// Get all active banners (for student-facing pages)
async function getActiveBanners(): Promise<Banner[]>
// - Queries banners where active === true
// - Filters limited banners by date client-side
// - Sorts by sortOrder

// Get a single banner by ID
async function getBannerById(bannerId: string): Promise<Banner | null>

// Create a new banner (teacher only)
async function createBanner(bannerData: Partial<Banner>): Promise<string>
// - Auto-generates ID
// - Sets createdAt/updatedAt timestamps

// Update an existing banner (teacher only)
async function updateBanner(bannerId: string, updates: Partial<Banner>): Promise<void>
// - Updates updatedAt timestamp

// Delete a banner (teacher only)
async function deleteBanner(bannerId: string): Promise<void>

// Toggle banner active status
async function toggleBannerActive(bannerId: string, active: boolean): Promise<void>
```

#### Modified Gacha Update

```javascript
// Updated performGachaUpdate to support per-banner pity
async function performGachaUpdate(
  studentDocId: string,
  cost: number,
  newItems: Array<{charId: string, theme: string}>,
  bannerId: string,
  newBannerPity: number
): Promise<void>
// - Updates bannerPity[bannerId] instead of pityCounter
// - Uses dot notation: `bannerPity.${bannerId}`: newBannerPity
```

#### Helper Functions

```javascript
// Get featured characters for a banner
async function getFeaturedCharacters(characterIds: string[]): Promise<Character[]>
// - Batch fetch characters by IDs
// - Used to display featured characters on banner UI

// Get student's pity for a specific banner
function getStudentBannerPity(student: Student, bannerId: string): number
// - Returns student.bannerPity?.[bannerId] ?? 0
// - Pure function, no Firestore call
```

### 5.2 Firestore Rules Update

Add rules for the new `banners` collection in `firestore.rules`:

```
match /banners/{bannerId} {
  allow read: if true;           // All users can read banners
  allow write: if true;          // Teachers can manage (simplified for demo)
}
```

Also update `students` rules to allow the new `bannerPity` field updates:

```
match /students/{studentId} {
  allow read, create, update: if true;  // Already allows this
  allow delete: if false;
}
```

No rule changes needed for students since `update` is already allowed.

---

## 6. Modified Gacha Engine

### 6.1 Changes to `src/utils/gachaEngine.js`

The gacha engine needs these modifications:

#### New: `pickCharacterWithRateUp()`

```javascript
/**
 * Pick a character with rate-up support
 * @param {Array} pool - All characters for this theme
 * @param {number} rarity - Rolled rarity
 * @param {string} theme - Banner theme
 * @param {string[]} featuredIds - Featured character IDs
 * @param {number} rateUpPercent - Rate-up percentage (0-100)
 * @returns {object | null}
 */
export function pickCharacterWithRateUp(pool, rarity, theme, featuredIds, rateUpPercent)
```

**Logic:**
1. Filter pool by rarity and theme
2. Split into featured and non-featured
3. If featured characters exist at this rarity:
   - Roll `Math.random() * 100 < rateUpPercent`
   - If won: pick from featured
   - If lost: pick from non-featured
4. If no featured at this rarity: pick from all (existing behavior)

#### Modified: `rollMultiple()`

```javascript
/**
 * Updated signature with rate-up and guarantee support
 * @param {number} count - 1 or 10
 * @param {number} pityCounter - Current pity for this banner
 * @param {Array} pool - Characters for this banner's theme
 * @param {string} theme
 * @param {object} options - { featuredIds: string[], rateUpPercent: number }
 * @returns {{ results: Array, newPityCounter: number }}
 */
export function rollMultiple(count, pityCounter, pool, theme, options = {})
```

**Changes:**
- Accept optional `options` parameter (backward compatible)
- Use `pickCharacterWithRateUp()` when `options.featuredIds` is provided
- After all rolls in a 10-pull, check for 4★ guarantee
- If no 4★+ found in 10 results, replace last result with a forced 4★ roll

#### New: `applyTenPullGuarantee()`

```javascript
/**
 * Ensure at least one 4★+ in a 10-pull batch
 * @param {Array} results - The 10 roll results
 * @param {Array} pool - Character pool
 * @param {string} theme
 * @param {string[]} featuredIds
 * @param {number} rateUpPercent
 * @returns {Array} - Modified results with guarantee applied
 */
function applyTenPullGuarantee(results, pool, theme, featuredIds, rateUpPercent)
```

#### Constants (unchanged)

```javascript
export const PITY_MAX = 90
export const SOFT_PITY_START = 75
export const COST_SINGLE = 160   // Default, can be overridden by banner
export const COST_TEN = 1600     // Default, can be overridden by banner
```

### 6.2 Rate Calculation Flow

```mermaid
flowchart TD
    A[Pull Request] --> B[Read banner config]
    B --> C[Get pity for this banner]
    C --> D[getRates with pity]
    D --> E[rollRarity - determine 3/4/5 star]
    E --> F{Featured chars at this rarity?}
    F -->|Yes| G[Roll rate-up chance]
    G -->|Won| H[Pick from featured pool]
    G -->|Lost| I[Pick from non-featured pool]
    F -->|No| J[Pick from full rarity pool]
    H --> K{Is 10-pull?}
    I --> K
    J --> K
    K -->|Yes, all done| L{Any result 4-star+?}
    K -->|No, or more rolls| M[Continue rolling]
    L -->|Yes| N[Return results]
    L -->|No| O[Upgrade last roll to 4-star]
    O --> N
    M --> D
```

---

## 7. Teacher Dashboard Changes

### 7.1 New Tab: Banners

Add a third tab "Banners" to the existing sidebar in `TeacherDashboard.jsx`:

```
┌──────────────────┐
│  🛡 ADMIN        │
│  Control Center   │
│                   │
│  👥 Students      │
│  🔥 Characters    │
│  🎯 Banners  ←NEW│
│                   │
│  [QR SCANNER]     │
│  [RETURN TO APP]  │
└──────────────────┘
```

### 7.2 Banner Management UI

#### Banner List View

```
┌─────────────────────────────────────────────────────────────────┐
│ Banner Management                                    [+ Create] │
│ // System Status: Online // Authenticated: T001                 │
├─────────────────────────────────────────────────────────────────┤
│ ┌─────────────────────────────────────────────────────────────┐ │
│ │ ⚽ STRIKERS BANNER              STANDARD    ● Active        │ │
│ │ Football legends                                            │ │
│ │ Featured: Messi, Ronaldo        [Edit] [Toggle] [Delete]    │ │
│ └─────────────────────────────────────────────────────────────┘ │
│ ┌─────────────────────────────────────────────────────────────┐ │
│ │ ✨ ANIMEVERSE BANNER            STANDARD    ● Active        │ │
│ │ Anime heroes unite                                          │ │
│ │ Featured: None                  [Edit] [Toggle] [Delete]    │ │
│ └─────────────────────────────────────────────────────────────┘ │
│ ┌─────────────────────────────────────────────────────────────┐ │
│ │ 🎄 HOLIDAY SPECIAL              LIMITED     ○ Inactive      │ │
│ │ Dec 20 - Jan 5                                              │ │
│ │ Featured: Einstein, Tesla       [Edit] [Toggle] [Delete]    │ │
│ └─────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
```

#### Banner Create/Edit Form

```
┌─────────────────────────────────────────────────────────────────┐
│ Create New Banner                                               │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│ Banner Name:    [________________________]                      │
│ Description:    [________________________]                      │
│ Type:           ( ) Standard  ( ) Limited                       │
│ Theme:          [▼ football / anime / famous ]                  │
│                                                                 │
│ ── Limited Banner Settings ──────────────────                   │
│ Start Date:     [2026-03-01T00:00]                              │
│ End Date:       [2026-03-15T23:59]                              │
│                                                                 │
│ ── Rate-Up Settings ─────────────────────                       │
│ Rate-Up %:      [50] %                                          │
│ Featured Characters:                                            │
│   [x] ★★★★★ Lionel Messi                                       │
│   [ ] ★★★★★ Cristiano Ronaldo                                  │
│   [x] ★★★★  Neymar Jr                                          │
│   [ ] ★★★★  Mohamed Salah                                      │
│   ...                                                           │
│                                                                 │
│ ── Costs ────────────────────────────────                       │
│ Single Pull:    [160] PTS                                       │
│ 10-Pull:        [1600] PTS                                      │
│                                                                 │
│ ── Visual Style ─────────────────────────                       │
│ Emoji:          [⚽]                                             │
│ Accent Color:   [▼ green / purple / amber / blue / pink ]       │
│                                                                 │
│                              [Cancel]  [Save Banner]            │
└─────────────────────────────────────────────────────────────────┘
```

### 7.3 Style Presets

To simplify banner creation, provide preset style configurations:

| Preset | Gradient | Border | Glow | Accent |
|--------|----------|--------|------|--------|
| Green (Football) | `from-green-900/80 to-green-500/20` | `border-green-500` | `shadow-[0_0_20px_rgba(34,197,94,0.4)]` | `text-green-400` |
| Purple (Anime) | `from-purple-900/80 to-purple-500/20` | `border-purple-500` | `shadow-[0_0_20px_rgba(168,85,247,0.4)]` | `text-purple-400` |
| Amber (Famous) | `from-amber-900/80 to-amber-500/20` | `border-amber-500` | `shadow-[0_0_20px_rgba(234,179,8,0.4)]` | `text-amber-400` |
| Blue (Custom) | `from-blue-900/80 to-blue-500/20` | `border-blue-500` | `shadow-[0_0_20px_rgba(59,130,246,0.4)]` | `text-blue-400` |
| Pink (Custom) | `from-pink-900/80 to-pink-500/20` | `border-pink-500` | `shadow-[0_0_20px_rgba(236,72,153,0.4)]` | `text-pink-400` |
| Red (Custom) | `from-red-900/80 to-red-500/20` | `border-red-500` | `shadow-[0_0_20px_rgba(239,68,68,0.4)]` | `text-red-400` |

Teachers select a preset, and the `style` object is auto-populated. Advanced users can override individual values.

---

## 8. Migration Plan

### 8.1 Strategy: Parallel Deployment

The migration uses a **parallel approach** — the new banner system is deployed alongside the old hardcoded system, then the old code is removed once banners are seeded.

### 8.2 Step-by-Step Migration

#### Step 1: Create Seed Script for Default Banners

Create `scripts/seedBanners.js` that seeds the 3 standard banners into Firestore:

```javascript
const defaultBanners = [
  {
    id: 'banner_football_std',
    name: 'STRIKERS',
    type: 'standard',
    theme: 'football',
    description: 'SPORT_MODE // FIFA — World-class football legends',
    active: true,
    featuredCharacterIds: [],
    rateUpPercent: 0,
    startDate: null,
    endDate: null,
    costSingle: 160,
    costTen: 1600,
    sortOrder: 1,
    style: {
      bgGradient: 'from-green-900/80 to-green-500/20',
      borderColor: 'border-green-500',
      glowEffect: 'shadow-[0_0_20px_rgba(34,197,94,0.4)]',
      accentColor: 'text-green-400',
      emoji: '⚽'
    }
  },
  // ... anime and famous banners similarly
]
```

#### Step 2: Migrate Student Pity Data

Create `scripts/migratePity.js`:
- Read all students
- For each student with `pityCounter > 0`:
  - Copy value to `bannerPity.banner_football_std`, `bannerPity.banner_anime_std`, `bannerPity.banner_famous_std` (assign to all standard banners since we don't know which banner the old pity was for)
  - OR set all to 0 and reset pity (simpler, less confusing for students)
- **Recommended:** Reset all pity to 0 with a clear announcement ("New banner system! All pity counters have been reset.")

#### Step 3: Update Firestore Rules

Add the `banners` collection rules as described in section 5.2.

#### Step 4: Deploy Code Changes

1. Add new service functions
2. Update `gachaEngine.js` with rate-up and guarantee logic
3. Update `useGacha.js` hook
4. Create new UI components
5. Update `HomePage.jsx` to fetch banners from Firestore
6. Update `GachaPage.jsx` to use banner ID routing
7. Update `App.jsx` routes
8. Add banner management to `TeacherDashboard.jsx`

#### Step 5: Run Seed Scripts

```bash
node scripts/seedBanners.js
node scripts/migratePity.js  # if migrating pity data
```

#### Step 6: Remove Legacy Code

- Remove hardcoded `THEMES` array from `HomePage.jsx`
- Remove hardcoded `THEME_STYLES` from `GachaPage.jsx`
- Remove old `pityCounter` references (keep field in Firestore for safety)

### 8.3 Rollback Plan

If issues arise:
1. The old `pityCounter` field is never deleted from student documents
2. The hardcoded `THEMES` can be restored by reverting `HomePage.jsx`
3. Banner documents in Firestore can be deleted without affecting other data

---

## 9. Implementation Checklist

### Firestore & Backend
- [ ] Create `scripts/seedBanners.js` — seed 3 standard banners
- [ ] Create `scripts/migratePity.js` — migrate/reset student pity data
- [ ] Update `firestore.rules` — add `banners` collection rules
- [ ] Add banner CRUD functions to `src/firebase/services.js`
- [ ] Add `performGachaUpdate()` variant for per-banner pity
- [ ] Add `getActiveBanners()` service function
- [ ] Add `getBannerById()` service function

### Gacha Engine
- [ ] Add `pickCharacterWithRateUp()` to `src/utils/gachaEngine.js`
- [ ] Modify `rollMultiple()` to accept rate-up options
- [ ] Add `applyTenPullGuarantee()` for 10-pull 4★ guarantee
- [ ] Add unit tests for rate-up logic
- [ ] Add unit tests for 10-pull guarantee

### UI Components
- [ ] Create `src/components/banner/BannerCard.jsx`
- [ ] Create `src/components/banner/BannerCountdown.jsx`
- [ ] Create `src/components/gacha/PityProgressBar.jsx`
- [ ] Create `src/components/banner/BannerManager.jsx`
- [ ] Create `src/components/banner/BannerForm.jsx`

### Page Updates
- [ ] Update `src/pages/HomePage.jsx` — dynamic banner loading
- [ ] Update `src/pages/GachaPage.jsx` — banner ID routing, pity bar, featured display
- [ ] Update `src/hooks/useGacha.js` — banner-aware pulling
- [ ] Update `src/pages/TeacherDashboard.jsx` — add Banners tab
- [ ] Update `src/App.jsx` — change route from `:theme` to `:bannerId`

### Migration & Deployment
- [ ] Run `seedBanners.js` on Firestore
- [ ] Run `migratePity.js` on Firestore
- [ ] Remove hardcoded theme arrays from HomePage and GachaPage
- [ ] Test end-to-end: banner creation → student pull → pity tracking → rate-up
- [ ] Test limited banner countdown and auto-expiry
- [ ] Test 10-pull guarantee across edge cases
