# Firebase Storage CORS Setup

เมื่ออัพโหลดรูปจากแอป (เช่น Teacher Dashboard) แล้วเจอ CORS error จาก `firebasestorage.googleapis.com` ต้องตั้งค่า CORS บน bucket ของ Firebase Storage (ใช้ Google Cloud Storage ด้านหลัง) **ครั้งเดียว** ดังนี้

## 1. หาชื่อ bucket ให้ตรง

1. เปิด [Firebase Console](https://console.firebase.google.com) → โปรเจกต์ **gacha-school**
2. ไปที่ **Storage** (เมนูซ้าย)
3. ดูที่ด้านบนจะมีข้อความประเภท “Bucket: …” หรือ URL แบบ `gs://...` — **คัดลอกชื่อ bucket นั้น** (เช่น `gacha-school.firebasestorage.app` หรือ `gacha-school.appspot.com`)

## 2. ติดตั้ง Google Cloud SDK (ถ้ายังไม่มี)

- ดาวน์โหลด: https://cloud.google.com/sdk/docs/install  
- หลังติดตั้งจะมีคำสั่ง `gcloud` และ `gsutil` ให้ใช้

## 3. Login และเลือกโปรเจกต์

```bash
gcloud auth login
gcloud config set project gacha-school
```

## 4. รันคำสั่ง CORS จากโฟลเดอร์โปรเจกต์

**สำคัญ:** ต้องอยู่ที่โฟลเดอร์ที่มีไฟล์ `storage-cors.json` (โฟลเดอร์ root ของโปรเจกต์)

```bash
cd d:\xampp\htdocs\gacha
gsutil cors set storage-cors.json gs://ชื่อbucketที่คัดลอกมา
```

ตัวอย่าง (ถ้าชื่อ bucket คือ `gacha-school.firebasestorage.app`):

```bash
gsutil cors set storage-cors.json gs://gacha-school.firebasestorage.app
```

ถ้าเป็นแบบเก่า (`.appspot.com`):

```bash
gsutil cors set storage-cors.json gs://gacha-school.appspot.com
```

## 5. ตรวจสอบว่า CORS ถูกตั้งแล้ว

```bash
gsutil cors get gs://ชื่อbucketที่ใช้
```

ควรเห็น JSON ที่มี `origin`, `method` ฯลฯ

## 6. ลองอัพโหลดอีกครั้ง

- รอ 1–2 นาทีหลังรัน `gsutil cors set`
- ปิดแท็บแอปแล้วเปิดใหม่ (หรือ hard refresh: Ctrl+Shift+R)
- ลองอัพโหลดรูปจาก Teacher Dashboard อีกครั้ง

---

## ถ้ายังเจอ CORS อยู่

- **รันจากโฟลเดอร์ที่ถูกต้องไหม** — ต้องอยู่ที่โฟลเดอร์ที่มี `storage-cors.json` แล้วรัน `gsutil cors set storage-cors.json gs://...`
- **ชื่อ bucket ตรงกับใน Console ไหม** — ใช้ชื่อที่ copy จาก Storage ใน Firebase Console เท่านั้น
- **สิทธิ์โปรเจกต์** — บัญชีที่ `gcloud auth login` ต้องมีบทบาท Owner หรือ Storage Admin ในโปรเจกต์ gacha-school
- **ลองเปิด Storage ใน Google Cloud Console** — https://console.cloud.google.com/storage → เลือก bucket → แท็บ Configuration → ดูว่า CORS ถูกตั้งหรือยัง

ไฟล์ `storage-cors.json` ตอนนี้ใช้ `"origin": ["*"]` เพื่อให้รองรับทุก origin (รวม localhost); ถ้าต้องการจำกัดเฉพาะโดเมน production สามารถแก้ `origin` ในไฟล์แล้วรัน `gsutil cors set` ใหม่
