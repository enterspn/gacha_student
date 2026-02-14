/**
 * Seed script — Rewards
 *
 * Creates real-world rewards in the Firestore `rewards` collection.
 * Students can redeem these using their classroom points.
 *
 * Usage:
 *   node scripts/seedRewards.js
 *
 * Requires VITE_FIREBASE_* environment variables (loaded from .env).
 */

import 'dotenv/config'
import { initializeApp } from 'firebase/app'
import { getFirestore, doc, setDoc } from 'firebase/firestore'

const firebaseConfig = {
  apiKey: process.env.VITE_FIREBASE_API_KEY,
  authDomain: process.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: process.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.VITE_FIREBASE_APP_ID,
}

const now = new Date().toISOString()

// ── Rewards seed data ────────────────────────────────────────

const REWARDS = [
  {
    id: 'pen_special',
    name: 'ปากกาพิเศษ',
    description: 'ปากกาลูกลื่นสีพิเศษ',
    cost: 500,
    costType: 'points',
    category: 'stationery',
    icon: '🖊️',
    stock: 50,
    createdAt: now,
    updatedAt: now,
  },
  {
    id: 'notebook_cl',
    name: 'สมุดโน้ต',
    description: 'สมุดโน้ตลาย Classroom Legends',
    cost: 800,
    costType: 'points',
    category: 'stationery',
    icon: '📓',
    stock: 30,
    createdAt: now,
    updatedAt: now,
  },
  {
    id: 'sticker_character',
    name: 'สติ๊กเกอร์',
    description: 'สติ๊กเกอร์ตัวละครสุดเท่',
    cost: 200,
    costType: 'points',
    category: 'collectible',
    icon: '🏷️',
    stock: 100,
    createdAt: now,
    updatedAt: now,
  },
  {
    id: 'no_homework',
    name: 'ไม่ต้องทำการบ้าน 1 วัน',
    description: 'สิทธิ์ไม่ต้องทำการบ้าน 1 วิชา',
    cost: 2000,
    costType: 'points',
    category: 'privilege',
    icon: '🎉',
    stock: 10,
    createdAt: now,
    updatedAt: now,
  },
  {
    id: 'choose_seat',
    name: 'นั่งที่ไหนก็ได้ 1 วัน',
    description: 'เลือกที่นั่งได้ตามใจ',
    cost: 1000,
    costType: 'points',
    category: 'privilege',
    icon: '💺',
    stock: 20,
    createdAt: now,
    updatedAt: now,
  },
  {
    id: 'snack_special',
    name: 'ขนมพิเศษ',
    description: 'ขนมจากร้านโปรด',
    cost: 1500,
    costType: 'points',
    category: 'food',
    icon: '🍫',
    stock: 15,
    createdAt: now,
    updatedAt: now,
  },
]

// ── Main ────────────────────────────────────────────────────

async function run() {
  if (!process.env.VITE_FIREBASE_API_KEY || !process.env.VITE_FIREBASE_PROJECT_ID) {
    console.error('Missing VITE_FIREBASE_* env vars. Check your .env file (see .env.example).')
    process.exit(1)
  }

  const app = initializeApp(firebaseConfig)
  const db = getFirestore(app)

  console.log('Seeding rewards collection...\n')

  for (const reward of REWARDS) {
    const { id, ...data } = reward
    await setDoc(doc(db, 'rewards', id), data)
    console.log(`  ✓ ${reward.category.toUpperCase().padEnd(12)} ${reward.name} (${reward.cost} ${reward.costType}, stock: ${reward.stock})`)
  }

  console.log(`\nDone! Seeded ${REWARDS.length} rewards.`)
  process.exit(0)
}

run().catch((e) => {
  console.error('Seed failed:', e)
  process.exit(1)
})
