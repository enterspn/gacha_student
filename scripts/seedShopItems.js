/**
 * Seed script — Shop Items
 *
 * Creates shop items in the Firestore `shop_items` collection.
 * Items can be purchased with stardust (from duplicate conversion).
 *
 * Usage:
 *   node scripts/seedShopItems.js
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

// ── Shop Items seed data ────────────────────────────────────────

const SHOP_ITEMS = [
  {
    id: 'selector_3star',
    name: '3★ Character Selector',
    description: 'เลือกตัวละคร 3★ ที่ต้องการ',
    cost: 100,
    costType: 'stardust',
    type: 'character_selector',
    rarity: 3,
    icon: '🎴',
    stock: -1,
    createdAt: now,
    updatedAt: now,
  },
  {
    id: 'selector_4star',
    name: '4★ Character Selector',
    description: 'เลือกตัวละคร 4★ ที่ต้องการ',
    cost: 500,
    costType: 'stardust',
    type: 'character_selector',
    rarity: 4,
    icon: '🌟',
    stock: -1,
    createdAt: now,
    updatedAt: now,
  },
  {
    id: 'selector_5star',
    name: '5★ Character Selector',
    description: 'เลือกตัวละคร 5★ ที่ต้องการ',
    cost: 2000,
    costType: 'stardust',
    type: 'character_selector',
    rarity: 5,
    icon: '⭐',
    stock: -1,
    createdAt: now,
    updatedAt: now,
  },
  {
    id: 'ticket_single',
    name: 'Single Pull Ticket',
    description: 'ตั๋วสุ่ม 1 ครั้ง (ฟรี)',
    cost: 200,
    costType: 'stardust',
    type: 'gacha_ticket',
    pulls: 1,
    icon: '🎫',
    stock: -1,
    createdAt: now,
    updatedAt: now,
  },
  {
    id: 'ticket_ten',
    name: '10-Pull Ticket',
    description: 'ตั๋วสุ่ม 10 ครั้ง (ฟรี)',
    cost: 1800,
    costType: 'stardust',
    type: 'gacha_ticket',
    pulls: 10,
    icon: '🎟️',
    stock: -1,
    createdAt: now,
    updatedAt: now,
  },
  {
    id: 'pity_shield',
    name: 'Pity Reset Shield',
    description: 'ป้องกันไม่ให้ Pity Counter รีเซ็ต 1 ครั้ง',
    cost: 500,
    costType: 'stardust',
    type: 'pity_shield',
    icon: '🛡️',
    stock: -1,
    createdAt: now,
    updatedAt: now,
  },
  {
    id: 'double_points',
    name: 'Double Points Card',
    description: 'ได้คะแนน 2 เท่าจากครู 24 ชม.',
    cost: 300,
    costType: 'stardust',
    type: 'double_points',
    duration: 24,
    icon: '💎',
    stock: -1,
    createdAt: now,
    updatedAt: now,
  },
  {
    id: 'lucky_charm',
    name: 'Lucky Charm',
    description: 'เพิ่มโอกาส 5★ +1% ใน 10 pulls ถัดไป',
    cost: 1000,
    costType: 'stardust',
    type: 'luck_boost',
    pulls: 10,
    icon: '🍀',
    stock: -1,
    createdAt: now,
    updatedAt: now,
  },
  {
    id: 'frame_neon_blue',
    name: 'Neon Blue Frame',
    description: 'กรอบโปรไฟล์สีน้ำเงินนีออน',
    cost: 150,
    costType: 'stardust',
    type: 'profile_frame',
    frameId: 'neon_blue',
    icon: '🖼️',
    stock: -1,
    createdAt: now,
    updatedAt: now,
  },
  {
    id: 'frame_neon_pink',
    name: 'Neon Pink Frame',
    description: 'กรอบโปรไฟล์สีชมพูนีออน',
    cost: 150,
    costType: 'stardust',
    type: 'profile_frame',
    frameId: 'neon_pink',
    icon: '🖼️',
    stock: -1,
    createdAt: now,
    updatedAt: now,
  },
  {
    id: 'frame_gold',
    name: 'Gold Frame',
    description: 'กรอบโปรไฟล์สีทอง',
    cost: 500,
    costType: 'stardust',
    type: 'profile_frame',
    frameId: 'gold',
    icon: '🖼️',
    stock: -1,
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

  console.log('Seeding shop_items collection...\n')

  for (const item of SHOP_ITEMS) {
    const { id, ...data } = item
    await setDoc(doc(db, 'shop_items', id), data)
    console.log(`  ✓ ${item.type.toUpperCase().padEnd(20)} ${item.name} (${item.cost} ${item.costType})`)
  }

  console.log(`\nDone! Seeded ${SHOP_ITEMS.length} shop items.`)
  process.exit(0)
}

run().catch((e) => {
  console.error('Seed failed:', e)
  process.exit(1)
})
