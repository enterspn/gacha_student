/**
 * นำเข้านักเรียน 322 คนจากไฟล์ JSON
 * รัน: node scripts/importStudents322.js
 *
 * ใช้ไฟล์ data/students-322.json (หรือ students-322.template.json)
 * รูปแบบ: [ { "studentId": "2026001", "name": "ชื่อ นามสกุล" }, ... ]
 * แต่ละคนจะถูกสร้างด้วย points: 160, pityCounter: 0, inventory: []
 */
import { readFileSync, existsSync } from 'fs'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'
import { firebaseConfig } from './firebaseSeedConfig.js'
import { initializeApp } from 'firebase/app'
import { getFirestore, doc, getDocs, collection, writeBatch } from 'firebase/firestore'

const __dirname = dirname(fileURLToPath(import.meta.url))
const DATA_FILE = join(__dirname, '..', 'data', 'students-322.json')
const TEMPLATE_FILE = join(__dirname, '..', 'data', 'students-322.template.json')

const BATCH_SIZE = 450

function loadList() {
  const path = existsSync(DATA_FILE) ? DATA_FILE : TEMPLATE_FILE
  if (!existsSync(path)) {
    console.error('ไม่พบไฟล์รายชื่อ: data/students-322.json หรือ data/students-322.template.json')
    console.error('สร้างโฟลเดอร์ data/ และคัดลอก students-322.template.json แล้วใส่ studentId กับ name จริง')
    process.exit(1)
  }
  const raw = readFileSync(path, 'utf8')
  try {
    const list = JSON.parse(raw)
    if (!Array.isArray(list) || list.length === 0) {
      console.error('ไฟล์ต้องเป็น JSON array ของ { studentId, name } อย่างน้อย 1 รายการ')
      process.exit(1)
    }
    return list
  } catch (e) {
    console.error('ไฟล์ JSON ไม่ถูกต้อง:', e.message)
    process.exit(1)
  }
}

async function run() {
  const list = loadList()
  console.log('โหลดรายชื่อ', list.length, 'คน')
  console.log('เชื่อมต่อ Firestore โปรเจกต์:', firebaseConfig.projectId)

  const app = initializeApp(firebaseConfig)
  const db = getFirestore(app)

  const existingSnap = await getDocs(collection(db, 'students'))
  const byStudentId = new Map()
  existingSnap.docs.forEach((d) => {
    const id = d.data().studentId
    if (id) byStudentId.set(id, d.ref)
  })
  console.log('พบนักเรียนในระบบแล้ว', byStudentId.size, 'คน')

  const baseData = (s) => ({
    studentId: s.studentId,
    name: s.name || `นักเรียน ${s.studentId}`,
    points: 160,
    pityCounter: 0,
    inventory: [],
    bannerPity: {},
    password: '',
    dob: '',
    phone: '',
    classroom: '',
  })

  let created = 0
  let updated = 0

  for (let i = 0; i < list.length; i += BATCH_SIZE) {
    const batch = writeBatch(db)
    const chunk = list.slice(i, i + BATCH_SIZE)
    for (const s of chunk) {
      const data = baseData(s)
      const existingRef = byStudentId.get(s.studentId)
      if (existingRef) {
        batch.update(existingRef, { name: data.name, points: data.points, pityCounter: data.pityCounter })
        updated++
      } else {
        const ref = doc(collection(db, 'students'))
        batch.set(ref, data)
        created++
        byStudentId.set(s.studentId, ref)
      }
    }
    await batch.commit()
    console.log('  ประมวลผลแล้ว', Math.min(i + BATCH_SIZE, list.length), '/', list.length)
  }

  console.log('\nเสร็จแล้ว: สร้าง', created, 'คน, อัปเดต', updated, 'คน (points: 160, pityCounter: 0)')
  console.log('ลองล็อกอินด้วยรหัสประจำตัว + วันเดือนปีเกิด (ถ้าไม่ได้ตั้งจะว่าง)')
  process.exit(0)
}

run().catch((e) => {
  if (e?.code === 'permission-denied' || e?.message?.includes('PERMISSION_DENIED')) {
    console.error('PERMISSION_DENIED: ตรวจสอบ .env (VITE_FIREBASE_PROJECT_ID=gacha-school) และ deploy Firestore rules')
  } else {
    console.error(e)
  }
  process.exit(1)
})
