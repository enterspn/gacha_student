# Project Documentation — Classroom Legends Gacha

เอกสารสรุปโครงสร้างและสถาปัตยกรรมโปรเจกต์สำหรับ AI-assisted development และ onboarding. อ้างอิงจาก codebase และ `docs/phase*.md`.

---

## 1. Overview

- **ชื่อโปรเจกต์:** Classroom Legends (classroom-legends-gacha)
- **ประเภท:** Web SPA — ระบบกาชาและคะแนนในห้องเรียน (นักเรียนล็อกอิน ดึงการ์ด ทำเควสต์ แลกของ; ครูจัดการแบนเนอร์ ตัวละคร แต้ม พฤติกรรม)
- **สแต็ก:** React 18, Vite 5, Tailwind CSS, Firebase (Auth + Firestore + Storage), Framer Motion, Lucide React

---

## 2. โครงสร้างโฟลเดอร์หลัก

```
src/
├── main.jsx              # Entry: BrowserRouter, AuthProvider, App
├── App.jsx               # Routes, ProtectedRoute, lazy pages
├── contexts/
│   └── AuthContext.jsx   # Firebase Auth state (user, loading)
├── firebase/
│   ├── config.js         # init app, db, auth, storage (env-based)
│   └── services.js       # All Firestore/Auth/Storage APIs
├── pages/                # One page per route (see App.jsx)
├── components/           # layout, teacher, gacha, shop, achievement, trading, album, leaderboard, scanner, login, profile
├── hooks/
│   └── useGacha.js
├── utils/
│   └── gachaEngine.js
└── constants/
    └── titles.js
```

- **Public routes:** `/login`, `/register`, `/scanner`
- **Protected (student):** `/`, `/banners`, `/gacha/:bannerId`, `/inventory`, `/quests`, `/leaderboard`, `/album`, `/profile`, `/stats`, `/trading`, `/shop`, `/games`, `/use-card`
- **Teacher:** `/teacher/dashboard` (role เช็คในหน้า TeacherDashboard ผ่าน `getTeachers()`)

---

## 3. Data & Backend

- **Auth:** Firebase Authentication; นักเรียนล็อกอินด้วย studentId (หรือ email) + รหัส; ครูอยู่ใน collection `teachers` และเข้า dashboard ได้
- **Firestore collections:** ดูรายการและ schema ใน `docs/phase1-banner-system-design.md` … `docs/phase4-classroom-management-design.md` และ `docs/project-context.md`
- **บริการหลักใน `services.js`:** students, characters, banners, achievements, quests, point_templates, behavior_categories, behavior_logs, point_transactions, trades, shop_items, announcements, teachers, card_redemptions, requests, album_sets, leaderboard_caches, recent_activity

---

## 4. Patterns ที่ใช้ในโปรเจกต์

- **Lazy loading:** หน้าเกือบทุกหน้าโหลดด้วย `lazy()` ใน App.jsx; Login/Register โหลดตรง
- **Thai UI:** ข้อความที่ผู้ใช้เห็นเป็นภาษาไทย; โค้ดและตัวแปรเป็นภาษาอังกฤษ
- **Firestore queries:** บาง query หลีกเลี่ยง composite index โดยใช้เฉพาะ `orderBy` หรือ `where` แล้ว filter/sort ใน memory (ดู project-context.md)
- **Layout:** ใช้ CyberpunkLayout / Navbar สำหรับหน้าหลัก; ธีม Solo Leveling / cyberpunk

---

## 5. เอกสารออกแบบ (Design Docs)

| ไฟล์ | เนื้อหาหลัก |
|------|-------------|
| `docs/phase1-banner-system-design.md` | แบนเนอร์ Firestore, pity ต่อแบนเนอร์, rate-up, limited/standard |
| `docs/phase2-achievement-quest-design.md` | Achievements, Quests, ปลดล็อกและ claim |
| `docs/phase3-leaderboard-album-design.md` | Leaderboard cache, Album sets, set bonuses |
| `docs/phase4-classroom-management-design.md` | Point templates, behavior, analytics, ครู, QR/Barcode |
| `docs/project-context.md` | กฎสำหรับ AI agents และรายการ collections |
| `docs/banner-image-spec.md` | ข้อกำหนดรูปแบนเนอร์ |

---

## 6. การ deploy / การรัน

- **Dev:** `npm run dev` (Vite)
- **Build:** `npm run build`
- **Firebase:** ตั้งค่าใน `.env` ตาม `.env.example`; deploy rules ด้วย `firebase deploy --only firestore:rules`
- **BMAD/GDS:** Output อยู่ใน `_bmad-output/`; planning ใน `_bmad-output/planning-artifacts/`, sprint status และ story files ใน `_bmad-output/implementation-artifacts/`
