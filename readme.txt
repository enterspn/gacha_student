# Classroom Legends: Multi-Theme Gacha System

## Project Overview
A gamification web app for 322 students. 
Students earn "Star Points" from teachers and use them to play Gacha.
**Core Feature:** Students can choose from 3 different banners to summon characters.

## Tech Stack
- **Frontend:** React (Vite), Tailwind CSS, Framer Motion (for animations).
- **Backend:** Firebase v9 (Firestore, Authentication).
- **Hosting:** Firebase Hosting.

## 1. The Three Themes (Banners)
The system must support these 3 distinct themes.
Each character in the database will have a `theme` field matching one of these:
1.  **`football`**: "World Class Strikers" (Sports/FIFA style UI).
2.  **`anime`**: "Anime Verse" (Fantasy/Magical style UI).
3.  **`famous`**: "Hall of Fame" (Historical figures & Celebrities - Elegant/Gold UI).

## 2. Database Schema (Firestore)
- **Collection: `students`**
  - `studentId` (string): e.g., "2026001".
  - `name`: Student Name.
  - `points`: Integer (Currency shared across all themes).
  - `inventory`: Array of objects `{ charId, obtainedAt, theme }`.
  - `pityCounter`: Integer (Tracks pulls without a 5-star).
- **Collection: `characters`**
  - `id`: Unique ID.
  - `name`: Name (e.g., "Messi", "Naruto", "Einstein").
  - `rarity`: 3, 4, or 5 (Star rating).
  - `theme`: 'football' | 'anime' | 'famous'.
  - `imageUrl`: URL/Path to image.

## 3. User Interface
- **Login:** Simple ID/Password.
- **Banner Selection (Home):**
  - Show 3 large cards representing the 3 themes.
  - Clicking one enters that specific Gacha Shop.
- **Summoning Screen:**
  - Background changes based on theme (Stadium for Football, Magic World for Anime, Museum/Stage for Famous).
  - Buttons: "Summon x1" (160 pts) / "Summon x10" (1600 pts).
  - **Animation:**
    - Football: A ball flying into a goal -> reveals card.
    - Anime: A falling star -> reveals card.
    - Famous: A curtain opening or spotlight -> reveals card.
- **Teacher Scanner (Admin):**
  - QR Scanner using `html5-qrcode`.
  - Scan student ID -> Add Points -> Save to Firestore.

## Implementation Steps for Cursor AI
1.  **Setup:** Initialize React + Tailwind.
2.  **Firebase:** Connect to Firestore (ask user for config).
3.  **Data Logic:** Create a seed script to populate dummy data for Football, Anime, and Famous characters.
4.  **State Management:** Create a Context to handle User Points and Inventory.
5.  **Gacha Engine:** Implement the RNG logic with Pity System (Guaranteed 5-star at 90 pulls).
6.  **UI Construction:** Build the 3-Theme Switcher and the specific Gacha pages.
7.  **Scanner:** Build the mobile-friendly scanner for teachers.

---
**Instruction:** Read this file carefully. Start by setting up the React project structure.