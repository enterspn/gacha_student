# Firestore Rules สำหรับ Seed / Import Script

สคริปต์ `npm run seed:students` และ `npm run import:students` ทำงานจากเครื่องคุณ (Node.js) โดย**ไม่ได้ล็อกอินด้วย Firebase Auth** ดังนั้น Firestore จะอนุญาตก็ต่อเมื่อกฎอนุญาตการเขียนโดยไม่ต้องมี `request.auth`.

## สถานะปัจจุบัน

ไฟล์ `firestore.rules` ในโปรเจกต์นี้มีกฎสำหรับ `students` แบบกว้างอยู่แล้ว:

```firestore
match /students/{studentId} {
  allow read: if true;
  allow create: if true;
  allow update: if true;
  allow delete: if true;
}
```

กฎนี้**เพียงพอ**ให้ seed และ import script เขียน collection `students` ได้

## สิ่งที่ต้องทำ

1. **ให้แน่ใจว่า deploy กฎแล้ว**
   - ใน Firebase Console → Firestore → Rules ให้ใช้กฎจากไฟล์ `firestore.rules` ในโปรเจกต์
   - หรือรันจากโฟลเดอร์โปรเจกต์:
     ```bash
     firebase deploy --only firestore:rules
     ```

2. **ตรวจสอบโปรเจกต์**
   - ไฟล์ `.env` ต้องมี `VITE_FIREBASE_PROJECT_ID=gacha-school` (หรือโปรเจกต์ที่คุณใช้)
   - Service Account ไม่จำเป็นสำหรับสคริปต์ที่รันในเครื่อง ถ้าใช้ Firebase Web SDK จาก `.env` (API Key ฯลฯ) — แต่การเขียนจาก Node โดยไม่มี Auth จะถูกปฏิเสธเว้นแต่กฎจะ `allow create, update: if true` แบบด้านบน

3. **ถ้ายังได้ PERMISSION_DENIED**
   - ตรวจสอบว่าใน Firebase Console → Firestore → Rules เป็นกฎที่อนุญาต `create`/`update` สำหรับ `students` โดยไม่ต้องมี auth
   - ตรวจสอบว่าไม่ได้ใช้โปรเจกต์อื่น (เช่น projectId ใน .env ไม่ตรงกับโปรเจกต์ที่ deploy rules)

## บล็อกกฎที่ต้องมีใน Console (ถ้าจะวางซ้ำ)

ถ้าจะ copy ไปวางใน Firebase Console ให้ใช้บล็อกนี้สำหรับ `students`:

```
match /students/{studentId} {
  allow read: if true;
  allow create: if true;
  allow update: if true;
  allow delete: if true;
}
```

จากนั้นกด **Publish** ใน Console แล้วลองรัน `npm run seed:students` หรือ `npm run import:students` อีกครั้ง
