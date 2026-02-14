import { initializeApp } from 'firebase/app'
import { getFirestore, collection, doc, setDoc } from 'firebase/firestore'
import dotenv from 'dotenv'
dotenv.config()

const firebaseConfig = {
  apiKey: process.env.VITE_FIREBASE_API_KEY,
  authDomain: process.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: process.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.VITE_FIREBASE_APP_ID
}

const app = initializeApp(firebaseConfig)
const db = getFirestore(app)

const templates = [
  {
    name: 'ส่งการบ้าน',
    nameEn: 'Homework',
    pointValue: 50,
    category: 'positive',
    description: 'ส่งการบ้านครบถ้วน',
    icon: '📝',
    color: '#10b981',
    isActive: true,
    teacherId: null,
    classroom: null,
    usageCount: 0,
    sortOrder: 1
  },
  {
    name: 'เข้าเรียนตรงเวลา',
    nameEn: 'On-time',
    pointValue: 10,
    category: 'positive',
    description: 'เข้าเรียนตรงเวลา',
    icon: '⏰',
    color: '#3b82f6',
    isActive: true,
    teacherId: null,
    classroom: null,
    usageCount: 0,
    sortOrder: 2
  },
  {
    name: 'ตอบคำถามถูก',
    nameEn: 'Correct Answer',
    pointValue: 20,
    category: 'positive',
    description: 'ตอบคำถามในชั้นเรียนถูกต้อง',
    icon: '✅',
    color: '#22c55e',
    isActive: true,
    teacherId: null,
    classroom: null,
    usageCount: 0,
    sortOrder: 3
  },
  {
    name: 'ช่วยเหลือเพื่อน',
    nameEn: 'Help Peer',
    pointValue: 30,
    category: 'positive',
    description: 'ช่วยเหลือเพื่อนในชั้นเรียน',
    icon: '🤝',
    color: '#8b5cf6',
    isActive: true,
    teacherId: null,
    classroom: null,
    usageCount: 0,
    sortOrder: 4
  },
  {
    name: 'ทำความสะอาดห้อง',
    nameEn: 'Clean Room',
    pointValue: 25,
    category: 'positive',
    description: 'ช่วยทำความสะอาดห้องเรียน',
    icon: '🧹',
    color: '#06b6d4',
    isActive: true,
    teacherId: null,
    classroom: null,
    usageCount: 0,
    sortOrder: 5
  },
  {
    name: 'สอบผ่าน',
    nameEn: 'Pass Exam',
    pointValue: 100,
    category: 'positive',
    description: 'สอบผ่านเกณฑ์',
    icon: '🏆',
    color: '#f59e0b',
    isActive: true,
    teacherId: null,
    classroom: null,
    usageCount: 0,
    sortOrder: 6
  },
  {
    name: 'มาสาย',
    nameEn: 'Late',
    pointValue: -10,
    category: 'negative',
    description: 'มาเรียนสาย',
    icon: '⏰',
    color: '#ef4444',
    isActive: true,
    teacherId: null,
    classroom: null,
    usageCount: 0,
    sortOrder: 7
  },
  {
    name: 'ไม่ส่งการบ้าน',
    nameEn: 'No Homework',
    pointValue: -20,
    category: 'negative',
    description: 'ไม่ส่งการบ้านตามกำหนด',
    icon: '❌',
    color: '#dc2626',
    isActive: true,
    teacherId: null,
    classroom: null,
    usageCount: 0,
    sortOrder: 8
  }
]

async function seed() {
  console.log('🌱 Seeding point templates...')
  const now = new Date().toISOString()
  
  for (const template of templates) {
    const docRef = doc(collection(db, 'point_templates'))
    await setDoc(docRef, {
      ...template,
      createdAt: now,
      updatedAt: now
    })
    console.log(`  ✅ ${template.icon} ${template.name} (${template.nameEn}) → ${template.pointValue > 0 ? '+' : ''}${template.pointValue} pts`)
  }
  
  console.log(`\n✨ Done! Seeded ${templates.length} point templates.`)
  process.exit(0)
}

seed().catch(err => {
  console.error('❌ Seed failed:', err)
  process.exit(1)
})
