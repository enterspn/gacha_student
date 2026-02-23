# การดูแลระยะยาว (Maintenance)

แนวทางอัพเดต dependency, BMAD modules และการใช้ GDS workflows หลังแต่ละช่วงพัฒนา

---

## 1. อัพเดต Dependencies (npm)

- **ตรวจสอบ:** `package.json` — react, react-router-dom, firebase, vite, tailwindcss, framer-motion, lucide-react ฯลฯ
- **ขั้นตอนแนะนำ:**
  1. อ่าน release notes / changelog ของแพ็กที่ต้องการอัพเดต (โดยเฉพาะ major)
  2. รัน `npm update` สำหรับ minor/patch; สำหรับ major ใช้ `npm install <pkg>@latest` แพ็กทีละตัว
  3. รัน `npm run build` และทดสอบแอป (ล็อกอิน, กาชา, ครูแดชบอร์ด) หลังอัพเดต
  4. แก้ breaking changes ตามเอกสารของไลบรารี
- **React Router:** ตอนนี้เปิด future flags `v7_startTransition`, `v7_relativeSplatPath` แล้ว; เมื่ออัพเป็น v7 ตรวจสอบ [Upgrading from v6](https://reactrouter.com/upgrading/v6) และทดสอบ routes ทั้งหมด

---

## 2. อัพเดต BMAD Modules

- **ที่อยู่ config:** `_bmad/_config/manifest.yaml` — แสดงเวอร์ชันของ core, gds, bmb
- **ขั้นตอนแนะนำ:**
  1. ตรวจสอบ release notes / repo ของโมดูลที่ต้องการอัพ (เช่น bmad-game-dev-studio, bmad-builder)
  2. อัพเดตตามวิธีที่ BMAD กำหนด (npm package หรือ clone repo อัพเดตใน `_bmad/`)
  3. รัน workflow ที่ใช้บ่อย (เช่น sprint-status, create-story) เพื่อตรวจว่าไม่มี breaking กับ workflow YAML/instructions
- **โมดูลหลัก:** core (BMad Master, party-mode), gds (sprint, code-review, document-project), bmb (agent, workflow, module builder)

---

## 3. Firebase Storage (CORS)

- ถ้าอัพโหลดรูปจากแอป (localhost หรือ production) แล้วเจอ CORS error จาก `firebasestorage.googleapis.com` ให้ตั้งค่า CORS บน bucket ตาม [docs/storage-cors-setup.md](storage-cors-setup.md) (ใช้ไฟล์ `storage-cors.json` และคำสั่ง `gsutil cors set`)

## 4. Firestore

- **Composite index:** ถ้าเปลี่ยน query กลับไปใช้ `where` + `orderBy` ต้องสร้าง index ตามลิงก์ที่ Firebase แจ้งใน console
- **Security rules:** ก่อน production ควรจำกัดการเขียน collection ของครูและ students ตามที่ระบุใน `firestore.rules` (ดู comment ด้านบนไฟล์)
- **Deploy rules:** `firebase deploy --only firestore:rules`

---

## 5. หลังจบช่วงพัฒนา (GDS Workflows)

- **Correct Course** — ใช้เมื่อมีการเปลี่ยนฟีเจอร์ใหญ่หรือเป้าหมายสปรินต์; วิเคราะห์ผลกระทบและเสนอการแก้ทาง
- **Retrospective** — ใช้หลังจบ epic ตาม GDS; สรุปบทเรียนและสิ่งที่จะปรับใน epic ถัดไป
- **Sprint Status** — ใช้เป็นประจำเพื่อดูความคืบหน้าและคำแนะนำขั้นถัดไป (Create Story, Dev Story, Code Review)
