# Project Context for AI Agents

_กฎและรูปแบบที่ agent ต้องปฏิบัติเมื่อแก้ไขหรือเพิ่มโค้ดในโปรเจกต์ Classroom Legends (Gacha). โฟกัสรายละเอียดที่ไม่ชัดเจนที่ agent อาจพลาด._

---

## Technology Stack & Versions

- **Runtime:** React 18, Vite 5
- **Routing:** react-router-dom v6 (future flags: `v7_startTransition`, `v7_relativeSplatPath` เปิดแล้ว)
- **Backend / Auth:** Firebase (Auth + Firestore); โปรเจกต์: `gacha-school`
- **UI:** Tailwind CSS, Framer Motion, Lucide React
- **อื่นๆ:** html5-qrcode, JsBarcode, xlsx (import), Three.js (effects)

---

## โครงสร้างโปรเจกต์

- **Entry:** `src/main.jsx` — BrowserRouter, AuthProvider, App
- **Routes:** `src/App.jsx` — ProtectedRoute ใช้กับทุก route ยกเว้น /login, /register, /scanner
- **Pages:** `src/pages/*.jsx` — หนึ่งไฟล์ต่อหนึ่งหน้า (TeacherDashboard.jsx ขนาดใหญ่ ควรแยกส่วนถ้าเพิ่มฟีเจอร์)
- **Components:** `src/components/` — แยกตาม domain: layout, teacher, gacha, shop, achievement, trading, album, leaderboard, scanner, login, profile
- **Firebase:** `src/firebase/config.js` (init), `src/firebase/services.js` (ฟังก์ชันทั้งหมด — อ่าน collection names จาก constants ด้านบนไฟล์)
- **State / Auth:** `src/contexts/AuthContext.jsx` — user, loading; ครูตรวจจาก `getTeachers()` + studentId T001 หรือในรายชื่อ teachers
- **เอกสารออกแบบ:** `docs/phase1-banner-system-design.md` … `docs/phase4-classroom-management-design.md`

---

## Critical Implementation Rules

1. **SVG path `d` attribute:** ใช้เฉพาะตัวเลข ไม่ใช้ `%` (เช่น `M0,58` ไม่ใช่ `M0,58%`). ถ้าใช้สัดส่วนให้ใช้ `viewBox` + ค่าตัวเลขใน viewBox coordinates.
2. **Firestore composite indexes:** Query ที่ใช้ `where(...)` ร่วมกับ `orderBy(...)` บน field อื่นต้องมี composite index ใน Firebase Console. ถ้าไม่สร้าง index ให้ query แค่ `orderBy` หรือ `where` อย่างเดียว แล้ว filter/sort ใน memory (เช่น `getPointTemplates`, `getBehaviorCategories`, `getStudentBehaviorLog` ทำแบบนี้แล้ว).
3. **ภาษา UI:** ข้อความที่ผู้ใช้เห็นเป็นภาษาไทย (ชื่อแท็บ ปุ่ม ข้อความแจ้งเตือน). โค้ดและชื่อตัวแปรเป็นภาษาอังกฤษ.
4. **ครู vs นักเรียน:** route `/teacher/dashboard` ไม่ได้เช็ค role ใน App — การเช็คทำใน TeacherDashboard ผ่าน `getTeachers()` และ redirect ไป `/` ถ้าไม่ใช่ครู. ไม่ใช้ ProtectedRoute แบบเดียวกับนักเรียนสำหรับ dashboard.
5. **Lazy loading:** หน้าเกือบทั้งหมดโหลดผ่าน `lazy()` ใน App.jsx; Login, Register โหลดตรงเพื่อหลีกเลี่ยง chunk error ตอนเข้า /login.
6. **Environment:** ค่า Firebase ควรมาจาก env (เช่น Vite `import.meta.env.VITE_*`); อย่า hardcode API keys ใน repo.

---

## Firestore Collections (อ้างอิง)

- students, characters, banners, achievements, quests, point_templates, behavior_categories, behavior_logs, point_transactions, trades, shop_items, announcements, teachers, card_redemptions, requests, album_sets, leaderboard_caches, recent_activity, …

รายละเอียด schema แต่ละ collection ดูใน `docs/phase*.md`.
