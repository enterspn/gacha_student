# Phase 4 Technical Design: Classroom Management Enhancements

**Project:** Classroom Legends - Gacha System  
**Phase:** 4  
**Technology Stack:** React 18 + Vite + Tailwind CSS + Firebase Firestore  
**Last Updated:** 2026-02-10

---

## Table of Contents

1. [Executive Summary](#executive-summary)
2. [Firestore Data Model](#firestore-data-model)
3. [Bulk Points System Design](#bulk-points-system-design)
4. [QR Code System Enhancement](#qr-code-system-enhancement)
5. [Behavior Tracking System](#behavior-tracking-system)
6. [Analytics & Reports](#analytics--reports)
7. [Enhanced Student Management](#enhanced-student-management)
8. [Gamification for Teachers](#gamification-for-teachers)
9. [UI Components & Pages](#ui-components--pages)
10. [Firebase Services](#firebase-services)
11. [Integration Plan](#integration-plan)
12. [Mermaid Diagrams](#mermaid-diagrams)
13. [ASCII Wireframes](#ascii-wireframes)

---

## Executive Summary

Phase 4 introduces comprehensive classroom management features to enhance teacher workflows and student engagement:

1. **Enhanced Bulk Points System** - Batch point management with templates
2. **QR Code System Enhancement** - Student QR cards, batch scanning, location codes
3. **Behavior Tracking System** - Comprehensive behavior logging and alerts
4. **Classroom Analytics & Reports** - Dashboards, reports, and data export
5. **Enhanced Student Management** - Groups, bulk import, detailed profiles
6. **Gamification for Teachers** - Teacher achievements and leaderboards

---

## 1. Firestore Data Model

### 1.1 New Collection: `point_templates`

Pre-defined templates for quick point assignment:

```javascript
// point_templates/{templateId}
{
  id: string,
  name: string,                    // "Homework", "Quiz", "Good Behavior"
  pointValue: number,              // Can be negative for deductions
  category: 'positive' | 'negative' | 'custom',
  description: string,
  icon: string,                    // Emoji or icon identifier
  color: string,                   // UI color theme
  isActive: boolean,
  teacherId: string,               // Personal template (null for global)
  classroom: string,               // Classroom scope (null for all)
  usageCount: number,              // Popularity metric
  sortOrder: number,
  createdAt: Date,
  updatedAt: Date
}
```

**Default Templates:**
```javascript
const DEFAULT_TEMPLATES = [
  { name: 'Homework', pointValue: 50, category: 'positive', icon: '📝' },
  { name: 'Quiz', pointValue: 100, category: 'positive', icon: '📋' },
  { name: 'Good Behavior', pointValue: 20, category: 'positive', icon: '🌟' },
  { name: 'Class Participation', pointValue: 30, category: 'positive', icon: '🙋' },
  { name: 'Helping Others', pointValue: 25, category: 'positive', icon: '🤝' },
  { name: 'Disruption', pointValue: -10, category: 'negative', icon: '⚠️' },
  { name: 'Tardiness', pointValue: -5, category: 'negative', icon: '⏰' },
  { name: 'Incomplete Work', pointValue: -15, category: 'negative', icon: '📋' }
]
```

### 1.2 New Collection: `behavior_categories`

Defines behavior types for tracking:

```javascript
// behavior_categories/{categoryId}
{
  id: string,
  name: string,
  type: 'positive' | 'negative',
  icon: string,
  color: string,
  defaultPoints: number,
  description: string,
  isActive: boolean,
  alertThreshold: number,          // Negative behavior streak alert
  teacherId: string,               // null for global defaults
  classroom: string,
  createdAt: Date,
  updatedAt: Date
}
```

### 1.3 New Collection: `behavior_logs`

Comprehensive behavior tracking logs:

```javascript
// behavior_logs/{logId}
{
  id: string,
  studentId: string,               // Firestore document ID
  studentDocId: string,            // Reference to student document
  categoryId: string,               // behavior_categories reference
  categoryName: string,             // Denormalized for queries
  type: 'positive' | 'negative',
  points: number,
  reason: string,                  // Optional notes
  teacherId: string,
  teacherName: string,             // Denormalized
  classroom: string,
  location: string,                // Optional location QR code
  timestamp: Date,
  academicPeriod: string,          // "2026-01" for monthly reports
  relatedTemplateId: string,        // Optional link to point_template
  metadata: {
    source: 'qr_scan' | 'manual' | 'bulk' | 'behavior_category',
    scanSessionId: string,          // For batch operations
    previousBehaviorCount: number, // For streak detection
    previousNegativeCount: number
  }
}
```

### 1.4 New Collection: `point_transactions`

Detailed point transaction history:

```javascript
// point_transactions/{transactionId}
{
  id: string,
  studentId: string,
  studentDocId: string,
  amount: number,                   // Positive or negative
  balance: number,                 // Balance after transaction
  reason: string,
  type: 'award' | 'deduction' | 'gacha' | 'quest' | 'achievement' | 'adjustment',
  source: 'teacher' | 'system' | 'self',
  teacherId: string,
  templateId: string,              // If from template
  behaviorLogId: string,           // If from behavior tracking
  location: string,
  timestamp: Date,
  academicPeriod: string,
  metadata: {
    classroom: string,
    bulkTransactionId: string,     // For bulk operations
    notes: string
  }
}
```

### 1.5 New Collection: `student_groups`

Organizes students into groups/classes:

```javascript
// student_groups/{groupId}
{
  id: string,
  name: string,                    // "Class 1A", "Math Group"
  type: 'classroom' | 'club' | 'team' | 'custom',
  grade: number,                   // Grade level
  academicYear: string,            // "2026"
  teacherId: string,
  teacherName: string,
  studentIds: [string],            // Array of student Firestore IDs
  pointTemplates: [string],        // Default templates for group
  isActive: boolean,
  settings: {
    allowStudentTransfers: boolean,
    defaultPointsPerDay: number,
    maxPointsPerDay: number
  },
  createdAt: Date,
  updatedAt: Date
}
```

### 1.6 New Collection: `qr_codes`

Manages QR codes for students and locations:

```javascript
// qr_codes/{qrId}
{
  id: string,
  code: string,                    // Encoded QR content
  type: 'student' | 'location' | 'station',
  studentId: string,               // Only for student type
  studentDocId: string,
  locationName: string,            // Only for location type
  locationId: string,
  classroom: string,
  isActive: boolean,
  scanCount: number,
  lastScannedAt: Date,
  printConfig: {
    cardSize: 'small' | 'medium' | 'large',
    includeName: boolean,
    includeId: boolean,
    customBranding: string
  },
  generatedAt: Date,
  updatedAt: Date
}
```

### 1.7 New Collection: `scan_sessions`

Tracks QR scanning sessions for batch operations:

```javascript
// scan_sessions/{sessionId}
{
  id: string,
  teacherId: string,
  teacherName: string,
  classroom: string,
  type: 'points' | 'attendance' | 'checkin',
  location: string,
  status: 'in_progress' | 'completed' | 'cancelled',
  scans: [
    {
      studentDocId: string,
      studentId: string,
      studentName: string,
      scannedAt: Date,
      actionTaken: string,
      pointsAwarded: number,
      templateId: string
    }
  ],
  summary: {
    totalScans: number,
    uniqueStudents: number,
    totalPointsAwarded: number,
    positiveCount: number,
    negativeCount: number
  },
  startedAt: Date,
  completedAt: Date
}
```

### 1.8 New Collection: `behavior_alerts`

Stores automated alerts for student behavior:

```javascript
// behavior_alerts/{alertId}
{
  id: string,
  studentId: string,
  studentDocId: string,
  alertType: 'low_points' | 'negative_streak' | 'behavior_threshold' | 'weekly_summary',
  severity: 'info' | 'warning' | 'critical',
  title: string,
  message: string,
  threshold: {
    type: string,                  // "points_below", "negative_streak_days"
    value: number
  },
  currentValue: number,
  isRead: boolean,
  isDismissed: boolean,
  actions: [
    {
      type: 'view_student' | 'award_points' | 'deduct_points' | 'contact_parent',
      label: string,
      data: object
    }
  ],
  createdAt: Date,
  expiresAt: Date
}
```

### 1.9 New Collection: `teacher_analytics`

Teacher performance analytics:

```javascript
// teacher_analytics/{teacherId}
{
  id: string,
  teacherId: string,
  teacherName: string,
  period: string,                  // "2026-02" for monthly
  metrics: {
    totalPointsAwarded: number,
    totalDeductions: number,
    uniqueStudentsAwarded: number,
    scanSessionsCount: number,
    bulkOperationsCount: number,
    behaviorLogsCount: number,
    averagePointsPerStudent: number,
    topCategories: [
      { categoryId: string, count: number }
    ]
  },
  achievements: [
    {
      achievementId: string,
      earnedAt: Date
    }
  ],
  rankings: {
    schoolRank: number,
    gradeRank: number
  },
  updatedAt: Date
}
```

### 1.10 Updated Student Collection Schema

```javascript
// students/{studentId} - Additions to existing schema
{
  // ... existing fields ...
  
  // NEW: Behavior tracking
  behavior: {
    totalPositiveBehaviors: number,
    totalNegativeBehaviors: number,
    currentStreak: number,         // Positive behavior streak
    negativeStreak: number,        // Negative behavior streak
    lastNegativeBehaviorAt: Date,
    behaviorScore: number,         // Calculated score (0-100)
    alerts: [string],              // behavior_alerts document IDs
    preferredCategories: [string], // Most frequent positive behaviors
    problemCategories: [string]    // Most frequent negative behaviors
  },
  
  // NEW: Groups and classroom
  groups: [string],                // student_groups document IDs
  primaryGroupId: string,
  
  // NEW: Parent/guardian contact
  emergencyContact: {
    name: string,
    phone: string,
    relationship: string,
    email: string
  },
  
  // NEW: Account status
  status: 'active' | 'frozen' | 'transferred' | 'graduated',
  frozenAt: Date,
  frozenReason: string,
  
  // NEW: QR code reference
  qrCodeId: string,
  
  // NEW: Attendance (if using location QR)
  attendance: {
    totalDays: number,
    presentDays: number,
    absentDays: number,
    lateDays: number,
    perfectAttendance: boolean
  },
  
  updatedAt: Date
}
```

### 1.11 New Collection: `reports`

Pre-generated reports for export:

```javascript
// reports/{reportId}
{
  id: string,
  type: 'student' | 'class' | 'school' | 'custom',
  format: 'pdf' | 'csv' | 'excel',
  period: {
    start: Date,
    end: Date,
    academicPeriod: string
  },
  scope: {
    type: 'student' | 'classroom' | 'grade' | 'school',
    id: string
  },
  data: object,                   // Report content
  generatedBy: string,             // teacherId or 'system'
  generatedAt: Date,
  expiresAt: Date,
  downloadUrl: string,            // For PDF/Excel exports
  status: 'generating' | 'ready' | 'failed'
}
```

### 1.12 New Collection: `automated_alerts_config`

Teacher configuration for automated alerts:

```javascript
// automated_alerts_config/{configId}
{
  id: string,
  teacherId: string,
  classroom: string,
  alertsEnabled: boolean,
  alertSettings: {
    lowPointsThreshold: {
      enabled: boolean,
      threshold: number,           // e.g., points below 100
      notifyTeacher: boolean,
      notifyParent: boolean
    },
    negativeBehaviorStreak: {
      enabled: boolean,
      threshold: number,           // e.g., 3 negative behaviors
      notifyTeacher: boolean,
      notifyParent: boolean
    },
    weeklySummary: {
      enabled: boolean,
      dayOfWeek: number,          // 0-6 (Sunday-Saturday)
      notifyTeacher: boolean,
      notifyParent: boolean
    },
    positiveBehaviorMilestone: {
      enabled: boolean,
      threshold: number,           // e.g., 10 positive behaviors
      notifyTeacher: boolean,
      notifyParent: boolean
    }
  },
  parentNotificationSettings: {
    enabled: boolean,
    methods: ['email' | 'sms' | 'app'],
    frequency: 'realtime' | 'daily' | 'weekly'
  },
  createdAt: Date,
  updatedAt: Date
}
```

---

## 2. Bulk Points System Design

### 2.1 Data Flow

```mermaid
graph TD
    A[Teacher] --> B[Select Students]
    B --> C[Choose Template or Custom]
    C --> D[Preview Changes]
    D --> E{Confirm?}
    E -->|No| F[Adjust]
    E -->|Yes| G[Process Transaction]
    
    G --> H[Firestore Transaction]
    H --> I[Update Each Student]
    I --> J[Create Point Transaction Records]
    J --> K[Update Behavior Logs if applicable]
    K --> L[Refresh Cache]
    L --> M[Notify Students]
    M --> N[Show Success Summary]
```

### 2.2 Bulk Points Transaction Flow

```mermaid
sequenceDiagram
    participant T as Teacher
    participant UI as BulkPointsModal
    participant SVC as FirebaseService
    participant DB as Firestore
    participant CACHE as LeaderboardCache
    
    T->>UI: Select students, choose template
    UI->>UI: Preview point changes
    T->>UI: Click "Award Points"
    
    UI->>SVC: bulkAwardPoints(students, template, reason)
    
    SVC->>DB: runTransaction
    DB->>DB: Lock all student documents
    DB->>DB: Read current points
    DB->>DB: Calculate new points
    DB->>DB: Update each student
    DB->>DB: Create point_transaction for each
    DB->>DB: Create behavior_log if category selected
    DB->>DB: Unlock documents
    
    DB-->>CACHE: Trigger cache update
    CACHE-->>UI: Cache updated
    
    SVC-->>UI: Return results
    UI->>UI: Show success summary
    UI-->>T: Display confirmation
```

### 2.3 Bulk Points Data Structure

```javascript
// Bulk Points Operation
{
  students: [
    { docId: 'student1', currentPoints: 150, newPoints: 200 },
    { docId: 'student2', currentPoints: 80, newPoints: 130 },
    // ...
  ],
  template: {
    id: 'template1',
    name: 'Homework',
    pointValue: 50,
    categoryId: 'cat1'
  },
  options: {
    deduct: false,
    reason: 'Completed homework assignment',
    notifyStudents: true,
    sendParentNotification: false
  },
  metadata: {
    teacherId: 'T001',
    classroom: 'Class 1A',
    bulkTransactionId: 'bulk_123',
    timestamp: Date
  }
}
```

### 2.4 Point Templates Management

```mermaid
graph LR
    A[Template Manager] --> B[Create Template]
    A --> C[Edit Template]
    A --> D[Delete Template]
    A --> E[Duplicate Template]
    A --> F[Reorder Templates]
    
    B --> G[Set Name & Points]
    C --> G
    G --> H[Choose Category & Icon]
    H --> I[Set Scope: Global/Teacher/Class]
    I --> J[Save to Firestore]
```

### 2.5 Point Deduction Workflow

```mermaid
graph TD
    A[Teacher selects deduction] --> B[Show warning modal]
    B --> C{Confirm deduction?}
    C -->|No| D[Cancel]
    C -->|Yes| E[Require reason]
    E --> F[Enter reason for deduction]
    F --> G[Process deduction]
    G --> H[Log in behavior_categories]
    H --> I[Update student points]
    I --> J[Create audit trail]
```

---

## 3. QR Code System Enhancement

### 3.1 QR Code Types

```mermaid
graph TD
    A[QR Code System] --> B[Student QR]
    A --> C[Location QR]
    A --> D[Station QR]
    
    B --> B1[Unique Student ID]
    B --> B2[Encrypted Payload]
    B --> B3[Printable Cards]
    B --> B4[Batch Generation]
    
    C --> C1[Classroom Location]
    C --> C2[Check-in Points]
    C --> C3[Attendance Tracking]
    
    D --> D1[Station Activity]
    D --> D2[Time-based Rewards]
    D --> D3[Rotation Tracking]
```

### 3.2 Student QR Generation Flow

```mermaid
graph TD
    A[Teacher] --> B[Select Students]
    B --> C[Choose Card Design]
    C --> D[Generate QR Codes]
    
    D --> E{Export Format?}
    E -->|Print| F[Print Individual Cards]
    E -->|PDF| G[Generate PDF Sheet]
    E -->|PNG| H[Export Image Files]
    
    F --> I[Cut and Distribute]
    G --> J[Print All at Once]
    H --> K[Digital Distribution]
```

### 3.3 QR Code Data Structure

```javascript
// QR Code Payload (encoded in QR)
{
  version: 1,
  type: 'student',
  studentId: 'S001',
  classroom: 'Class 1A',
  checksum: 'abc123def',          // For validation
  expiresAt: null                 // Optional expiry
}

// Location QR Payload
{
  version: 1,
  type: 'location',
  locationId: 'LOC_001',
  locationName: 'Classroom 101',
  points: 10,                     // Points for scanning
  classroom: 'Class 1A'
}
```

### 3.4 Batch Scanning Workflow

```mermaid
sequenceDiagram
    participant S as Student
    participant QR as QR Scanner
    participant T as Teacher
    participant DB as Firestore
    
    S->>QR: Scan student QR
    QR->>DB: Validate QR code
    DB-->>QR: Student info + last scan
    QR->>QR: Display student card
    
    T->>QR: Quick add points (template)
    QR->>DB: Award points
    DB-->>QR: Success confirmation
    
    S->>QR: Scan next student
    QR->>QR: Add to batch queue
    
    T->>QR: End batch session
    QR->>DB: Commit all pending transactions
    DB-->>QR: Batch summary
    QR-->>T: Display summary
```

### 3.5 QR Scanner Enhancement Features

| Feature | Description |
|---------|-------------|
| **Auto-detect Template** | Detect student classroom and suggest appropriate templates |
| **Batch Queue** | Queue multiple scans before confirming |
| **Duplicate Prevention** | Warn if same student scanned twice in session |
| **Quick Template Buttons** | One-tap apply common templates |
| **Manual Search Fallback** | Search student by name/ID if scan fails |
| **Offline Mode** | Queue scans when offline, sync when connected |

---

## 4. Behavior Tracking System

### 4.1 Behavior Categories Architecture

```mermaid
graph TD
    A[Behavior Categories] --> B[Positive Behaviors]
    A --> C[Negative Behaviors]
    
    B --> B1[Participation]
    B --> B2[Helpfulness]
    B --> B3[Leadership]
    B --> B4[Creativity]
    B --> B5[Following Rules]
    
    C --> C1[Disruption]
    C --> C2[Tardiness]
    C --> C3[Incomplete Work]
    C --> C4[Disrespect]
    C --> C5[Missing Materials]
```

### 4.2 Behavior Log Data Flow

```mermaid
graph TD
    A[Teacher selects behavior] --> B[Enter points and reason]
    B --> C[Assign to student]
    C --> D{Firestore Transaction}
    
    D --> E[Update student.points]
    D --> F[Create behavior_log]
    D --> G[Update student.behavior stats]
    D --> H[Check alert thresholds]
    
    H --> I{Trigger alert?}
    I -->|Yes| J[Create behavior_alert]
    I -->|No| K[Continue]
    
    J --> L[Notify teacher/parent]
    K --> M[Update leaderboard cache]
    M --> N[Refresh dashboard]
```

### 4.3 Behavior Scoring Algorithm

```javascript
// Calculate behavior score (0-100)
function calculateBehaviorScore(student) {
  const { totalPositiveBehaviors, totalNegativeBehaviors } = student.behavior
  
  // Base score from behavior count
  const positiveScore = Math.min(100, totalPositiveBehaviors * 5)
  const negativeImpact = Math.min(50, totalNegativeBehaviors * 3)
  
  // Streak bonus/penalty
  let streakBonus = 0
  if (student.behavior.currentStreak >= 5) streakBonus = 5
  if (student.behavior.currentStreak >= 10) streakBonus = 10
  
  let streakPenalty = 0
  if (student.behavior.negativeStreak >= 3) streakPenalty = -5
  
  // Recent behavior weight (last 30 days)
  const recentWeight = 1.5
  
  const baseScore = 50 + positiveScore - negativeImpact
  const finalScore = Math.max(0, Math.min(100, 
    (baseScore * recentWeight) + streakBonus + streakPenalty
  ))
  
  return Math.round(finalScore)
}
```

### 4.4 Alert System

```mermaid
graph TD
    A[Behavior Data] --> B[Check Thresholds]
    
    B --> C[Low Points Alert]
    B --> D[Negative Streak Alert]
    B --> E[Weekly Summary Alert]
    B --> F[Milestone Alert]
    
    C --> G{Triggered?}
    D --> G
    E --> G
    F --> G
    
    G -->|Yes| H[Create Alert Record]
    G -->|No| I[No Action]
    
    H --> J[Notify Stakeholders]
    J --> K[Teacher Notification]
    J --> L[Parent Notification]
    
    K --> M[Dashboard Badge]
    L --> N[Email/SMS/App]
```

### 4.5 Pattern Analysis

```javascript
// Detect behavior patterns
function analyzeBehaviorPatterns(behaviorLogs) {
  const patterns = {
    tardiness: {
      count: 0,
      daysOfWeek: [],
      timeRange: null,
      trend: 'stable' | 'increasing' | 'decreasing'
    },
    incompleteWork: {
      count: 0,
      subjects: [],
      trend: 'stable' | 'increasing' | 'decreasing'
    },
    positiveBehaviors: {
      mostCommon: [],
      preferredCategory: null,
      trend: 'stable' | 'increasing' | 'decreasing'
    }
  }
  
  // Analyze logs
  for (const log of behaviorLogs) {
    if (log.category.type === 'negative') {
      if (log.category.name === 'Tardiness') {
        patterns.tardiness.count++
        patterns.tardiness.daysOfWeek.push(new Date(log.timestamp).getDay())
      }
      // ... other categories
    }
  }
  
  return patterns
}
```

---

## 5. Analytics & Reports

### 5.1 Analytics Dashboard Architecture

```mermaid
graph TD
    A[Class Analytics Dashboard] --> B[Overview Stats]
    A --> C[Activity Trends]
    A --> D[Behavior Distribution]
    A --> E[Student Rankings]
    
    B --> B1[Total Points]
    B --> B2[Average Points]
    B --> B3[Top Performers]
    B --> B4[Most Improved]
    
    C --> C1[Daily Chart]
    C --> C2[Weekly Chart]
    C --> C3[Monthly Chart]
    
    D --> D1[Pie Chart]
    D --> D2[Category Breakdown]
    D --> D3[Positive vs Negative]
    
    E --> E1[Points Leaderboard]
    E --> E2[Behavior Leaderboard]
    E --> E3[Improvement Rankings]
```

### 5.2 Report Types

```mermaid
graph LR
    A[Report Types] --> B[Student Report]
    A --> C[Class Report]
    A --> D[School Report]
    A --> E[Custom Report]
    
    B --> B1[Points History]
    B --> B2[Behavior Summary]
    B --> B3[Achievements]
    B --> B4[Recommendations]
    
    C --> C1[Class Rankings]
    C --> C2[Behavior Incidents]
    C --> C3[Most Improved]
    C --> C4[Attendance]
    
    D --> D1[School Overview]
    D --> D2[Teacher Comparison]
    D --> D3[Grade Analysis]
```

### 5.3 Report Data Structure

```javascript
// Student Report
{
  reportId: 'rpt_001',
  generatedAt: Date,
  period: { start: Date, end: Date },
  
  student: {
    id: 'student1',
    name: 'John Doe',
    classroom: 'Class 1A'
  },
  
  summary: {
    totalPointsEarned: 500,
    totalPointsDeducted: 50,
    currentBalance: 450,
    averagePointsPerDay: 25,
    behaviorScore: 85
  },
  
  pointsHistory: {
    daily: [
      { date: '2026-02-01', earned: 50, deducted: 0, balance: 450 },
      { date: '2026-02-02', earned: 30, deducted: 10, balance: 470 }
    ],
    byCategory: [
      { category: 'Homework', points: 200, count: 4 },
      { category: 'Participation', points: 150, count: 5 }
    ]
  },
  
  behaviorSummary: {
    positiveBehaviors: 15,
    negativeBehaviors: 3,
    topCategories: ['Participation', 'Helping Others'],
    problemAreas: ['Tardiness'],
    streakInfo: { current: 7, longest: 10 }
  },
  
  achievements: {
    earned: ['First 100 Points', 'Week Streak'],
    progress: [
      { id: 'collect_10', current: 7, target: 10 }
    ]
  },
  
  recommendations: [
    'Consider awarding more points for participation',
    'Address tardiness issue with specific strategies'
  ]
}

// Class Report
{
  reportId: 'rpt_class_001',
  period: { start: Date, end: Date },
  
  classInfo: {
    name: 'Class 1A',
    grade: 1,
    teacher: 'Teacher Name',
    studentCount: 25
  },
  
  overview: {
    totalPointsDistributed: 5000,
    averagePointsPerStudent: 200,
    averageBehaviorScore: 78,
    totalPositiveBehaviors: 150,
    totalNegativeBehaviors: 20
  },
  
  rankings: {
    byPoints: [
      { rank: 1, studentId: 's1', name: 'Student A', points: 500 },
      { rank: 2, studentId: 's2', name: 'Student B', points: 450 }
    ],
    byBehavior: [
      { rank: 1, studentId: 's3', name: 'Student C', score: 95 }
    ],
    mostImproved: [
      { studentId: 's4', name: 'Student D', improvement: 50 }
    ]
  },
  
  behaviorDistribution: {
    positive: { Participation: 40, Helping: 30, Leadership: 20 },
    negative: { Tardiness: 10, Disruption: 5, Incomplete: 5 }
  },
  
  attendanceCorrelation: {
    perfectAttendanceStudents: 10,
    correlationCoefficient: 0.75,
    insight: 'Strong correlation between attendance and points earned'
  }
}
```

### 5.4 Data Export Flow

```mermaid
graph TD
    A[Teacher requests export] --> B[Select report type]
    B --> C[Select date range]
    C --> D[Select format]
    
    D --> E{PDF}
    D --> F[CSV]
    D --> G[Excel]
    
    E --> H[Generate PDF]
    H --> I[Upload to Storage]
    I --> J[Generate download link]
    
    F --> K[Generate CSV data]
    K --> L[Create download]
    
    G --> M[Generate Excel workbook]
    M --> N[Create download]
    
    J --> O[Send to user]
    L --> O
    N --> O
```

---

## 6. Enhanced Student Management

### 6.1 Student Group Management

```mermaid
graph TD
    A[Student Groups] --> B[Create Group]
    A --> C[Add Students]
    A --> D[Assign Templates]
    A --> E[Manage Settings]
    
    B --> F[Name and Type]
    F --> G[Grade Level]
    G --> H[Academic Year]
    H --> I[Select Teacher]
    
    C --> J[Select from Class]
    C --> K[Import from CSV]
    C --> L[Manual Entry]
    
    D --> M[Default Templates]
    M --> N[Custom Templates]
    
    E --> O[Transfer Settings]
    O --> P[Points Limits]
    P --> Q[Save Configuration]
```

### 6.2 Bulk Student Import

```javascript
// CSV Import Format
studentId,name,classroom,phone,email,parentName,parentPhone
S001,John Doe,Class 1A,1234567890,john@email.com,Jane Doe,0987654321
S002,Jane Smith,Class 1A,1234567891,jane@email.com,John Smith,0987654322

// Import Process
async function importStudentsFromCSV(csvData, classroom, teacherId) {
  const results = {
    imported: [],
    errors: [],
    duplicates: []
  }
  
  for (const row of csvData) {
    try {
      // Validate row
      if (!row.studentId || !row.name) {
        throw new Error('Missing required fields')
      }
      
      // Check for duplicates
      const existing = await getStudent(row.studentId)
      if (existing) {
        results.duplicates.push(row)
        continue
      }
      
      // Create student
      const newStudent = await registerStudent({
        studentId: row.studentId,
        name: row.name,
        classroom: classroom,
        phone: row.phone || '',
        dob: row.dob || '',
        parentName: row.parentName || '',
        parentPhone: row.parentPhone || ''
      })
      
      results.imported.push(newStudent)
    } catch (error) {
      results.errors.push({ row, error: error.message })
    }
  }
  
  return results
}
```

### 6.3 Student Detail View

```mermaid
graph TD
    A[Student Detail View] --> B[Header]
    A --> C[Quick Stats]
    A --> D[Points Breakdown]
    A --> E[Behavior History]
    A --> F[Actions Menu]
    
    B --> B1[Avatar & Name]
    B --> B2[Student ID]
    B --> B3[Classroom]
    B --> B4[Status Badge]
    
    C --> C1[Current Points]
    C --> C2[Behavior Score]
    C --> C3[Streak]
    C --> C4[Rank]
    
    D --> D1[Points History Graph]
    D --> D2[Category Breakdown]
    D --> D3[Recent Transactions]
    
    E --> E1[Timeline View]
    E --> E2[Positive/Negative Toggle]
    E --> E3[Pattern Analysis]
    
    F --> F1[Award Points]
    F --> F2[Deduct Points]
    F --> F3[Freeze Account]
    F --> F4[Transfer Class]
    F --> F5[View as Student]
```

### 6.4 Student Transfer Process

```mermaid
graph TD
    A[Teacher initiates transfer] --> B[Select student]
    B --> C[Select target class]
    C --> D{Confirm transfer?}
    
    D -->|No| E[Cancel]
    D -->|Yes| F[Update student.classroom]
    F --> G[Update student.primaryGroupId]
    G --> H[Transfer points history]
    H --> I[Assign new group templates]
    I --> J[Notify student]
    J --> K[Notify parent]
```

---

## 7. Gamification for Teachers

### 7.1 Teacher Achievements

```javascript
// Teacher Achievement Types
const TEACHER_ACHIEVEMENTS = [
  {
    id: 'first_1000_points',
    name: 'Point Pioneer',
    description: 'Award 1,000 total points to students',
    icon: '⭐',
    tier: 'bronze',
    requirement: { type: 'total_points', value: 1000 }
  },
  {
    id: 'first_10000_points',
    name: 'Point Master',
    description: 'Award 10,000 total points to students',
    icon: '🏆',
    tier: 'silver',
    requirement: { type: 'total_points', value: 10000 }
  },
  {
    id: 'class_champion',
    name: 'Class Champion',
    description: 'Achieve highest average points in your grade',
    icon: '👑',
    tier: 'gold',
    requirement: { type: 'class_rank', value: 1 }
  },
  {
    id: 'perfect_attendance',
    name: 'Perfect Attendance',
    description: '100% student check-in rate for 30 days',
    icon: '🎯',
    tier: 'gold',
    requirement: { type: 'attendance_rate', value: 100 }
  },
  {
    id: 'behavior_master',
    name: 'Behavior Master',
    description: 'Maintain positive behavior ratio above 90%',
    icon: '🌟',
    tier: 'silver',
    requirement: { type: 'positive_ratio', value: 90 }
  },
  {
    id: 'qr_scanner',
    name: 'QR Champion',
    description: 'Complete 100 QR scan sessions',
    icon: '📱',
    tier: 'bronze',
    requirement: { type: 'scan_sessions', value: 100 }
  }
]
```

### 7.2 Teacher Leaderboard

```mermaid
graph TD
    A[Teacher Leaderboard] --> B[Points Awarded]
    A --> C[Student Success Rate]
    A --> D[Behavior Improvement]
    A --> E[Engagement Score]
    
    B --> B1[Total Points Awarded]
    B --> B2[Average per Student]
    B --> B3[Consistency Score]
    
    C --> C1[Achievement Completion]
    C --> C2[Quest Completion Rate]
    C --> C3[Collection Progress]
    
    D --> D1[Class Behavior Score]
    D --> D2[Improvement Trend]
    D --> D3[Reduction in Negative Behaviors]
    
    E --> E1[Login Rate]
    E --> E2[Active Participation]
    E --> E3[QR Usage Rate]
```

### 7.3 Teacher Rewards System

```javascript
// Teacher Reward Types
const TEACHER_REWARDS = [
  {
    id: 'class_badge_excellent',
    name: 'Excellent Class Badge',
    description: 'Award "Excellent Class" badge to all students in class',
    type: 'class_badge',
    value: { badgeId: 'excellent_class' },
    cost: 5000, // Teacher points
    requirement: { type: 'class_rank', value: 1 }
  },
  {
    id: 'bonus_points_day',
    name: 'Double Points Day',
    description: 'All students in class get 2x points for one day',
    type: 'event',
    cost: 1000,
    requirement: { type: 'teaching_days', value: 30 }
  },
  {
    id: 'class_trip_voucher',
    name: 'Virtual Trip Voucher',
    description: 'Schedule a virtual field trip for the class',
    type: 'event',
    cost: 3000,
    requirement: { type: 'student_satisfaction', value: 90 }
  }
]
```

### 7.4 Teacher Analytics Dashboard

```mermaid
graph TD
    A[Teacher Analytics] --> B[My Performance]
    A --> C[Class Performance]
    A --> D[Comparisons]
    A --> E[Achievements]
    
    B --> B1[Points Awarded]
    B --> B2[Scan Sessions]
    B --> B3[Achievement Progress]
    
    C --> C1[Class Average]
    C --> C2[Top Performers]
    C --> C3[Most Improved]
    
    D --> D1[Grade Ranking]
    D --> D2[School Ranking]
    D --> D3[Trend Over Time]
    
    E --> E1[Unlocked Badges]
    E --> E2[In Progress]
    E --> E3[Available Rewards]
```

---

## 8. UI Components & Pages

### 8.1 New Pages

| Page | Route | Description |
|------|-------|-------------|
| `BulkPointsPage` | `/teacher/bulk-points` | Bulk point management |
| `BehaviorTrackingPage` | `/teacher/behavior` | Behavior tracking dashboard |
| `QRManagementPage` | `/teacher/qr-codes` | QR code generation & management |
| `AnalyticsDashboard` | `/teacher/analytics` | Class analytics & reports |
| `StudentDetailPage` | `/teacher/student/:id` | Detailed student profile |
| `StudentGroupsPage` | `/teacher/groups` | Student group management |
| `TeacherProfilePage` | `/teacher/profile` | Teacher achievements & settings |
| `ReportsPage` | `/teacher/reports` | Generate and export reports |

### 8.2 New Components

| Component | Location | Purpose |
|-----------|----------|---------|
| `BulkPointsModal` | `/teacher/BulkPointsModal` | Bulk points assignment |
| `PointTemplateCard` | `/teacher/PointTemplateCard` | Template display |
| `TemplateManager` | `/teacher/TemplateManager` | Template CRUD |
| `BehaviorLogEntry` | `/behavior/BehaviorLogEntry` | Single behavior entry |
| `BehaviorPieChart` | `/analytics/BehaviorPieChart` | Behavior distribution |
| `PointsTrendChart` | `/analytics/PointsTrendChart` | Points over time |
| `StudentReportCard` | `/reports/StudentReportCard` | Student report preview |
| `QRCodeGenerator` | `/qr/QRCodeGenerator` | QR generation |
| `QRCardPreview` | `/qr/QRCardPreview` | Printable card preview |
| `ScanSessionManager` | `/scanner/ScanSessionManager` | Batch scanning |
| `StudentDetailHeader` | `/student/StudentDetailHeader` | Student profile header |
| `PointsBreakdown` | `/student/PointsBreakdown` | Points category chart |
| `BehaviorTimeline` | `/student/BehaviorTimeline` | Behavior history |
| `AchievementBadge` | `/teacher/AchievementBadge` | Teacher achievement |
| `TeacherLeaderboard` | `/teacher/TeacherLeaderboard` | Teacher rankings |

### 8.3 Updated Components

| Component | Changes |
|------------|---------|
| `TeacherDashboard` | Add tabs for Bulk Points, Behavior, Analytics, QR, Groups |
| `ScannerPage` | Add batch mode, template quick-apply, session management |
| `Navbar` | Add teacher navigation for new pages |
| `CyberCard` | Add variants: `modal-lg`, `dashboard`, `report` |

---

## 9. Firebase Services

### 9.1 New Service Functions

```javascript
// Point Template Services
// ======================

/**
 * Get all templates for a teacher/classroom
 */
export async function getPointTemplates(teacherId, classroom) { }

/**
 * Create a new point template
 */
export async function createPointTemplate(templateData) { }

/**
 * Update a point template
 */
export async function updatePointTemplate(templateId, updates) { }

/**
 * Delete a point template
 */
export async function deletePointTemplate(templateId) { }

/**
 * Bulk award points using template
 */
export async function bulkAwardPoints(studentIds, templateId, reason, options) { }

/**
 * Bulk award custom points
 */
export async function bulkAwardCustomPoints(studentIds, points, reason, options) { }

// Behavior Tracking Services
// ==========================

/**
 * Log a behavior entry
 */
export async function logBehavior(studentDocId, categoryId, points, reason, teacherId) { }

/**
 * Get behavior logs for a student
 */
export async function getStudentBehaviorLogs(studentDocId, options) { }

/**
 * Get behavior logs for a classroom
 */
export async function getClassroomBehaviorLogs(classroom, options) { }

/**
 * Get behavior summary for a student
 */
export async function getStudentBehaviorSummary(studentDocId) { }

/**
 * Check and create behavior alerts
 */
export async function checkBehaviorAlerts(studentDocId) { }

// QR Code Services
// ================

/**
 * Generate QR code for a student
 */
export async function generateStudentQR(studentDocId) { }

/**
 * Generate QR codes for entire class
 */
export async function generateClassQRCodes(classroom, options) { }

/**
 * Validate and process QR scan
 */
export async function processQRCodeScan(qrCode, scanData) { }

/**
 * Start a scan session
 */
export async function startScanSession(teacherId, classroom, type) { }

/**
 * Add scan to session
 */
export async function addScanToSession(sessionId, studentDocId, templateId) { }

/**
 * End scan session and commit
 */
export async function endScanSession(sessionId) { }

// Student Group Services
// ======================

/**
 * Create a student group
 */
export async function createStudentGroup(groupData) { }

/**
 * Add students to group
 */
export async function addStudentsToGroup(groupId, studentDocIds) { }

/**
 * Remove students from group
 */
export async function removeStudentsFromGroup(groupId, studentDocIds) { }

/**
 * Transfer student to another group
 */
export async function transferStudent(studentDocId, fromGroupId, toGroupId) { }

// Analytics Services
// ==================

/**
 * Get class analytics overview
 */
export async function getClassAnalytics(classroom, period) { }

/**
 * Get student analytics
 */
export async function getStudentAnalytics(studentDocId, period) { }

/**
 * Generate report
 */
export async function generateReport(type, scope, period, format) { }

/**
 * Export data to CSV
 */
export async function exportToCSV(data, filename) { }

// Behavior Alert Services
// =======================

/**
 * Get active alerts for a classroom
 */
export async function getClassroomAlerts(classroom) { }

/**
 * Dismiss an alert
 */
export async function dismissAlert(alertId) { }

/**
 * Configure alert settings
 */
export async function updateAlertSettings(teacherId, settings) { }

// Teacher Achievement Services
// =============================

/**
 * Get teacher achievements
 */
export async function getTeacherAchievements(teacherId) { }

/**
 * Check and award achievements
 */
export async function checkTeacherAchievements(teacherId) { }

/**
 * Get teacher leaderboard
 */
export async function getTeacherLeaderboard(scope, period) { }

// Bulk Import Services
// ====================

/**
 * Import students from CSV
 */
export async function importStudentsFromCSV(csvData, classroom, teacherId) { }

/**
 * Validate CSV data
 */
export async function validateStudentCSV(csvData) { }
```

### 9.2 Transaction Examples

```javascript
// Bulk Points Transaction
async function bulkAwardPointsTransaction(studentIds, points, reason, metadata) {
  const batch = writeBatch(db)
  const timestamp = new Date().toISOString()
  
  for (const studentId of studentIds) {
    const studentRef = doc(db, STUDENTS_COLLECTION, studentId)
    const transactionRef = doc(collection(db, POINT_TRANSACTIONS_COLLECTION))
    
    // Get current balance
    const studentSnap = await getDoc(studentRef)
    const currentPoints = studentSnap.data().points || 0
    const newBalance = Math.max(0, currentPoints + points)
    
    // Update student
    batch.update(studentRef, {
      points: newBalance,
      'stats.totalPointsEarned': increment(points > 0 ? points : 0),
      updatedAt: timestamp
    })
    
    // Create transaction log
    batch.set(transactionRef, {
      studentId,
      studentDocId: studentId,
      amount: points,
      balance: newBalance,
      reason,
      type: points > 0 ? 'award' : 'deduction',
      source: 'teacher',
      teacherId: metadata.teacherId,
      timestamp,
      academicPeriod: getAcademicPeriod(timestamp),
      metadata
    })
  }
  
  await batch.commit()
}

// Behavior Log Transaction
async function logBehaviorTransaction(studentDocId, category, points, reason, metadata) {
  return await runTransaction(db, async (transaction) => {
    const studentRef = doc(db, STUDENTS_COLLECTION, studentDocId)
    const logRef = doc(collection(db, BEHAVIOR_LOGS_COLLECTION))
    
    const studentSnap = await transaction.get(studentRef)
    if (!studentSnap.exists()) throw new Error('Student not found')
    
    const student = studentSnap.data()
    const currentPoints = student.points || 0
    const newBalance = Math.max(0, currentPoints + points)
    
    // Update student
    transaction.update(studentRef, {
      points: newBalance,
      [`behavior.total${category.type}Behaviors`]: increment(1),
      'behavior.behaviorScore': calculateBehaviorScore({
        ...student,
        points: newBalance
      }),
      updatedAt: new Date().toISOString()
    })
    
    // Create behavior log
    transaction.set(logRef, {
      studentId: student.studentId,
      studentDocId,
      categoryId: category.id,
      categoryName: category.name,
      type: category.type,
      points,
      reason,
      teacherId: metadata.teacherId,
      teacherName: metadata.teacherName,
      classroom: student.classroom,
      timestamp: new Date().toISOString(),
      academicPeriod: getAcademicPeriod(new Date()),
      metadata
    })
    
    return { success: true, newBalance }
  })
}
```

---

## 10. Integration Plan

### 10.1 Teacher Dashboard Enhancement

```mermaid
graph TD
    A[Teacher Dashboard] --> B[Students Tab - Existing]
    A --> C[Characters Tab - Existing]
    A --> D[Banners Tab - Existing]
    A --> E[New: Bulk Points Tab]
    A --> F[New: Behavior Tab]
    A --> G[New: Analytics Tab]
    A --> H[New: QR Codes Tab]
    A --> I[New: Groups Tab]
    
    E --> E1[Template Manager]
    E --> E2[Student Selection]
    E --> E3[Bulk Operations]
    
    F --> F1[Behavior Categories]
    F --> F2[Log Entry Form]
    F --> F3[Alerts Panel]
    
    G --> G1[Overview Dashboard]
    G --> G2[Report Generator]
    G --> G3[Export Options]
    
    H --> H1[QR Generation]
    H --> H2[Print Settings]
    H --> H3[Scan Sessions]
    
    I --> I1[Group Management]
    I --> I2[Student Import]
    I --> I3[Transfer Tool]
```

### 10.2 Scanner Page Enhancement

```mermaid
graph TD
    A[Scanner Page] --> B[Single Scan - Existing]
    A --> C[New: Batch Mode]
    A --> D[New: Template Quick-Apply]
    A --> E[New: Session Management]
    
    C --> C1[Queue Multiple Students]
    C --> C2[Review Before Commit]
    C --> C3[Commit All at Once]
    
    D --> D1[Template Buttons Row]
    D --> D2[Custom Points Input]
    D --> D3[Reason Field]
    
    E --> E1[Session Stats]
    E --> E2[Recent Scans List]
    E --> E3[Session Summary]
```

### 10.3 Data Migration

```javascript
// Migration script for Phase 4
async function migrateToPhase4() {
  // 1. Add new fields to existing students
  const students = await getAllStudents()
  
  for (const student of students) {
    const updates = {
      behavior: {
        totalPositiveBehaviors: 0,
        totalNegativeBehaviors: 0,
        currentStreak: 0,
        negativeStreak: 0,
        behaviorScore: 50
      },
      status: 'active',
      attendance: {
        totalDays: 0,
        presentDays: 0,
        absentDays: 0,
        lateDays: 0,
        perfectAttendance: true
      }
    }
    
    await updateDoc(doc(db, STUDENTS_COLLECTION, student.id), updates)
  }
  
  // 2. Create default point templates
  const defaultTemplates = [
    { name: 'Homework', pointValue: 50, category: 'positive', icon: '📝', isActive: true },
    { name: 'Quiz', pointValue: 100, category: 'positive', icon: '📋', isActive: true },
    { name: 'Good Behavior', pointValue: 20, category: 'positive', icon: '🌟', isActive: true },
    { name: 'Class Participation', pointValue: 30, category: 'positive', icon: '🙋', isActive: true },
    { name: 'Disruption', pointValue: -10, category: 'negative', icon: '⚠️', isActive: true },
    { name: 'Tardiness', pointValue: -5, category: 'negative', icon: '⏰', isActive: true }
  ]
  
  for (const template of defaultTemplates) {
    await addDoc(collection(db, POINT_TEMPLATES_COLLECTION), {
      ...template,
      createdAt: new Date().toISOString()
    })
  }
  
  // 3. Create default behavior categories
  const defaultCategories = [
    { name: 'Participation', type: 'positive', icon: '🙋', color: '#22c55e', defaultPoints: 30, isActive: true },
    { name: 'Helpfulness', type: 'positive', icon: '🤝', color: '#3b82f6', defaultPoints: 25, isActive: true },
    { name: 'Leadership', type: 'positive', icon: '👑', color: '#f59e0b', defaultPoints: 50, isActive: true },
    { name: 'Creativity', type: 'positive', icon: '🎨', color: '#8b5cf6', defaultPoints: 40, isActive: true },
    { name: 'Disruption', type: 'negative', icon: '⚠️', color: '#ef4444', defaultPoints: -10, isActive: true },
    { name: 'Tardiness', type: 'negative', icon: '⏰', color: '#f97316', defaultPoints: -5, isActive: true }
  ]
  
  for (const category of defaultCategories) {
    await addDoc(collection(db, BEHAVIOR_CATEGORIES_COLLECTION), {
      ...category,
      createdAt: new Date().toISOString()
    })
  }
}
```

### 10.4 Firestore Security Rules Updates

```javascript
// firestore.rules - Phase 4 additions
rules_version = '2';

match /databases/{database}/documents {
  // Students - teachers can read all, students read own
  match /students/{studentId} {
    allow read: if request.auth != null && 
      (request.auth.token.studentId == studentId || 
       request.auth.token.teacherId != null);
    allow write: if request.auth != null && 
      request.auth.token.teacherId != null;
  }
  
  // Point Templates - teacher-specific
  match /point_templates/{templateId} {
    allow read: if request.auth != null;
    allow write: if request.auth != null && 
      request.auth.token.teacherId != null;
  }
  
  // Behavior Logs - teacher write, student read own
  match /behavior_logs/{logId} {
    allow read: if request.auth != null && 
      (resource.data.studentId == request.auth.token.studentId || 
       request.auth.token.teacherId != null);
    allow write: if request.auth != null && 
      request.auth.token.teacherId != null;
  }
  
  // Scan Sessions - teacher only
  match /scan_sessions/{sessionId} {
    allow read, write: if request.auth != null && 
      request.auth.token.teacherId != null;
  }
  
  // Student Groups - teacher only
  match /student_groups/{groupId} {
    allow read: if request.auth != null;
    allow write: if request.auth != null && 
      request.auth.token.teacherId != null;
  }
  
  // QR Codes - teacher management
  match /qr_codes/{qrId} {
    allow read: if request.auth != null;
    allow write: if request.auth != null && 
      request.auth.token.teacherId != null;
  }
}
```

---

## 11. Mermaid Diagrams

### 11.1 Complete System Overview

```mermaid
graph TB
    subgraph "Teacher Interface"
        TD[Teacher Dashboard]
        BP[Bulk Points]
        BT[Behavior Tracking]
        QR[QR Management]
        AN[Analytics]
        GR[Groups]
    end
    
    subgraph "Student Interface"
        HP[Home Page]
        SC[Scanner]
        PR[Profile]
        LB[Leaderboard]
    end
    
    subgraph "Firebase Services"
        DB[(Firestore)]
        AUTH[Authentication]
        ST[(Storage)]
    end
    
    TD --> DB
    BP --> DB
    BT --> DB
    QR --> DB
    AN --> DB
    GR --> DB
    
    SC --> AUTH
    HP --> AUTH
    
    DB --> ST
    QR --> ST
    
    SC --> DB
```

### 11.2 Points Awarding Flow

```mermaid
flowchart TD
    A[Teacher Awards Points] --> B{Method?}
    B -->|Single Student| C[Manual Entry]
    B -->|Multiple Students| D[Select Students]
    B -->|QR Scan| E[Scan QR Code]
    
    C --> F[Select Template]
    D --> F
    E --> F
    
    F --> G{Type?}
    G -->|Template| H[Apply Template]
    G -->|Custom| I[Enter Amount]
    
    H --> J[Preview Changes]
    I --> J
    
    J --> K[Confirm]
    K --> L[Process Transaction]
    
    L --> M[Firestore Transaction]
    M --> N[Update Student Points]
    N --> O[Create Transaction Log]
    O --> P[Update Behavior Log if applicable]
    P --> Q[Check Alerts]
    Q --> R[Refresh UI]
```

### 11.3 Behavior Alert System

```mermaid
flowchart TD
    A[Behavior Event] --> B[Log Entry Created]
    B --> C[Update Student Stats]
    C --> D[Check Thresholds]
    
    D --> E{Low Points?}
    E -->|Yes| F[Create Low Points Alert]
    E -->|No| G{Negative Streak?}
    
    F --> H[Notify Teacher]
    G -->|Yes| I[Create Streak Alert]
    G -->|No| J{Weekly Summary?}
    
    I --> H
    J -->|Yes| K[Create Weekly Summary]
    K --> H
    J -->|No| L[No Alert]
    
    H --> M[Dashboard Badge]
    H --> N[Email Notification]
    H --> O[Parent Notification]
```

---

## 12. ASCII Wireframes

### 12.1 Bulk Points Modal

```
┌─────────────────────────────────────────────────────────────────┐
│  BULK POINTS ASSIGNMENT                          [×] Close     │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  📋 Select Students                          [Select All]       │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │ ☑ Student A ......... 150 pts ............................. ││
│  │ ☑ Student B ......... 200 pts ............................. ││
│  │ ☑ Student C ......... 180 pts ............................. ││
│  │ ☐ Student D ......... 90 pts ..............................  ││
│  │ ☐ Student E ......... 220 pts ............................. ││
│  │ ...                                                      ... ││
│  └─────────────────────────────────────────────────────────────┘│
│  Selected: 3 students                          [+ Add Filter]  │
│                                                                 │
│  ──────────────────────────────────────────────────────────────│
│                                                                 │
│  💰 Point Template                           [+ Create New]     │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │  📝 Homework ............ +50 pts  [Quick Apply]             ││
│  │  📋 Quiz ................ +100 pts [Quick Apply]            ││
│  │  🌟 Good Behavior ....... +20 pts [Quick Apply]            ││
│  │  🙋 Participation ....... +30 pts [Quick Apply]            ││
│  │  ⚠️ Disruption .......... -10 pts [Quick Apply]            ││
│  └─────────────────────────────────────────────────────────────┘│
│                                                                 │
│  ──────────────────────────────────────────────────────────────│
│                                                                 │
│  💵 Custom Points                          Or select template   │
│  ┌─────────────────┐                                              │
│  │     [+/-] 50    │     Reason: ............................   │
│  └─────────────────┘                                              │
│                                                                 │
│  ──────────────────────────────────────────────────────────────│
│                                                                 │
│  📊 Preview Changes                                             │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │  Student A: 150 → 200 (+50) ...............................  ││
│  │  Student B: 200 → 250 (+50) ...............................  ││
│  │  Student C: 180 → 230 (+50) ...............................  ││
│  │  ──────────────────────────────────────────────────────────  ││
│  │  Total Points: +150    Students: 3                         ││
│  └─────────────────────────────────────────────────────────────┘│
│                                                                 │
│  ☐ Notify students    ☐ Send parent notification                │
│                                                                 │
│  [ Cancel ]    [ 💰 Award Points (+150) ]                       │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### 12.2 Analytics Dashboard

```
┌─────────────────────────────────────────────────────────────────┐
│  CLASS ANALYTICS - Class 1A                    📅 This Month   │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌─ Overview ─┐  ┌─ Activity ─┐  ┌─ Behavior ─┐              │
│  │ 5,230      │  │  ↑ 12%      │  │  +85%       │              │
│  │ Total Pts  │  │  vs last   │  │  Positive   │              │
│  │            │  │  month      │  │             │              │
│  └────────────┘  └────────────┘  └─────────────┘              │
│                                                                 │
│  ┌─ Points Trend (Last 30 Days) ─────────────────────────────┐ │
│  │                                                           │ │
│  │        ╱╲        ╱╲        ╱╲        ╱╲                   │ │
│  │   ╱╲  ╱  ╲  ╱╲  ╱  ╲  ╱╲  ╱  ╲  ╱╲  ╱  ╲                  │ │
│  │  ╱  ╲╱    ╲╱  ╲╱    ╲╱  ╲╱    ╲╱  ╲                       │ │
│  │                                                           │ │
│  │  1   5   10  15  20  25  30                               │ │
│  └───────────────────────────────────────────────────────────┘ │
│                                                                 │
│  ┌─ Behavior Distribution ─┐  ┌─ Top Performers ─┐           │
│  │  ████████████ 85%        │  │  🥇 Student A  500 │           │
│  │  ████ 10%                │  │  🥈 Student B  450 │           │
│  │  ██ 5%                   │  │  🥉 Student C  420 │           │
│  │  Positive Negative Other │  │  4. Student D  380 │           │
│  └──────────────────────────┘  └───────────────────┘           │
│                                                                 │
│  ┌─ Most Improved ─────────────────┐  ┌─ Alerts ─┐           │
│  │  📈 Student E +120 pts this week│  │  ⚠️ 2 alerts│          │
│  │  📈 Student F +95 pts this week│  │  Low points │          │
│  │  📈 Student G +80 pts this week│  │  Streak     │          │
│  └──────────────────────────────────┘  └────────────┘          │
│                                                                 │
│  [📊 Export Report]  [📈 View Details]                        │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### 12.3 Student Detail View

```
┌─────────────────────────────────────────────────────────────────┐
│  STUDENT DETAIL - John Doe (S001)               [← Back]        │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌─ Profile ─────────────────────────────────────────────────┐ │
│  │  👤 John Doe                          Status: 🟢 Active   │ │
│  │  ID: S001    Class: 1A    Grade: 1     📧 john@email.com  │ │
│  │  ─────────────────────────────────────────────────────────  │ │
│  │  ⭐ 450 PTS    📊 85 Score    🔥 7 Day Streak    Rank #3   │ │
│  └────────────────────────────────────────────────────────────┘ │
│                                                                 │
│  ┌─ Points History ────────────────────┐  ┌─ Quick Actions ─┐ │
│  │  📈 Last 30 Days                     │  │ [💰 Award]      │ │
│  │  500┤                                 │  │ [⚠️ Deduct]    │ │
│  │  400┤    ╱╲                           │  │ [📝 Log Behavior]│ │
│  │  300┤   ╱  ╲  ╱╲                      │  │ [🔒 Freeze]     │ │
│  │  200┤  ╱    ╲╱  ╲                     │  │ [↔️ Transfer]   │ │
│  │  100┤─╱        ╲───╲                  │  │ [👁️ View as    │ │
│  │    └────────────────────             │  │      Student]   │ │
│  │     1   5   10  15  20  25  30       │  └─────────────────┘ │
│  └──────────────────────────────────────┘                       │
│                                                                 │
│  ┌─ Behavior Timeline ───────────────────────────────────────┐ │
│  │                                                            │ │
│  │  ✅ +30 pts - Class Participation                          │ │
│  │     Today at 9:15 AM                                       │ │
│  │  ─────────────────────────────────────────────────────────  │ │
│  │  ✅ +20 pts - Helping Others                                │ │
│  │     Yesterday at 2:30 PM                                    │ │
│  │  ─────────────────────────────────────────────────────────  │ │
│  │  ⚠️ -5 pts - Tardiness                                     │ │
│  │     Feb 8 at 8:15 AM                                       │ │
│  │  ─────────────────────────────────────────────────────────  │ │
│  │  ✅ +50 pts - Quiz Complete                                 │ │
│  │     Feb 7 at 11:00 AM                                      │ │
│  │                                                            │ │
│  └────────────────────────────────────────────────────────────┘ │
│                                                                 │
│  ┌─ Achievements ──────────────────┐  ┌─ Parent Contact ─┐    │
│  │  🏆 3 Achievements Earned       │  │  👤 Jane Doe      │    │
│  │  📋 Progress: 5/10 Achievements │  │  📱 098-765-4321  │    │
│  │                                 │  │  ✉️  parent@email │    │
│  └─────────────────────────────────┘  └────────────────────┘    │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### 12.4 QR Code Management Page

```
┌─────────────────────────────────────────────────────────────────┐
│  QR CODE MANAGEMENT - Class 1A                 [+ Generate All]│
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌─ Filter: [All Students v]  [Active v]  [Search...]         │
│                                                                 │
│  ┌─ QR Cards Grid ────────────────────────────────────────────┐ │
│  │                                                           │ │
│  │  ┌─────────┐  ┌─────────┐  ┌─────────┐  ┌─────────┐      │ │
│  │  │ ██████  │  │ ██████  │  │ ██████  │  │ ██████  │      │ │
│  │  │ ██████  │  │ ██████  │  │ ██████  │  │ ██████  │      │ │
│  │  │ ██████  │  │ ██████  │  │ ██████  │  │ ██████  │      │ │
│  │  ├─────────┤  ├─────────┤  ├─────────┤  ├─────────┤      │ │
│  │  │ John D. │  │ Jane S. │  │ Mike T. │  │ Sarah L.│      │ │
│  │  │ S001    │  │ S002    │  │ S003    │  │ S004    │      │ │
│  │  │ [📄]    │  │ [📄]    │  │ [📄]    │  │ [📄]    │      │ │
│  │  └─────────┘  └─────────┘  └─────────┘  └─────────┘      │ │
│  │                                                           │ │
│  │  ┌─────────┐  ┌─────────┐  ┌─────────┐  ┌─────────┐      │ │
│  │  │ ██████  │  │ ██████  │  │ + Add   │  │ + Add   │      │ │
│  │  │ ██████  │  │ ██████  │  │  New    │  │  New    │      │ │
│  │  │ ██████  │  │ ██████  │  │  Student│  │  Student│      │ │
│  │  ├─────────┤  ├─────────┤  ├─────────┤  ├─────────┤      │ │
│  │  │ Alex K. │  │ Emma R. │  │         │  │         │      │ │
│  │  │ S005    │  │ S006    │  │         │  │         │      │ │
│  │  │ [📄]    │  │ [📄]    │  │         │  │         │      │ │
│  │  └─────────┘  └─────────┘  └─────────┘  └─────────┘      │ │
│  │                                                           │ │
│  └───────────────────────────────────────────────────────────┘ │
│                                                                 │
│  ──────────────────────────────────────────────────────────────│
│                                                                 │
│  📄 Print Options                                              │
│  Card Size: [● Small ○ Medium ○ Large]                        │
│  Include: [x] Name [x] ID [x] QR Code [ ] Avatar               │
│  Layout: [● Grid (6 per page) ○ List ○ Single]                 │
│                                                                 │
│  [📥 Export as PDF]  [🖨️ Print Now]  [📁 Download Images]      │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### 12.5 Teacher Achievements Page

```
┌─────────────────────────────────────────────────────────────────┐
│  TEACHER ACHIEVEMENTS & REWARDS                                │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  🏆 Points Awarded: 5,230    🥇 Class Rank: #2 (Grade 1)        │
│                                                                 │
│  ┌─ Achievement Badges ──────────────────────────────────────┐ │
│  │                                                            │ │
│  │   🥉 BRONZE        🥈 SILVER         🥇 GOLD              │ │
│  │  ┌─────────┐      ┌─────────┐       ┌─────────┐           │ │
│  │  │ ⭐⭐⭐   │      │ 🏆🏆    │       │ 👑👑    │           │ │
│  │  │ 3/10    │      │ 1/5     │       │ 0/3     │           │ │
│  │  │ PIONEER │      │ MASTER  │       │ CHAMPION│           │ │
│  │  └─────────┘      └─────────┘       └─────────┘           │ │
│  │                                                            │ │
│  │   📱 QR CHAMPION         🌟 BEHAVIOR MASTER               │ │
│  │  ┌─────────┐             ┌─────────┐                      │ │
│  │  │ 📱📱📱  │             │ 🌟🌟🌟   │                      │ │
│  │  │ 45/100  │             │ 2/5     │                      │ │
│  │  │ Sessions│             │ Ratio   │                      │ │
│  │  └─────────┘             └─────────┘                      │ │
│  │                                                            │ │
│  └────────────────────────────────────────────────────────────┘ │
│                                                                 │
│  ┌─ Progress to Next Achievement ─────────────────────────────┐ │
│  │                                                            │ │
│  │  🏆 Point Master (10,000 pts)                             │ │
│  │  ████████████████░░░░░░  5,230 / 10,000 (52%)              │ │
│  │  Need 4,770 more points                                     │ │
│  │                                                            │ │
│  │  👑 Class Champion (#1)                                    │ │
│  │  ██████████████░░░░░░░░  Rank #2 (92%)                      │ │
│  │  Need to surpass Teacher B by 50 points                     │ │
│  │                                                            │ │
│  └────────────────────────────────────────────────────────────┘ │
│                                                                 │
│  ┌─ Available Rewards ───────────────────────────────────────┐ │
│  │                                                            │ │
│  │  🎁 Class Badge: Excellent (+50 pts each)      [2,000 Pts] │ │
│  │  🎁 Double Points Day (24 hours)               [1,000 Pts] │ │
│  │  🎁 Virtual Field Trip                        [3,000 Pts] │ │
│  │                                                            │ │
│  └────────────────────────────────────────────────────────────┘ │
│                                                                 │
│  [⚙️ Settings]  [📊 Leaderboard]  [📧 Share Progress]         │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

## Summary

This Phase 4 design document provides comprehensive specifications for:

1. **Enhanced Bulk Points System** - Template-based batch operations with transaction safety
2. **QR Code System** - Student/location QR codes with batch scanning
3. **Behavior Tracking** - Categories, logging, alerts, and pattern analysis
4. **Analytics & Reports** - Dashboard, exports, and comprehensive reporting
5. **Student Management** - Groups, imports, transfers, and detailed profiles
6. **Teacher Gamification** - Achievements, leaderboards, and rewards

The design leverages existing Firestore infrastructure while introducing new collections for scalability. All new features are designed to integrate smoothly with the existing Teacher Dashboard and Scanner Page.

**Next Steps:**
1. Create Firestore indexes for new queries
2. Implement Firebase Functions for scheduled tasks (alerts, cache refresh)
3. Build UI components following wireframe specifications
4. Add security rules for new collections
5. Test bulk operations with transaction safety
6. Validate QR code generation and scanning flows
