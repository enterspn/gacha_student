/**
 * สร้างข้อมูลจำลองนักเรียนและครู
 * รัน: npm run seed:students
 * (ต้องรัน npm run seed ก่อน เพื่อมีตัวละครใน Firestore)
 *
 * ต้องมี .env ที่ชี้ไปโปรเจกต์ gacha-school และ deploy Firestore rules ที่อนุญาต read/write students
 */
import { firebaseConfig } from './firebaseSeedConfig.js'
import { initializeApp } from 'firebase/app'
import { getFirestore, doc, setDoc, getDocs, collection, query, where, updateDoc } from 'firebase/firestore'

// ตัวอย่างตัวละครที่ใช้ใส่ใน inventory (ต้องมีใน collection characters แล้ว)
const SAMPLE_CHAR_IDS = [
  { charId: 'fb_modric', theme: 'football' },
  { charId: 'fb_vinijr', theme: 'football' },
  { charId: 'an_lelouch', theme: 'anime' },
  { charId: 'an_spike', theme: 'anime' },
  { charId: 'fam_edison', theme: 'famous' },
  { charId: 'fam_darwin', theme: 'famous' },
  { charId: 'fb_messi', theme: 'football' },
  { charId: 'an_naruto', theme: 'anime' },
  { charId: 'fam_einstein', theme: 'famous' },
]

function makeInventory(count) {
  const items = []
  const now = new Date()
  for (let i = 0; i < count && i < SAMPLE_CHAR_IDS.length; i++) {
    const { charId, theme } = SAMPLE_CHAR_IDS[i]
    const d = new Date(now.getTime() - (count - i) * 86400000)
    items.push({ charId, theme, obtainedAt: d.toISOString() })
  }
  return items
}

const STUDENTS_SEED = [
  { studentId: '2026001', name: 'สมชาย ใจดี', points: 480, inventory: makeInventory(2), pityCounter: 12 },
  { studentId: '2026002', name: 'สมหญิง รักเรียน', points: 1200, inventory: makeInventory(4), pityCounter: 5 },
  { studentId: '2026003', name: 'วิชัย เก่งกีฬา', points: 320, inventory: makeInventory(1), pityCounter: 28 },
  { studentId: '2026004', name: 'มานี มีสุข', points: 0, inventory: [], pityCounter: 0 },
  { studentId: '2026005', name: 'ปิติ ตั้งใจ', points: 800, inventory: makeInventory(3), pityCounter: 45 },
  { studentId: '2026006', name: 'ดวงใจ สดใส', points: 160, inventory: [], pityCounter: 0 },
  { studentId: '2026007', name: 'อนุชา มั่นคง', points: 2000, inventory: makeInventory(5), pityCounter: 0 },
  { studentId: '2026008', name: 'เพ็ญศรี น่ารัก', points: 90, inventory: [], pityCounter: 0 },
  { studentId: '2026009', name: 'ธนพล ขยัน', points: 550, inventory: makeInventory(2), pityCounter: 18 },
  { studentId: '2026010', name: 'กัลยา ใจเย็น', points: 3200, inventory: makeInventory(6), pityCounter: 22 },
  { studentId: '2026011', name: 'ณัฐพล ฉลาด', points: 0, inventory: [], pityCounter: 0 },
  { studentId: '2026012', name: 'อรุณี แจ่มใส', points: 640, inventory: makeInventory(2), pityCounter: 33 },
  { studentId: '2026013', name: 'ประเสริฐ ดีเด่น', points: 160, inventory: [], pityCounter: 1 },
  { studentId: '2026014', name: 'วิไลลักษณ์ สวยงาม', points: 480, inventory: makeInventory(1), pityCounter: 7 },
  { studentId: '2026015', name: 'จักรกฤษ มีฝัน', points: 960, inventory: makeInventory(3), pityCounter: 56 },
  // บัญชีครู (ใช้ทดสอบหรือให้ครูเข้าแอปดูได้)
  { studentId: 'T001', name: 'ครูสมมติ หนึ่ง', points: 5000, inventory: makeInventory(5), pityCounter: 0, password: '1234' },
  { studentId: 'T002', name: 'ครูสมมติ สอง', points: 5000, inventory: [], pityCounter: 0, password: '1234' },
]

const TEACHERS_SEED = [
  { teacherId: 'T001', name: 'ครูสมมติ หนึ่ง', email: 'teacher1@school.demo' },
  { teacherId: 'T002', name: 'ครูสมมติ สอง', email: 'teacher2@school.demo' },
]

async function run() {
  const app = initializeApp(firebaseConfig)
  const db = getFirestore(app)
  console.log('เชื่อมต่อ Firestore โปรเจกต์:', firebaseConfig.projectId)

  console.log('กำลังสร้าง/อัปเดตข้อมูลนักเรียน...')
  for (const s of STUDENTS_SEED) {
    const q = query(collection(db, 'students'), where('studentId', '==', s.studentId))
    const snap = await getDocs(q)
    const data = {
      studentId: s.studentId,
      name: s.name,
      points: s.points,
      inventory: s.inventory,
      pityCounter: s.pityCounter,
      ...(s.password != null && { password: s.password }),
      ...(s.dob != null && { dob: s.dob }),
    }
    if (!snap.empty) {
      await updateDoc(snap.docs[0].ref, data)
      console.log('  อัปเดต', s.studentId, s.name, `(${s.points} คะแนน)`)
    } else {
      const fullData = {
        ...data,
        password: s.password ?? '',
        dob: s.dob ?? '',
        phone: '',
        classroom: '',
        bannerPity: {},
      }
      await setDoc(doc(collection(db, 'students')), fullData)
      console.log('  + นักเรียน', s.studentId, s.name, `(${s.points} คะแนน)`)
    }
  }

  console.log('\nกำลังสร้าง/อัปเดตข้อมูลครู (อ้างอิง)...')
  for (const t of TEACHERS_SEED) {
    await setDoc(doc(db, 'teachers', t.teacherId), {
      teacherId: t.teacherId,
      name: t.name,
      email: t.email || '',
    }, { merge: true })
    console.log('  + ครู', t.teacherId, t.name)
  }

  console.log('\nเสร็จแล้ว!')
  console.log('  - นักเรียน', STUDENTS_SEED.length, 'คน (รวมบัญชีครู 2 คน)')
  console.log('  - ครู', TEACHERS_SEED.length, 'คน (ใน collection teachers)')
  console.log('\nลองล็อกอิน: นักเรียนใช้รหัสประจำตัว + วันเดือนปีเกิด | ครู T001 รหัสผ่าน 1234')
  process.exit(0)
}

run().catch((e) => {
  if (e?.code === 'permission-denied' || e?.message?.includes('PERMISSION_DENIED')) {
    console.error('PERMISSION_DENIED: Firestore ปฏิเสธการเขียน')
    console.error('1. ตรวจสอบว่า .env ชี้ไปโปรเจกต์ gacha-school (VITE_FIREBASE_PROJECT_ID=gacha-school)')
    console.error('2. ใน Firebase Console → Firestore → Rules วางกฎจากไฟล์ firestore.rules แล้วกดเผยแพร่')
    console.error('   หรือรัน: firebase deploy --only firestore:rules')
  } else {
    console.error(e)
  }
  process.exit(1)
})
