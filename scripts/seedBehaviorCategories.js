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

const categories = [
  // Positive behaviors
  {
    name: 'Participation',
    nameTh: 'การมีส่วนร่วม',
    type: 'positive',
    icon: '🙋',
    color: '#3b82f6',
    defaultPoints: 20,
    description: 'Active participation in class activities',
    isActive: true,
    alertThreshold: 0,
    teacherId: null,
    classroom: null
  },
  {
    name: 'Good Behavior',
    nameTh: 'ความประพฤติดี',
    type: 'positive',
    icon: '😊',
    color: '#22c55e',
    defaultPoints: 15,
    description: 'Demonstrating good behavior in class',
    isActive: true,
    alertThreshold: 0,
    teacherId: null,
    classroom: null
  },
  {
    name: 'Leadership',
    nameTh: 'ความเป็นผู้นำ',
    type: 'positive',
    icon: '👑',
    color: '#f59e0b',
    defaultPoints: 30,
    description: 'Showing leadership qualities',
    isActive: true,
    alertThreshold: 0,
    teacherId: null,
    classroom: null
  },
  {
    name: 'Creativity',
    nameTh: 'ความคิดสร้างสรรค์',
    type: 'positive',
    icon: '💡',
    color: '#a855f7',
    defaultPoints: 25,
    description: 'Demonstrating creative thinking',
    isActive: true,
    alertThreshold: 0,
    teacherId: null,
    classroom: null
  },
  {
    name: 'Helpfulness',
    nameTh: 'การช่วยเหลือ',
    type: 'positive',
    icon: '💝',
    color: '#ec4899',
    defaultPoints: 20,
    description: 'Helping classmates and teachers',
    isActive: true,
    alertThreshold: 0,
    teacherId: null,
    classroom: null
  },
  // Negative behaviors
  {
    name: 'Disruption',
    nameTh: 'การรบกวน',
    type: 'negative',
    icon: '⚠️',
    color: '#ef4444',
    defaultPoints: -15,
    description: 'Disrupting class activities',
    isActive: true,
    alertThreshold: 3,
    teacherId: null,
    classroom: null
  },
  {
    name: 'Tardiness',
    nameTh: 'การมาสาย',
    type: 'negative',
    icon: '🕐',
    color: '#f97316',
    defaultPoints: -10,
    description: 'Arriving late to class',
    isActive: true,
    alertThreshold: 5,
    teacherId: null,
    classroom: null
  },
  {
    name: 'Incomplete Work',
    nameTh: 'งานไม่เสร็จ',
    type: 'negative',
    icon: '📋',
    color: '#dc2626',
    defaultPoints: -20,
    description: 'Not completing assigned work',
    isActive: true,
    alertThreshold: 3,
    teacherId: null,
    classroom: null
  },
  {
    name: 'Dress Code',
    nameTh: 'การแต่งกาย',
    type: 'negative',
    icon: '👔',
    color: '#b91c1c',
    defaultPoints: -5,
    description: 'Dress code violation',
    isActive: true,
    alertThreshold: 5,
    teacherId: null,
    classroom: null
  }
]

async function seed() {
  console.log('🌱 Seeding behavior categories...')
  const now = new Date().toISOString()
  
  for (const category of categories) {
    const docRef = doc(collection(db, 'behavior_categories'))
    await setDoc(docRef, {
      ...category,
      createdAt: now,
      updatedAt: now
    })
    const sign = category.type === 'positive' ? '+' : ''
    console.log(`  ${category.type === 'positive' ? '✅' : '❌'} ${category.icon} ${category.name} (${category.nameTh}) → ${sign}${category.defaultPoints} pts`)
  }
  
  console.log(`\n✨ Done! Seeded ${categories.length} behavior categories.`)
  process.exit(0)
}

seed().catch(err => {
  console.error('❌ Seed failed:', err)
  process.exit(1)
})
