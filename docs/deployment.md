# การ Deploy ขึ้น Firebase Hosting

## 1. ประมวลผลรูปภาพ (ก่อน deploy)

ใช้ Sharp resize รูปใน `raw_images/` เป็นความกว้างสูงสุด 800px และแปลงเป็น WebP แล้วเก็บที่ `public/images/characters/`:

```bash
npm run process-images
```

- **ใส่รูปในโฟลเดอร์** `raw_images/` โดยตั้งชื่อไฟล์ให้ตรงกับ **รหัสตัวละคร** (character id) ใน seed เช่น  
  `fb_messi.png`, `an_naruto.png`, `fam_einstein.png`  
  ดูรายการ id ได้จาก `scripts/seed.js` (เช่น `fb_messi`, `an_naruto` ฯลฯ)
- สคริปต์จะสร้างโฟลเดอร์ `public/images/characters/` ให้เอง
- หลังรัน seed ตัวละครจะชี้ไปที่ `/images/characters/[id].webp` แล้ว

## 2. อัปเดต imageUrl ใน Firestore (ถ้า seed เก่า)

ถ้าเคย seed ตัวละครไปแล้วและใช้ path แบบเดิม (เช่น `/images/football/messi.png`) ให้อัปเดตเป็น path ใหม่:

- รัน seed ใหม่: `npm run seed` (ใน seed ปัจจุบันจะเขียน `imageUrl: /images/characters/[id].webp` ให้แล้ว)
- หรืออัปเดตใน Firebase Console / Teacher Dashboard ทีละตัว

## 3. Build และ Deploy

```bash
npm run build
firebase deploy
```

หรือ deploy เฉพาะ Hosting:

```bash
firebase deploy --only hosting
```

- ตรวจสอบว่าโปรเจกต์ Firebase ถูกต้อง: `firebase use` หรือ `firebase use gacha-school`
- ครั้งแรกอาจต้อง `firebase login` และ `firebase init` (เลือก Hosting, ใช้โฟลเดอร์ `dist` ถ้า Vite build ออกที่ `dist`)

## 4. ตรวจสอบ firebase.json

ให้แน่ใจว่า `firebase.json` ชี้ไปที่โฟลเดอร์ build ของ Vite (โดยปกติคือ `dist`):

```json
{
  "hosting": {
    "public": "dist",
    "ignore": ["firebase.json", "**/.*", "**/node_modules/**"],
    "rewrites": [{ "source": "**", "destination": "/index.html" }]
  }
}
```

ใช้ `rewrites` แบบด้านบนเพื่อให้ React Router ทำงานกับทุก path (SPA).

---

สรุปลำดับที่แนะนำก่อนขึ้น production:

1. ใส่รูปใน `raw_images/` (ชื่อไฟล์ = character id เช่น `fb_messi.png`)
2. รัน `npm run process-images`
3. ตั้งค่า `.env` ให้ชี้ไปโปรเจกต์ Firebase จริง
4. รัน `npm run seed` ถ้าต้องการ seed ตัวละคร (หรือใช้ Teacher Dashboard อัปเดต)
5. รัน `npm run build` แล้ว `firebase deploy`
