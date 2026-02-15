/**
 * ตั้งรหัสผ่านครู T001 เป็น 1234 (รันครั้งเดียวเมื่อต้องการ)
 * รัน: node scripts/setTeacherPassword.js
 * ต้องมี .env กับ VITE_FIREBASE_*
 */
import 'dotenv/config'
import { initializeApp } from 'firebase/app'
import { getFirestore, collection, query, where, getDocs, updateDoc } from 'firebase/firestore'

const firebaseConfig = {
  apiKey: process.env.VITE_FIREBASE_API_KEY,
  authDomain: process.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: process.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.VITE_FIREBASE_APP_ID,
}

async function run() {
  if (!process.env.VITE_FIREBASE_API_KEY || !process.env.VITE_FIREBASE_PROJECT_ID) {
    console.error('กรุณาตั้งค่า VITE_FIREBASE_* ในไฟล์ .env ก่อน')
    process.exit(1)
  }

  const app = initializeApp(firebaseConfig)
  const db = getFirestore(app)

  const q = query(collection(db, 'students'), where('studentId', '==', 'T001'))
  const snap = await getDocs(q)
  if (snap.empty) {
    console.log('ไม่พบบัญชีครู T001 ใน Firestore (อาจต้องรัน seed ก่อน)')
    process.exit(1)
  }

  await updateDoc(snap.docs[0].ref, { password: '1234' })
  console.log('ตั้งรหัสผ่านครู T001 เป็น 1234 เรียบร้อยแล้ว')
  process.exit(0)
}

run().catch((e) => {
  console.error(e)
  process.exit(1)
})
