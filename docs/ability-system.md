# Ability System — ระบบความสามารถการ์ด

## สรุปฟีเจอร์

- **Schema ตัวละคร:** แต่ละตัวละครมี `ability_name` และ `ability_description` (5★ มีความสามารถแรงสุด)
- **Collection (สมุดสะสม):** แสดงชื่อความสามารถ + คำอธิบายบนการ์ด และปุ่ม **ใช้การ์ด** เมื่อมีใบที่ยังไม่ใช้
- **Inventory (คลังตัวละคร):** แสดง ability ชัดเจน มีปุ่ม **ใช้การ์ด** และป้าย **ใช้แล้ว** ถ้าใช้ไปแล้ว
- **ยืนยันก่อนใช้:** กดใช้การ์ด → โป๊ปอัป "ต้องการใช้ความสามารถการ์ดนี้หรือไม่? (ใช้ได้ครั้งเดียวต่อใบ)" → ยืนยัน
- **หลังยืนยัน:** ระบบตั้งสถานะการ์ดเป็น `isUsed: true` (ใช้ซ้ำไม่ได้) และสร้างแจ้งเตือนใน collection **Admin** (`admin_notifications`) ให้ครูดู
- **ครู:** แท็บ "แจ้งเตือน" ใน Teacher Dashboard มีบล็อก **การใช้ความสามารถการ์ด** แสดงรายการใครใช้การ์ดอะไร ความสามารถอะไร และปุ่ม "อ่านแล้ว"

## โครงสร้างข้อมูล

### Characters (Firestore)
- `ability_name` (string) — ชื่อความสามารถ
- `ability_description` (string) — รายละเอียด

### Inventory item (ใน students)
- `charId`, `theme`, `obtainedAt` (เหมือนเดิม)
- `isUsed` (boolean) — ค่าเริ่มต้น `false` เมื่อได้จากการสุ่ม/รับจากครู/แลกเปลี่ยน

### admin_notifications (Firestore)
- `type: 'ability_use'`
- `studentDocId`, `studentName`, `studentId`
- `charId`, `characterName`, `ability_name`, `ability_description`, `cardRarity`
- `usedAt`, `read`

## การอัปเดตตัวละครเดิม

ถ้ามีตัวละครใน Firestore แล้วแต่ยังไม่มี `ability_name` / `ability_description`:

1. รัน seed ใหม่: `npm run seed` (จะเขียนทับ character docs ด้วย ability ตาม rarity)
2. หรือใน Teacher Dashboard → ตัวละคร → แก้ไข แล้วเพิ่มฟิลด์ ability (ถ้ามีฟอร์มแก้ไขในอนาคต)
3. หรือแก้ใน Firebase Console ที่ collection `characters`

## แนวทางให้ระบบครบวงจร (แนะนำ)

1. **ครูแก้ ability ได้:** ใน Teacher Dashboard ตอนเพิ่ม/แก้ตัวละคร ให้มีช่อง `ability_name` และ `ability_description` เพื่อให้ครูตั้งความสามารถเองได้
2. **จำกัดจำนวนครั้งใช้ต่อเทอม:** ถ้าต้องการจำกัดแบบ "ใช้ได้ 2 ครั้งต่อเทอม" ต้องเก็บสถิติการใช้ต่อ student + เทอม แล้วเช็คก่อนยอมให้ใช้
3. **การ์ด 5★ ยังส่งคำขออนุมัติ (เดิม):** หน้า Inventory ยังมีปุ่ม "ส่งคำขอ 5★" สำหรับ flow เดิม (สร้าง request ให้ครูอนุมัติ/ปฏิเสธ) — Ability System เป็นการ "ใช้ความสามารถแล้ว" และแจ้งครูดูใน Admin
4. **Deploy Firestore rules:** มีกฎ `admin_notifications` ใน `firestore.rules` แล้ว — รัน `firebase deploy --only firestore:rules` ให้ครบ
