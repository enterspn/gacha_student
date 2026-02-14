# Phase 2 — Achievement & Quest System + Daily Login Bonus

## Technical Design Document

**Project:** Classroom Legends (Classroom Gacha System)  
**Stack:** React 18 + Vite + Tailwind CSS + Firebase Firestore  
**Date:** 2026-02-10  
**Phase:** 2 of 3

---

## Table of Contents

1. [Overview](#1-overview)
2. [Firestore Data Model](#2-firestore-data-model)
3. [Achievement System Design](#3-achievement-system-design)
4. [Quest System Design](#4-quest-system-design)
5. [Daily Login Bonus System](#5-daily-login-bonus-system)
6. [UI Components](#6-ui-components)
7. [Firebase Services](#7-firebase-services)
8. [Integration Plan](#8-integration-plan)
9. [Seed Data](#9-seed-data)
10. [Migration Plan](#10-migration-plan)

---

## 1. Overview

### Phase 2 Goals

After implementing the enhanced banner system in Phase 1, Phase 2 adds engagement systems to keep students motivated:

- **Achievement System** — Badge-based progression with tiers (Bronze → Platinum)
- **Quest System** — Daily, Weekly, and One-time missions with auto-completion
- **Daily Login Bonus** — Calendar-based rewards with streak bonuses

### Current System State

```
┌─────────────────────────────────────────────────────────────┐
│                    CURRENT ARCHITECTURE                    │
├─────────────────────────────────────────────────────────────┤
│  students/{studentId}                                      │
│    ├── studentId, name, points, inventory[]                 │
│    ├── pityCounter (deprecated), bannerPity{}              │
│    └── createdAt                                           │
├─────────────────────────────────────────────────────────────┤
│  banners/{bannerId}                                        │
│    ├── name, type, theme, featuredCharacterIds[]           │
│    ├── rateUpPercent, startDate, endDate                   │
│    ├── costSingle, costTen, sortOrder, active              │
│    └── style{}                                             │
├─────────────────────────────────────────────────────────────┤
│  characters/{charId}                                      │
│    ├── name, rarity, theme, imageUrl                       │
└─────────────────────────────────────────────────────────────┘
```

### Target System State

```
┌─────────────────────────────────────────────────────────────┐
│                  PHASE 2 ARCHITECTURE                      │
├─────────────────────────────────────────────────────────────┤
│  ACHIEVEMENTS                                               │
│  achievements/{achievementId}                              │
│    ├── name, description, icon, category                    │
│    ├── requirementType, requirementValue                    │
│    ├── tier: bronze|silver|gold|platinum                   │
│    ├── rewardType, rewardValue, rewardItem                 │
│    └── isActive                                            │
├─────────────────────────────────────────────────────────────┤
│  QUESTS                                                     │
│  quests/{questId}                                          │
│    ├── name, description, type                              │
│    ├── requirementType, requirementValue                   │
│    ├── rewardType, rewardValue, rewardItem                 │
│    ├── isActive, isDaily, isWeekly                         │
│    └── resetAt (for daily/weekly)                          │
├─────────────────────────────────────────────────────────────┤
│  STUDENTS (UPDATED)                                        │
│  students/{studentId}                                      │
│    ├── ...existing fields...                               │
│    ├── achievements{}    // earned achievements            │
│    ├── questProgress{}   // quest progress tracking         │
│    ├── loginStreak{                                    │
│    │   current, lastLoginDate, longest, rewardsClaimed[]   │
│    │ }                                                    │
│    └── stardust            // new currency                  │
└─────────────────────────────────────────────────────────────┘
```

---

## 2. Firestore Data Model

### 2.1 New Collection: `achievements`

```javascript
achievements/{achievementId}
├── name: string                    // "Football Enthusiast"
├── description: string            // "Collect 10 football characters"
├── category: string                // "collection" | "pull" | "time" | "point" | "social"
├── icon: string                    // Emoji or icon class name
├── tier: string                    // "bronze" | "silver" | "gold" | "platinum"
│
├── // Requirement definition
├── requirementType: string         // "collect_characters" | "collect_rarity" | 
                                    // "total_pulls" | "total_points" | 
                                    // "login_days" | "unique_themes" |
                                    // "specific_character"
├── requirementValue: any           // { theme: "football", count: 10 }
│                                 // or { rarity: 4, count: 5 }
│                                 // or { characterId: "char_123", count: 1 }
│
├── // Reward definition
├── rewardType: string              // "points" | "stardust" | "item" | "title"
├── rewardValue: number             // 100 (points) or 50 (stardust)
├── rewardItem: string             // itemId if rewardType is "item"
├── rewardTitle: string            // "Legend Collector" if rewardType is "title"
│
├── // Metadata
├── isActive: boolean              // true = visible/earnable
├── sortOrder: number              // Display order within category
├── createdAt: string               // ISO 8601 timestamp
└── updatedAt: string               // ISO 8601 timestamp
```

**Examples:**

```javascript
// Collection achievement - Bronze tier
{
  name: "First Steps",
  description: "Collect your first 3★ character",
  category: "collection",
  icon: "🌟",
  tier: "bronze",
  requirementType: "collect_rarity",
  requirementValue: { rarity: 3, count: 1 },
  rewardType: "stardust",
  rewardValue: 10,
  isActive: true,
  sortOrder: 1
}

// Collection achievement - Platinum tier
{
  name: "Legend Master",
  description: "Collect all 5★ characters from every theme",
  category: "collection",
  icon: "👑",
  tier: "platinum",
  requirementType: "collect_all_five_star",
  requirementValue: {},
  rewardType: "points",
  rewardValue: 5000,
  isActive: true,
  sortOrder: 100
}

// Pull achievement
{
  name: "Dedicated Collector",
  description: "Perform 100 gacha pulls",
  category: "pull",
  icon: "🎰",
  tier: "gold",
  requirementType: "total_pulls",
  requirementValue: { count: 100 },
  rewardType: "stardust",
  rewardValue: 200,
  isActive: true,
  sortOrder: 5
}

// Social achievement
{
  name: "Generous Soul",
  description: "Gift 50 points to other students",
  category: "social",
  icon: "🎁",
  tier: "silver",
  requirementType: "points_gifted",
  requirementValue: { count: 50 },
  rewardType: "stardust",
  rewardValue: 100,
  isActive: true,
  sortOrder: 3
}
```

### 2.2 New Collection: `quests`

```javascript
quests/{questId}
├── name: string                    // "Daily Login"
├── description: string             // "Log in to Classroom Legends"
├── type: string                   // "daily" | "weekly" | "onetime"
│
├── // Requirement definition
├── requirementType: string         // "login" | "pull_once" | "pull_ten" |
                                    // "collect_character" | "collect_rarity" |
                                    // "earn_points" | "use_banner"
├── requirementValue: any           // { count: 1 } or { rarity: 4 } etc.
│
├── // Reward definition
├── rewardType: string              // "points" | "stardust" | "item" | "ticket"
├── rewardValue: number             // e.g., 100 points
├── rewardItem: string             // "guaranteed_4star_ticket" if ticket reward
│
├── // Behavior
├── isActive: boolean              // true = visible/claimable
├── isClaimable: boolean           // false = auto-claim on completion
├── sortOrder: number              // Display order
├── resetAt: string               // ISO 8601 - next reset time (daily/weekly)
├── expiresAt: string             // ISO 8601 - deadline (for one-time)
│
├── // Tracking
├── targetValue: number            // e.g., 10 (for progress display)
├── currentValue: number           // Computed, not stored
│
├── // Metadata
├── createdAt: string
└── updatedAt: string
```

**Quest Type Definitions:**

| Type | Reset | Auto-Claim | Example |
|------|-------|------------|---------|
| `daily` | Every 24h (midnight) | Some quests | "Pull once", "Login" |
| `weekly` | Every Sunday midnight | Some quests | "Collect 5 characters", "Earn 1000 points" |
| `onetime` | Never | No | "First pull", "Register account" |

**Examples:**

```javascript
// Daily quest - auto-claimed
{
  name: "Good Morning",
  description: "Log in to Classroom Legends",
  type: "daily",
  requirementType: "login",
  requirementValue: { count: 1 },
  rewardType: "points",
  rewardValue: 50,
  isActive: true,
  isClaimable: true,  // Auto-claimed on login
  resetAt: "2026-02-11T00:00:00Z",
  sortOrder: 1
}

// Daily quest - manual claim
{
  name: "Test Your Luck",
  description: "Perform 1 gacha pull",
  type: "daily",
  requirementType: "pull_once",
  requirementValue: { count: 1 },
  rewardType: "stardust",
  rewardValue: 25,
  isActive: true,
  isClaimable: false,  // Shows in quest board until claimed
  resetAt: "2026-02-11T00:00:00Z",
  sortOrder: 2
}

// Weekly quest
{
  name: "Collector Week",
  description: "Collect 5 characters of any rarity",
  type: "weekly",
  requirementType: "collect_characters",
  requirementValue: { count: 5 },
  rewardType: "ticket",
  rewardValue: 1,
  rewardItem: "guaranteed_4star_ticket",
  isActive: true,
  isClaimable: false,
  resetAt: "2026-02-15T00:00:00Z",
  sortOrder: 1
}

// One-time quest
{
  name: "Welcome!",
  description: "Register your account",
  type: "onetime",
  requirementType: "register",
  requirementValue: { count: 1 },
  rewardType: "stardust",
  rewardValue: 100,
  isActive: true,
  isClaimable: false,
  expiresAt: null,
  sortOrder: 1
}
```

### 2.3 Modified Collection: `students`

```javascript
students/{docId}
├── ...existing fields...
│
├── // NEW: Achievement tracking
├── achievements: {
│     [achievementId]: {
│         earnedAt: string,        // ISO 8601 timestamp
│         progress: number,         // Current progress (if applicable)
│         tier: string              // bronze|silver|gold|platinum
│     }
│   }
│
├── // NEW: Quest progress
├── questProgress: {
│     [questId]: {
│         currentValue: number,     // Current progress
│         isCompleted: boolean,     // True when completed
│         claimedAt: string|null,  // Null if not yet claimed
│         period: string            // "2026-02-10" for daily/weekly tracking
│     }
│   }
│
├── // NEW: Login streak
├── loginStreak: {
│     current: number,             // Current streak count
│     longest: number,             // Longest streak achieved
│     lastLoginDate: string,        // ISO date "2026-02-10"
│     rewardsClaimed: string[]       // Array of claimed day indices [0, 1, 2...]
│   }
│
├── // NEW: Currency
└── stardust: number               // Premium currency (default 0)
```

### 2.4 New Collection: `login_rewards` (Optional - for customizable rewards)

```javascript
login_rewards/{rewardId}
├── dayIndex: number               // 0-30 (day of the cycle)
├── rewardType: string             // "points" | "stardust" | "ticket" | "item"
├── rewardValue: number
├── rewardItem: string             // e.g., "guaranteed_4star_ticket"
├── streakRequired: number          // Minimum streak for this reward
└── isActive: boolean
```

---

## 3. Achievement System Design

### 3.1 Achievement Categories & Tiers

**Categories:**

| Category | Description | Example |
|----------|-------------|---------|
| `collection` | Collecting characters | "Collect 10 football characters" |
| `pull` | Gacha-related actions | "Perform 50 pulls" |
| `time` | Time-based milestones | "Login 30 days in a row" |
| `point` | Points-related | "Earn 10,000 total points" |
| `social` | Interactions with others | "Gift 100 points" |

**Tiers (Collection achievements only):**

```
┌─────────────────────────────────────────────────────────────┐
│                    ACHIEVEMENT TIERS                        │
├─────────┬─────────────────────────────────────────────────┤
│ BRONZE  │ Entry-level achievements                        │
│         │ Example: Collect 3★ characters (5)              │
├─────────┼─────────────────────────────────────────────────┤
│ SILVER  │ Mid-level achievements                           │
│         │ Example: Collect 3★ characters (20)              │
├─────────┼─────────────────────────────────────────────────┤
│ GOLD    │ Advanced achievements                            │
│         │ Example: Collect 3★ characters (50)              │
├─────────┼─────────────────────────────────────────────────┤
│ PLATINUM│ Ultimate achievements                            │
│         │ Example: Collect all 3★ characters              │
└─────────┴─────────────────────────────────────────────────┘
```

### 3.2 Achievement Tracking Flow

```mermaid
flowchart TD
    A[Achievement Trigger] --> B{What triggered?}
    B -->|Pull| C[Check pull achievements]
    B -->|Inventory Change| D[Check collection achievements]
    B -->|Login| E[Check login/time achievements]
    B -->|Points Change| F[Check point achievements]
    
    C --> G[Evaluate requirements]
    D --> G
    E --> G
    F --> G
    
    G --> H{Requirement met?}
    H -->|Yes| I[Is achievement already earned?]
    H -->|No| J[Update progress]
    I -->|No| K[Award achievement]
    I -->|Yes| L[Ignore]
    
    K --> M[Add to student.achievements]
    K --> N[Grant rewards]
    K --> O[Trigger notification]
```

### 3.3 Progress Calculation

**For collection-based achievements:**

```javascript
function calculateCollectionProgress(student, requirement) {
  const { rarity, theme, characterId, count } = requirement
  
  let characters = student.inventory || []
  
  // Filter by theme if specified
  if (theme) {
    // Need to join with characters collection to get theme
    // This is done server-side or cached
  }
  
  // Filter by rarity if specified
  if (rarity) {
    characters = characters.filter(c => c.rarity === rarity)
  }
  
  // Filter by specific character if specified
  if (characterId) {
    characters = characters.filter(c => c.charId === characterId)
    return { current: characters.length, target: count }
  }
  
  return { current: characters.length, target: count }
}
```

### 3.4 Achievement Display UI

**Student Profile - Achievement Section:**

```
┌─────────────────────────────────────────────────────────────┐
│  🏆 ACHIEVEMENTS                          12 / 45 Earned     │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │ 🌟 First Steps                          [BRONZE]      │   │
│  │ Collect your first 3★ character                        │   │
│  │ ✅ Completed Feb 8, 2026                 +10 Stardust │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │ 🎰 Lucky Beginnings                       [SILVER]    │   │
│  │ Perform 10 gacha pulls                                  │   │
│  │ ████████████░░░░░░░░░░░░░░░░░░░░░░░░░░░ 7 / 10      │   │
│  │ +50 Stardust                                          │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │ 👑 Legend Master                      [🔒 PLATINUM]   │   │
│  │ Collect all 5★ characters from every theme           │   │
│  │ 🔒 Locked - Complete Silver achievements first        │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

---

## 4. Quest System Design

### 4.1 Quest Types

| Type | Reset Time | Examples |
|------|------------|----------|
| `daily` | Daily at midnight | Login, Pull once, Collect 4★+ |
| `weekly` | Weekly on Sunday | Collect 5 characters, Earn 1000 points |
| `onetime` | Never | Register account, First pull, First 5★ |

### 4.2 Quest Completion Logic

```mermaid
flowchart TD
    A[Quest Event Trigger] --> B{Is quest active?}
    B -->|No| C[Ignore]
    B -->|Yes| D{Is quest in current period?}
    
    D -->|No| E[Reset quest progress]
    D -->|Yes| F{Is already completed?}
    
    F -->|Yes| G[Ignore]
    F -->|No| H{Is auto-claim?}
    
    H -->|Yes| I[Mark complete, grant reward]
    H -->|No| J[Update progress, show in quest board]
    
    I --> K[Trigger notification]
    J --> L[User views quest board]
    L --> M[User claims reward]
    M --> K
```

### 4.3 Quest Progress Tracking

**For daily/weekly quests:**

```javascript
// On each day reset (server-side function)
async function resetDailyQuests(studentId) {
  const student = await getStudent(studentId)
  const today = new Date().toISOString().split('T')[0]
  
  // Check if student logged in yesterday (for streak)
  if (student.loginStreak.lastLoginDate === yesterday) {
    // Continue streak
  } else if (student.loginStreak.lastLoginDate === today) {
    // Already logged in today, don't reset
    return
  } else {
    // Streak broken (for login quests)
    student.loginStreak.current = 0
  }
  
  // Reset daily quests
  for (const questId in student.questProgress) {
    const quest = await getQuest(questId)
    if (quest.type === 'daily') {
      student.questProgress[questId] = {
        currentValue: 0,
        isCompleted: false,
        claimedAt: null,
        period: today
      }
    }
  }
}
```

### 4.4 Quest Board UI

```
┌─────────────────────────────────────────────────────────────┐
│  📋 QUESTS                                       Refresh 2:30│
├─────────────────────────────────────────────────────────────┤
│  ┌─────────────────────────────────────────────────────┐   │
│  │ 📅 DAILY QUESTS                            3 / 5    │   │
│  ├─────────────────────────────────────────────────────┤   │
│  │ ✅ Good Morning                                        │   │
│  │    Log in to Classroom Legends                        │   │
│  │    ✅ Claimed                            +50 Points  │   │
│  ├─────────────────────────────────────────────────────┤   │
│  │ 🎰 Test Your Luck                          [70%]     │   │
│  │    Perform 1 gacha pull                                 │   │
│  │    ████████████░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░  │   │
│  │    Claim Reward                            +25 SD    │   │
│  ├─────────────────────────────────────────────────────┤   │
│  │ ⭐ Star Power                                         │   │
│  │    Collect a 4★ or higher character                   │   │
│  │    🔄 In Progress                                     │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │ 📆 WEEKLY QUESTS                           1 / 3    │   │
│  ├─────────────────────────────────────────────────────┤   │
│  │ 🎯 Collector Week                                   │   │
│  │    Collect 5 characters of any rarity               │   │
│  │    ████████░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░  │   │
│  │    Claim Reward                       1x 4★ Ticket  │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  🎁 ONE-TIME QUESTS                                      │
│  ├─────────────────────────────────────────────────────┤   │
│  │ 🌟 Welcome!                                          │   │
│  │    Register your account                             │   │
│  │    ✅ Completed                           +100 SD   │   │
│  ├─────────────────────────────────────────────────────┤   │
│  │ 🎰 First Pull!                                        │   │
│  │    Perform your first gacha pull                     │   │
│  │    🔄 In Progress                                     │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
│  SD = Stardust                                              │
└─────────────────────────────────────────────────────────────┘
```

### 4.5 Auto-Completion Rules

**Quests that auto-complete on login:**

- Daily Login quest
- Any "login" type quest
- Streak-related quests

**Quests that complete on action:**

- Pull quests → Complete after pull action
- Collection quests → Complete when character obtained
- Points quests → Complete when points earned

---

## 5. Daily Login Bonus System

### 5.1 Login Streak Logic

```javascript
function updateLoginStreak(student) {
  const today = new Date().toISOString().split('T')[0]
  const yesterday = getYesterdayDate()
  const lastLogin = student.loginStreak.lastLoginDate
  
  if (lastLogin === today) {
    // Already logged in today, no change
    return student.loginStreak
  }
  
  let newStreak = {
    ...student.loginStreak,
    lastLoginDate: today
  }
  
  if (lastLogin === yesterday) {
    // Consecutive day - increment streak
    newStreak.current += 1
    if (newStreak.current > newStreak.longest) {
      newStreak.longest = newStreak.current
    }
  } else {
    // Streak broken - reset to 1
    newStreak.current = 1
  }
  
  return newStreak
}

function getYesterdayDate() {
  const yesterday = new Date()
  yesterday.setDate(yesterday.getDate() - 1)
  return yesterday.toISOString().split('T')[0]
}
```

### 5.2 Missed Day Logic

**Options:**
1. **Strict Reset** — Miss one day, streak resets to 0
2. **Grace Period** — Miss up to 1 day, streak continues (2-day grace)
3. **Calendar-style** — Streak tracks monthly, not cumulative

**Selected: Strict Reset (Simple & Fair)**

```
Day 1: Login → Streak: 1
Day 2: Login → Streak: 2
Day 3: No login → Streak: 1 (next login)
```

### 5.3 Monthly Calendar View

```
┌─────────────────────────────────────────────────────────────┐
│  📅 FEBRUARY 2026                              Current: 5   │
├─────────────────────────────────────────────────────────────┤
│  Sun  Mon  Tue  Wed  Thu  Fri  Sat                       │
│   1    2    3    4    5    6    7                        │
│  ✅   ✅   ✅   ✅   ✅    -    -                        │
│   8    9   10   11   12   13   14                       │
│   -    -    -    -    -    -    -                        │
│  15   16   17   18   19   20   21                       │
│   -    -    -    -    -    -    -                        │
│  22   23   24   25   26   27   28                       │
│   -    -    -    -    -    -    -                        │
│                                                             │
│  🔥 Longest Streak: 5 days                                  │
│  ⭐ Next Reward: 50 Points (Day 6)                          │
└─────────────────────────────────────────────────────────────┘
```

### 5.4 Reward Table

**30-Day Cycle:**

```
┌────────┬──────────────┬─────────────────────┬─────────────┐
│  Day   │  Streak      │  Reward             │   Value     │
├────────┼──────────────┼─────────────────────┼─────────────┤
│   1    │     1        │  Points             │    100      │
│   2    │     2        │  Stardust           │     25      │
│   3    │     3        │  Points             │    150      │
│   4    │     4        │  Stardust           │     50      │
│   5    │     5        │  Points             │    200      │
│   6    │     6        │  🎁 Bonus Gift      │   Mystery   │
│   7    │     7        │  4★ Guaranteed 🎟   │   Ticket    │
├────────┼──────────────┼─────────────────────┼─────────────┤
│  8-13  │    8-13      │  Points + Stardust  │  Alternating│
│ 14-20  │   14-20      │  Higher values       │   ×1.5      │
│ 21-27  │   21-27      │  Even higher         │   ×2.0      │
│ 28-30  │   28-30      │  🎉 Super Rewards    │   ×3.0      │
└────────┴──────────────┴─────────────────────┴─────────────┘
```

**7-Day Cycle (Simplified Version):**

```
┌────────────────────────────────────────────────┐
│  DAY     1      2      3      4      5      6      7   │
│  REWARD  100pt  25SD  150pt  50SD  200pt  ???   🎟    │
│                                                         │
│  pt = Points | SD = Stardust | 🎟 = 4★ Ticket         │
└────────────────────────────────────────────────┘
```

### 5.5 Daily Login UI

```
┌─────────────────────────────────────────────────────────────┐
│  🎁 DAILY LOGIN                                🔥 5 Days   │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│     🎉 WELCOME BACK!                                        │
│     You've logged in for 5 consecutive days!                │
│                                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  DAY 1  │  DAY 2  │  DAY 3  │  DAY 4  │  DAY 5  │   │
│  │   ✅     │   ✅     │   ✅    │   ✅    │   ✅    │   │
│  │  100pt   │  25SD   │ 150pt   │  50SD   │  200pt  │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  DAY 6  │  DAY 7  │  DAY 8  │  DAY 9  │  DAY 10  │   │
│  │    🔒    │    🔒    │    🔒    │    🔒    │    🔒    │   │
│  │  ???     │  🎟 4★   │  ???     │  ???     │  ???     │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │              🎁 CLAIM YOUR REWARD!                   │   │
│  │                                                     │   │
│  │         ┌─────────────────────────────────┐         │   │
│  │         │                                 │         │   │
│  │         │      +200 POINTS REWARD         │         │   │
│  │         │                                 │         │   │
│  │         │     ┌───────────────────┐       │         │   │
│  │         │     │    CLAIM NOW      │       │         │   │
│  │         │     └───────────────────┘       │         │   │
│  │         │                                 │         │   │
│  │         └─────────────────────────────────┘         │   │
│  │                                                     │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
│  📅 Come back tomorrow for more rewards!                   │
└─────────────────────────────────────────────────────────────┘
```

---

## 6. UI Components

### 6.1 New Components

```
src/
├── components/
│   ├── achievements/
│   │   ├── AchievementCard.jsx        // Single achievement display
│   │   ├── AchievementGrid.jsx         // Grid of achievements
│   │   ├── AchievementProgress.jsx     // Progress bar component
│   │   ├── AchievementNotification.jsx // Toast notification
│   │   └── AchievementBadge.jsx        // Badge icon component
│   │
│   ├── quests/
│   │   ├── QuestCard.jsx               // Single quest display
│   │   ├── QuestBoard.jsx              // Main quest board page
│   │   ├── QuestProgress.jsx           // Progress bar
│   │   ├── DailyQuests.jsx             // Daily section
│   │   ├── WeeklyQuests.jsx            // Weekly section
│   │   └── OneTimeQuests.jsx          // One-time section
│   │
│   ├── login/
│   │   ├── DailyLoginCalendar.jsx      // Monthly calendar view
│   │   ├── DailyLoginReward.jsx        // Reward popup
│   │   ├── LoginStreakBadge.jsx        // Streak display
│   │   └── RewardClaimModal.jsx        // Claim reward modal
│   │
│   └── ui/
│       ├── ProgressBar.jsx             // Reusable progress bar
│       ├── TierBadge.jsx              // Bronze/Silver/Gold/Platinum
│       ├── NotificationToast.jsx       // Generic notification
│       └── StardustDisplay.jsx         // Stardust currency display
│
├── pages/
│   ├── ProfilePage.jsx                 // Student profile (updated)
│   ├── QuestBoardPage.jsx              // NEW - Quests page
│   └── DailyRewardsPage.jsx           // NEW - Daily login page
│
└── hooks/
    ├── useAchievements.js             // Hook for achievement logic
    ├── useQuests.js                   // Hook for quest logic
    ├── useDailyLogin.js               // Hook for login streak
    └── useProgress.js                 // Generic progress tracking
```

### 6.2 Updated Pages

**HomePage.jsx Changes:**
- Add daily login notification badge
- Show streak indicator in navbar
- Add quest notification badge

**ProfilePage.jsx (formerly maybe just Student Profile):**
- Add achievements section
- Add total achievements count
- Add progress stats

**Navbar.jsx Changes:**
```
┌─────────────────────────────────────────────────────────────┐
│  🏫 Classroom Legends      [Points: 2,500] [Stardust: 150]  │
├─────────────────────────────────────────────────────────────┤
│  🏠      📋 Quests      🎁 Rewards      📦 Inventory         │
│          🔥 5                                          │   │
└─────────────────────────────────────────────────────────────┘
```

### 6.3 Component Hierarchy

```mermaid
flowchart TD
    App --> HomePage
    App --> QuestBoardPage
    App --> ProfilePage
    
    QuestBoardPage --> QuestBoard
    QuestBoard --> DailyQuests
    QuestBoard --> WeeklyQuests
    QuestBoard --> OneTimeQuests
    
    DailyQuests --> QuestCard
    WeeklyQuests --> QuestCard
    OneTimeQuests --> QuestCard
    
    QuestCard --> QuestProgress
    QuestCard --> ClaimButton[Claim Button]
    
    HomePage --> DailyLoginReward
    HomePage --> LoginStreakBadge
    
    DailyLoginReward --> DailyLoginCalendar
    DailyLoginReward --> RewardClaimModal
    
    ProfilePage --> AchievementGrid
    AchievementGrid --> AchievementCard
    AchievementCard --> AchievementProgress
    AchievementCard --> TierBadge
    
    useAchievements --> FirebaseServices
    useQuests --> FirebaseServices
    useDailyLogin --> FirebaseServices
```

---

## 7. Firebase Services

### 7.1 New Service Functions

**src/firebase/services.js additions:**

```javascript
// ============================================================
// ACHIEVEMENT SERVICES
// ============================================================

/**
 * Get all active achievements
 * @returns {Promise<Array<Achievement>>}
 */
export async function getActiveAchievements() {
  const q = query(
    collection(db, 'achievements'),
    where('isActive', '==', true),
    orderBy('sortOrder', 'asc')
  )
  const snapshot = await getDocs(q)
  return snapshot.docs.map(d => ({ id: d.id, ...d.data() }))
}

/**
 * Get a single achievement by ID
 * @param {string} achievementId
 * @returns {Promise<Achievement | null>}
 */
export async function getAchievementById(achievementId) {
  const ref = doc(db, 'achievements', achievementId)
  const snap = await getDoc(ref)
  if (!snap.exists()) return null
  return { id: snap.id, ...snap.data() }
}

/**
 * Check and award achievements for a student
 * Called after events like pulls, inventory changes, etc.
 * @param {string} studentDocId
 * @param {string} eventType - 'pull' | 'inventory' | 'login' | 'points'
 * @param {object} eventData - Additional data about the event
 * @returns {Promise<Array>} - New achievements earned
 */
export async function checkAndAwardAchievements(studentDocId, eventType, eventData) {
  const student = await getStudentByDocId(studentDocId)
  const achievements = await getActiveAchievements()
  
  const newAchievements = []
  
  for (const achievement of achievements) {
    // Skip if already earned
    if (student.achievements?.[achievement.id]) continue
    
    // Check if achievement matches event type
    if (!matchesEventType(achievement, eventType)) continue
    
    // Check if requirement is met
    if (await checkAchievementRequirement(student, achievement, eventData)) {
      // Award achievement
      await awardAchievement(studentDocId, achievement)
      newAchievements.push(achievement)
    }
  }
  
  return newAchievements
}

/**
 * Award an achievement to a student
 * @param {string} studentDocId
 * @param {Achievement} achievement
 */
async function awardAchievement(studentDocId, achievement) {
  const ref = doc(db, 'students', studentDocId)
  await updateDoc(ref, {
    [`achievements.${achievement.id}`]: {
      earnedAt: new Date().toISOString(),
      progress: achievement.requirementValue?.count || 0,
      tier: achievement.tier
    },
    // Grant rewards
    ...(achievement.rewardType === 'points' && {
      'points': increment(achievement.rewardValue)
    }),
    ...(achievement.rewardType === 'stardust' && {
      'stardust': increment(achievement.rewardValue)
    })
  })
}

// ============================================================
// QUEST SERVICES
// ============================================================

/**
 * Get all active quests for a student
 * @returns {Promise<Array<Quest>>}
 */
export async function getActiveQuests() {
  const q = query(
    collection(db, 'quests'),
    where('isActive', '==', true),
    orderBy('sortOrder', 'asc')
  )
  const snapshot = await getDocs(q)
  return snapshot.docs.map(d => ({ id: d.id, ...d.data() }))
}

/**
 * Get student's quest progress
 * @param {string} studentDocId
 * @returns {Promise<object>}
 */
export async function getStudentQuestProgress(studentDocId) {
  const student = await getStudentByDocId(studentDocId)
  return student.questProgress || {}
}

/**
 * Update quest progress after an event
 * @param {string} studentDocId
 * @param {string} questId
 * @param {number} incrementBy
 * @returns {Promise<boolean>} - True if quest completed
 */
export async function updateQuestProgress(studentDocId, questId, incrementBy = 1) {
  const student = await getStudentByDocId(studentDocId)
  const quest = await getQuestById(questId)
  const today = new Date().toISOString().split('T')[0]
  
  // Get current progress
  const currentProgress = student.questProgress?.[questId] || {
    currentValue: 0,
    isCompleted: false,
    claimedAt: null,
    period: today
  }
  
  // Check if in same period
  if (quest.type !== 'onetime' && currentProgress.period !== today) {
    // Reset for new period
    currentProgress.currentValue = 0
    currentProgress.isCompleted = false
    currentProgress.claimedAt = null
    currentProgress.period = today
  }
  
  // Skip if already completed
  if (currentProgress.isCompleted) return false
  
  // Update progress
  const newValue = currentProgress.currentValue + incrementBy
  const completed = newValue >= quest.requirementValue.count
  
  await updateDoc(doc(db, 'students', studentDocId), {
    [`questProgress.${questId}`]: {
      ...currentProgress,
      currentValue: newValue,
      isCompleted: completed,
      claimedAt: completed && quest.isClaimable ? new Date().toISOString() : null
    }
  })
  
  return completed
}

/**
 * Claim a quest reward
 * @param {string} studentDocId
 * @param {string} questId
 * @returns {Promise<object>} - The quest and rewards granted
 */
export async function claimQuestReward(studentDocId, questId) {
  const student = await getStudentByDocId(studentDocId)
  const quest = await getQuestById(questId)
  const progress = student.questProgress?.[questId]
  
  if (!progress?.isCompleted || progress.claimedAt) {
    throw new Error('Quest not completed or already claimed')
  }
  
  // Grant rewards
  const rewards = {}
  if (quest.rewardType === 'points') {
    rewards.points = quest.rewardValue
  } else if (quest.rewardType === 'stardust') {
    rewards.stardust = quest.rewardValue
  } else if (quest.rewardType === 'ticket') {
    // Add ticket to inventory
    rewards.inventory = [...(student.inventory || []), {
      itemId: quest.rewardItem,
      obtainedAt: new Date().toISOString()
    }]
  }
  
  // Update student document
  await updateDoc(doc(db, 'students', studentDocId), {
    [`questProgress.${questId}.claimedAt`]: new Date().toISOString(),
    ...rewards
  })
  
  return { quest, rewards }
}

/**
 * Reset daily quests for a student
 * Called by a scheduled function or on login
 * @param {string} studentDocId
 */
export async function resetDailyQuests(studentDocId) {
  const quests = await getActiveQuests()
  const today = new Date().toISOString().split('T')[0]
  
  for (const quest of quests) {
    if (quest.type === 'daily') {
      await updateDoc(doc(db, 'students', studentDocId), {
        [`questProgress.${quest.id}`]: {
          currentValue: 0,
          isCompleted: false,
          claimedAt: null,
          period: today
        }
      })
    }
  }
}

// ============================================================
// DAILY LOGIN SERVICES
// ============================================================

/**
 * Update login streak for a student
 * @param {string} studentDocId
 * @returns {Promise<object>} - Updated streak info and any rewards
 */
export async function updateLoginStreak(studentDocId) {
  const student = await getStudentByDocId(studentDocId)
  const today = new Date().toISOString().split('T')[0]
  const yesterday = getYesterdayDate()
  
  const currentStreak = student.loginStreak || {
    current: 0,
    longest: 0,
    lastLoginDate: null,
    rewardsClaimed: []
  }
  
  // Already logged in today
  if (currentStreak.lastLoginDate === today) {
    return { streak: currentStreak, reward: null }
  }
  
  let newStreak = {
    ...currentStreak,
    lastLoginDate: today
  }
  
  let reward = null
  
  if (currentStreak.lastLoginDate === yesterday) {
    // Consecutive login
    newStreak.current += 1
    if (newStreak.current > newStreak.longest) {
      newStreak.longest = newStreak.current
    }
    
    // Check if new reward should be claimed
    const dayIndex = (newStreak.current - 1) % 30
    if (!currentStreak.rewardsClaimed?.includes(dayIndex)) {
      reward = await getDailyReward(dayIndex, newStreak.current)
      newStreak.rewardsClaimed = [...(currentStreak.rewardsClaimed || []), dayIndex]
    }
  } else {
    // Streak broken, start fresh
    newStreak.current = 1
    
    // First day reward
    reward = await getDailyReward(0, 1)
    newStreak.rewardsClaimed = [0]
  }
  
  // Update student
  await updateDoc(doc(db, 'students', studentDocId), {
    loginStreak: newStreak,
    ...(reward && {
      [reward.type]: increment(reward.value)
    })
  })
  
  return { streak: newStreak, reward }
}

/**
 * Get daily reward for a streak day
 * @param {number} dayIndex - 0-based day index
 * @param {number} streak - Current streak count
 * @returns {Promise<object>}
 */
async function getDailyReward(dayIndex, streak) {
  // Default reward table
  const defaultRewards = [
    { type: 'points', value: 100 },
    { type: 'stardust', value: 25 },
    { type: 'points', value: 150 },
    { type: 'stardust', value: 50 },
    { type: 'points', value: 200 },
    { type: 'mystery', value: 100 },
    { type: 'ticket', value: 1, item: 'guaranteed_4star_ticket' }
  ]
  
  const reward = defaultRewards[dayIndex % 7]
  return {
    day: dayIndex + 1,
    streak,
    ...reward
  }
}

/**
 * Get today's login reward (for claiming)
 * @param {string} studentDocId
 * @returns {Promise<object | null>}
 */
export async function claimDailyReward(studentDocId) {
  const student = await getStudentByDocId(studentDocId)
  const today = new Date().toISOString().split('T')[0]
  
  const streak = student.loginStreak || { current: 0, rewardsClaimed: [] }
  
  // Already logged in today?
  if (streak.lastLoginDate !== today) {
    throw new Error('Not logged in today')
  }
  
  const dayIndex = (streak.current - 1) % 30
  if (streak.rewardsClaimed?.includes(dayIndex)) {
    return null // Already claimed
  }
  
  // Grant reward
  const reward = await getDailyReward(dayIndex, streak.current)
  
  await updateDoc(doc(db, 'students', studentDocId), {
    [`loginStreak.rewardsClaimed`]: [...streak.rewardsClaimed, dayIndex],
    [reward.type]: increment(reward.value)
  })
  
  return reward
}

// ============================================================
// HELPER FUNCTIONS
// ============================================================

function matchesEventType(achievement, eventType) {
  const mapping = {
    'collection': 'inventory',
    'pull': 'pull',
    'time': 'login',
    'point': 'points',
    'social': 'social'
  }
  return mapping[achievement.category] === eventType
}

async function checkAchievementRequirement(student, achievement, eventData) {
  const { requirementType, requirementValue } = achievement
  
  switch (requirementType) {
    case 'collect_characters':
      const inventory = student.inventory || []
      const themeCount = requirementValue.theme
        ? inventory.filter(i => i.theme === requirementValue.theme).length
        : inventory.length
      return themeCount >= requirementValue.count
    
    case 'collect_rarity':
      const rarityCount = (student.inventory || [])
        .filter(i => i.rarity === requirementValue.rarity).length
      return rarityCount >= requirementValue.count
    
    case 'total_pulls':
      const totalPulls = student.inventory?.length || 0
      return totalPulls >= requirementValue.count
    
    case 'login_days':
      return student.loginStreak?.current >= requirementValue.count
    
    case 'total_points':
      return student.points >= requirementValue.count
    
    default:
      return false
  }
}

function getYesterdayDate() {
  const yesterday = new Date()
  yesterday.setDate(yesterday.getDate() - 1)
  return yesterday.toISOString().split('T')[0]
}

function increment(value) {
  // This would use Firestore increment in actual implementation
  // For type reference only
  return { increment: value }
}
```

### 7.2 Firestore Rules Updates

```javascript
// firestore.rules

rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    
    // Existing rules...
    match /students/{studentId} {
      allow read: if true;
      allow write: if true;
    }
    
    match /characters/{charId} {
      allow read: if true;
      allow write: if true;
    }
    
    match /banners/{bannerId} {
      allow read: if true;
      allow write: if true;
    }
    
    // NEW: Achievements collection
    match /achievements/{achievementId} {
      allow read: if true;
      allow write: if true;  // Teachers only in production
    }
    
    // NEW: Quests collection
    match /quests/{questId} {
      allow read: if true;
      allow write: if true;  // Teachers only in production
    }
    
    // NEW: Login rewards (optional)
    match /login_rewards/{rewardId} {
      allow read: if true;
      allow write: if true;  // Teachers only
    }
  }
}
```

---

## 8. Integration Plan

### 8.1 Login Flow Integration

```
┌─────────────────────────────────────────────────────────────┐
│                   LOGIN FLOW                                │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  1. User enters credentials                                  │
│     ↓                                                       │
│  2. AuthContext.login() → services.getStudent()              │
│     ↓                                                       │
│  3. On success:                                              │
│     a. Set user in context                                  │
│     b. Update login streak (services.updateLoginStreak)     │
│     c. Check daily login quest (auto-complete)              │
│     d. Check time-based achievements                        │
│     e. Reset daily quests if new day                        │
│     ↓                                                       │
│  4. Show daily login reward popup if applicable              │
│     ↓                                                       │
│  5. Navigate to HomePage                                    │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

### 8.2 Gacha Pull Integration

```
┌─────────────────────────────────────────────────────────────┐
│                   PULL FLOW                                 │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  1. User clicks pull button                                  │
│     ↓                                                       │
│  2. useGacha hook executes pull                              │
│     ↓                                                       │
│  3. services.performGachaUpdate() updates:                   │
│     - points                                                 │
│     - inventory                                              │
│     - bannerPity                                             │
│     ↓                                                       │
│  4. After successful pull:                                   │
│     a. Check pull achievements (10, 50, 100 pulls)           │
│     b. Check rarity achievements (first 4★/5★)              │
│     c. Update quest progress (pull quests)                   │
│     d. Trigger achievement notification if earned           │
│     ↓                                                       │
│  5. Show pull results animation                              │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

### 8.3 Inventory Change Integration

```javascript
// When a character is obtained (through any means)
async function onCharacterObtained(studentDocId, character) {
  // Update inventory (already done in performGachaUpdate)
  
  // Check collection achievements
  await services.checkAndAwardAchievements(
    studentDocId,
    'inventory',
    { character, rarity: character.rarity, theme: character.theme }
  )
  
  // Check quest progress for collection quests
  const pullQuests = ['pull_once', 'pull_ten']
  // Update relevant quests...
}
```

### 8.4 Navigation Updates

**App.jsx Route Changes:**

```javascript
// Add new routes
<Route path="/quests" element={<ProtectedRoute><QuestBoardPage /></ProtectedRoute>} />
<Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
<Route path="/rewards" element={<ProtectedRoute><DailyRewardsPage /></ProtectedRoute>} />
```

**Navbar.jsx Updates:**

```javascript
// Add quest badge
<Link to="/quests" className="relative">
  <QuestsIcon />
  {uncompletedQuests > 0 && (
    <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
      {uncompletedQuests}
    </span>
  )}
</Link>

// Add login streak badge
{loginStreak.current > 1 && (
  <span className="flex items-center gap-1 text-amber-400">
    🔥 {loginStreak.current}
  </span>
)}
```

### 8.5 Modified Components

**HomePage.jsx:**

```javascript
// Add useDailyLogin hook
const { streak, reward, claimReward } = useDailyLogin(user?.id)

// Show daily login reward modal on mount if applicable
useEffect(() => {
  if (reward && !reward.claimed) {
    setShowDailyReward(true)
  }
}, [reward])
```

**GachaPage.jsx:**

```javascript
// Add achievement/quest update after pull
const handlePullComplete = async (results) => {
  // Existing animation logic...
  
  // After animation, check achievements
  await checkAchievementsAfterPull(results)
}
```

**InventoryPage.jsx:**

```javascript
// Add achievement progress to character details
const characterProgress = useMemo(() => {
  return calculateCollectionProgress(user, character)
}, [user, character])
```

---

## 9. Seed Data

### 9.1 Sample Achievements

```javascript
// scripts/seedAchievements.js

const achievements = [
  // === COLLECTION ACHIEVEMENTS ===
  
  // 3★ Collection - Bronze
  {
    name: "First Steps",
    description: "Collect your first 3★ character",
    category: "collection",
    icon: "🌟",
    tier: "bronze",
    requirementType: "collect_rarity",
    requirementValue: { rarity: 3, count: 1 },
    rewardType: "stardust",
    rewardValue: 10,
    isActive: true,
    sortOrder: 1
  },
  {
    name: "Building the Team",
    description: "Collect 5 3★ characters",
    category: "collection",
    icon: "📦",
    tier: "bronze",
    requirementType: "collect_rarity",
    requirementValue: { rarity: 3, count: 5 },
    rewardType: "stardust",
    rewardValue: 25,
    isActive: true,
    sortOrder: 2
  },
  {
    name: "Growing Collection",
    description: "Collect 20 3★ characters",
    category: "collection",
    icon: "📚",
    tier: "silver",
    requirementType: "collect_rarity",
    requirementValue: { rarity: 3, count: 20 },
    rewardType: "stardust",
    rewardValue: 75,
    isActive: true,
    sortOrder: 3
  },
  
  // 4★ Collection - Silver
  {
    name: "Lucky Find",
    description: "Collect your first 4★ character",
    category: "collection",
    icon: "✨",
    tier: "silver",
    requirementType: "collect_rarity",
    requirementValue: { rarity: 4, count: 1 },
    rewardType: "stardust",
    rewardValue: 50,
    isActive: true,
    sortOrder: 10
  },
  {
    name: "Rising Star",
    description: "Collect 5 4★ characters",
    category: "collection",
    icon: "⭐",
    tier: "gold",
    requirementType: "collect_rarity",
    requirementValue: { rarity: 4, count: 5 },
    rewardType: "stardust",
    rewardValue: 150,
    isActive: true,
    sortOrder: 11
  },
  
  // 5★ Collection - Gold
  {
    name: "Legendary Discovery",
    description: "Collect your first 5★ character",
    category: "collection",
    icon: "🌟",
    tier: "gold",
    requirementType: "collect_rarity",
    requirementValue: { rarity: 5, count: 1 },
    rewardType: "stardust",
    rewardValue: 200,
    isActive: true,
    sortOrder: 20
  },
  {
    name: "Hall of Famer",
    description: "Collect 3 5★ characters",
    category: "collection",
    icon: "🏆",
    tier: "platinum",
    requirementType: "collect_rarity",
    requirementValue: { rarity: 5, count: 3 },
    rewardType: "points",
    rewardValue: 1000,
    isActive: true,
    sortOrder: 21
  },
  
  // Theme Collection - Platinum
  {
    name: "Football Expert",
    description: "Collect all 3★ football characters",
    category: "collection",
    icon: "⚽",
    tier: "platinum",
    requirementType: "collect_theme",
    requirementValue: { theme: "football", rarity: 3 },
    rewardType: "points",
    rewardValue: 500,
    isActive: true,
    sortOrder: 30
  },
  
  // === PULL ACHIEVEMENTS ===
  
  {
    name: "First Pull",
    description: "Perform your first gacha pull",
    category: "pull",
    icon: "🎰",
    tier: "bronze",
    requirementType: "total_pulls",
    requirementValue: { count: 1 },
    rewardType: "stardust",
    rewardValue: 10,
    isActive: true,
    sortOrder: 100
  },
  {
    name: "Dedicated Collector",
    description: "Perform 50 gacha pulls",
    category: "pull",
    icon: "🎰",
    tier: "silver",
    requirementType: "total_pulls",
    requirementValue: { count: 50 },
    rewardType: "stardust",
    rewardValue: 100,
    isActive: true,
    sortOrder: 101
  },
  {
    name: "Gacha Master",
    description: "Perform 100 gacha pulls",
    category: "pull",
    icon: "🎰",
    tier: "gold",
    requirementType: "total_pulls",
    requirementValue: { count: 100 },
    rewardType: "stardust",
    rewardValue: 250,
    isActive: true,
    sortOrder: 102
  },
  {
    name: "Legendary Puller",
    description: "Perform 500 gacha pulls",
    category: "pull",
    icon: "🎰",
    tier: "platinum",
    requirementType: "total_pulls",
    requirementValue: { count: 500 },
    rewardType: "ticket",
    rewardValue: 1,
    rewardItem: "guaranteed_5star_ticket",
    isActive: true,
    sortOrder: 103
  },
  
  // === TIME/LOGIN ACHIEVEMENTS ===
  
  {
    name: "Getting Started",
    description: "Log in 3 days in a row",
    category: "time",
    icon: "🔥",
    tier: "bronze",
    requirementType: "login_days",
    requirementValue: { count: 3 },
    rewardType: "stardust",
    rewardValue: 30,
    isActive: true,
    sortOrder: 200
  },
  {
    name: "Consistent Player",
    description: "Log in 7 days in a row",
    category: "time",
    icon: "🔥",
    tier: "silver",
    requirementType: "login_days",
    requirementValue: { count: 7 },
    rewardType: "stardust",
    rewardValue: 100,
    isActive: true,
    sortOrder: 201
  },
  {
    name: "Week Warrior",
    description: "Log in 14 days in a row",
    category: "time",
    icon: "🔥",
    tier: "gold",
    requirementType: "login_days",
    requirementValue: { count: 14 },
    rewardType: "ticket",
    rewardValue: 1,
    rewardItem: "guaranteed_4star_ticket",
    isActive: true,
    sortOrder: 202
  },
  {
    name: "Monthly Champion",
    description: "Log in 30 days in a row",
    category: "time",
    icon: "🔥",
    tier: "platinum",
    requirementType: "login_days",
    requirementValue: { count: 30 },
    rewardType: "ticket",
    rewardValue: 1,
    rewardItem: "guaranteed_5star_ticket",
    isActive: true,
    sortOrder: 203
  },
  
  // === POINT ACHIEVEMENTS ===
  
  {
    name: "Point Collector",
    description: "Earn 1,000 total points",
    category: "point",
    icon: "💰",
    tier: "bronze",
    requirementType: "total_points",
    requirementValue: { count: 1000 },
    rewardType: "stardust",
    rewardValue: 25,
    isActive: true,
    sortOrder: 300
  },
  {
    name: "Point Millionaire",
    description: "Earn 10,000 total points",
    category: "point",
    icon: "💰",
    tier: "gold",
    requirementType: "total_points",
    requirementValue: { count: 10000 },
    rewardType: "stardust",
    rewardValue: 200,
    isActive: true,
    sortOrder: 301
  },
]
```

### 9.2 Sample Quests

```javascript
// scripts/seedQuests.js

const quests = [
  // === DAILY QUESTS ===
  
  {
    name: "Good Morning",
    description: "Log in to Classroom Legends",
    type: "daily",
    requirementType: "login",
    requirementValue: { count: 1 },
    rewardType: "points",
    rewardValue: 50,
    isActive: true,
    isClaimable: true,  // Auto-claim
    sortOrder: 1
  },
  {
    name: "Test Your Luck",
    description: "Perform 1 gacha pull",
    type: "daily",
    requirementType: "pull",
    requirementValue: { count: 1 },
    rewardType: "stardust",
    rewardValue: 25,
    isActive: true,
    isClaimable: false,
    sortOrder: 2
  },
  {
    name: "Double Fortune",
    description: "Perform a 10-pull",
    type: "daily",
    requirementType: "pull_ten",
    requirementValue: { count: 1 },
    rewardType: "stardust",
    rewardValue: 100,
    isActive: true,
    isClaimable: false,
    sortOrder: 3
  },
  {
    name: "Lucky Day",
    description: "Obtain a 4★ or higher character",
    type: "daily",
    requirementType: "collect_rarity",
    requirementValue: { rarity: 4, count: 1 },
    rewardType: "stardust",
    rewardValue: 75,
    isActive: true,
    isClaimable: false,
    sortOrder: 4
  },
  {
    name: "Practice Mode",
    description: "Earn 100 points from any activity",
    type: "daily",
    requirementType: "earn_points",
    requirementValue: { count: 100 },
    rewardType: "points",
    rewardValue: 100,
    isActive: true,
    isClaimable: false,
    sortOrder: 5
  },
  
  // === WEEKLY QUESTS ===
  
  {
    name: "Collector Week",
    description: "Collect 5 characters of any rarity",
    type: "weekly",
    requirementType: "collect_characters",
    requirementValue: { count: 5 },
    rewardType: "ticket",
    rewardValue: 1,
    rewardItem: "guaranteed_4star_ticket",
    isActive: true,
    isClaimable: false,
    sortOrder: 1
  },
  {
    name: "Pull Party",
    description: "Perform 10 gacha pulls this week",
    type: "weekly",
    requirementType: "pull",
    requirementValue: { count: 10 },
    rewardType: "stardust",
    rewardValue: 200,
    isActive: true,
    isClaimable: false,
    sortOrder: 2
  },
  {
    name: "High Roller",
    description: "Earn 1,000 points this week",
    type: "weekly",
    requirementType: "earn_points",
    requirementValue: { count: 1000 },
    rewardType: "points",
    rewardValue: 500,
    isActive: true,
    isClaimable: false,
    sortOrder: 3
  },
  {
    name: "Streak Master",
    description: "Log in 5 days this week",
    type: "weekly",
    requirementType: "login_days",
    requirementValue: { count: 5 },
    rewardType: "stardust",
    rewardValue: 150,
    isActive: true,
    isClaimable: false,
    sortOrder: 4
  },
  
  // === ONE-TIME QUESTS ===
  
  {
    name: "Welcome!",
    description: "Register your account",
    type: "onetime",
    requirementType: "register",
    requirementValue: { count: 1 },
    rewardType: "stardust",
    rewardValue: 100,
    isActive: true,
    isClaimable: false,
    sortOrder: 1
  },
  {
    name: "First Pull!",
    description: "Perform your first gacha pull",
    type: "onetime",
    requirementType: "pull",
    requirementValue: { count: 1 },
    rewardType: "points",
    rewardValue: 100,
    isActive: true,
    isClaimable: false,
    sortOrder: 2
  },
  {
    name: "First 4★!",
    description: "Obtain your first 4★ character",
    type: "onetime",
    requirementType: "collect_rarity",
    requirementValue: { rarity: 4, count: 1 },
    rewardType: "stardust",
    rewardValue: 50,
    isActive: true,
    isClaimable: false,
    sortOrder: 3
  },
  {
    name: "First 5★!",
    description: "Obtain your first 5★ character",
    type: "onetime",
    requirementType: "collect_rarity",
    requirementValue: { rarity: 5, count: 1 },
    rewardType: "ticket",
    rewardValue: 1,
    rewardItem: "guaranteed_5star_ticket",
    isActive: true,
    isClaimable: false,
    sortOrder: 4
  },
  {
    name: "Team Builder",
    description: "Collect 10 different characters",
    type: "onetime",
    requirementType: "collect_characters",
    requirementValue: { count: 10 },
    rewardType: "stardust",
    rewardValue: 200,
    isActive: true,
    isClaimable: false,
    sortOrder: 5
  },
  {
    name: "Century Club",
    description: "Reach 100 total pulls",
    type: "onetime",
    requirementType: "total_pulls",
    requirementValue: { count: 100 },
    rewardType: "ticket",
    rewardValue: 1,
    rewardItem: "guaranteed_4star_ticket",
    isActive: true,
    isClaimable: false,
    sortOrder: 6
  },
]
```

---

## 10. Migration Plan

### 10.1 Database Migration

**For existing students:**

```javascript
// Migration script to add new fields to existing students
async function migrateStudentFields(studentId) {
  const ref = doc(db, 'students', studentId)
  const snap = await getDoc(ref)
  
  if (!snap.exists()) return
  
  const data = snap.data()
  const updates = {}
  
  // Add achievements field if missing
  if (!data.achievements) {
    updates.achievements = {}
  }
  
  // Add questProgress field if missing
  if (!data.questProgress) {
    updates.questProgress = {}
  }
  
  // Add loginStreak field if missing
  if (!data.loginStreak) {
    updates.loginStreak = {
      current: 0,
      longest: 0,
      lastLoginDate: null,
      rewardsClaimed: []
    }
  }
  
  // Add stardust field if missing
  if (data.stardust === undefined) {
    updates.stardust = 0
  }
  
  if (Object.keys(updates).length > 0) {
    await updateDoc(ref, updates)
  }
}

// Run migration for all existing students
async function runMigration() {
  const students = await getAllStudents()
  for (const student of students) {
    await migrateStudentFields(student.id)
  }
}
```

### 10.2 Implementation Order

```
┌─────────────────────────────────────────────────────────────┐
│                 IMPLEMENTATION ORDER                        │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  PHASE 2A - Foundation (Week 1)                             │
│  ├── 1. Add new fields to student data model               │
│  ├── 2. Create achievements collection & seed data         │
│  ├── 3. Create quests collection & seed data                │
│  ├── 4. Add Firebase service functions                      │
│  └── 5. Update Firestore rules                              │
│                                                             │
│  PHASE 2B - Core Features (Week 2)                          │
│  ├── 1. Daily login streak logic & UI                      │
│  ├── 2. Daily login calendar view                          │
│  ├── 3. Quest board UI & progress tracking                   │
│  ├── 4. Achievement display UI                              │
│  └── 5. Integration with login flow                         │
│                                                             │
│  PHASE 2C - Gamification (Week 3)                            │
│  ├── 1. Achievement notification system                    │
│  ├── 2. Quest completion triggers                           │
│  ├── 3. Quest claim UI & rewards                             │
│  ├── 4. Profile page achievements section                   │
│  └── 5. Streak badges in navbar                             │
│                                                             │
│  PHASE 2D - Polish (Week 4)                                  │
│  ├── 1. Achievement badge icons                             │
│  ├── 2. Progress animations                                  │
│  ├── 3. Teacher dashboard for quests/achievements           │
│  └── 4. Testing & bug fixes                                  │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

### 10.3 Backward Compatibility

- All existing student data is preserved
- New fields are optional (default values applied)
- Banner system continues to work unchanged
- No breaking changes to existing APIs

---

## Summary

Phase 2 adds three major engagement systems:

1. **Achievement System** — 20+ achievements across 5 categories with 4 tiers, tracking collection, pulls, login streaks, points, and social interactions

2. **Quest System** — Daily, weekly, and one-time quests with auto-completion, manual claiming, and varied rewards (points, stardust, tickets)

3. **Daily Login Bonus** — 7-day cycle with increasing rewards, streak tracking, calendar view, and special milestone rewards (guaranteed 4★/5★ tickets)

All systems integrate with the existing Phase 1 infrastructure and maintain backward compatibility with existing student data.

---

**Document Version:** 1.0  
**Created:** 2026-02-10  
**Status:** Ready for Implementation
