/**
 * Seed script — Banner System
 *
 * Creates the 3 default standard banners (matching existing themes) and
 * 1 example limited banner in the Firestore `banners` collection.
 *
 * Usage:
 *   node scripts/seedBanners.js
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

// ── Helper: ISO date N days from now ────────────────────────
function daysFromNow(days) {
  const d = new Date()
  d.setDate(d.getDate() + days)
  return d.toISOString()
}

const now = new Date().toISOString()

// ── Banner seed data ────────────────────────────────────────

const bannersSeed = [
  // ─── Standard Banners (always active, no dates) ───────────
  {
    id: 'banner_football_std',
    name: 'STRIKERS ARENA',
    type: 'standard',
    theme: 'football',
    description: 'SPORT_MODE // FIFA — World-class football legends await!',
    bannerImageUrl: '',
    active: true,
    featuredCharacterIds: [],
    rateUpPercent: 0,
    startDate: null,
    endDate: null,
    costSingle: 160,
    costTen: 1600,
    sortOrder: 1,
    createdAt: now,
    updatedAt: now,
    style: {
      bgGradient: 'from-green-900/80 to-green-500/20',
      borderColor: 'border-green-500',
      glowEffect: 'shadow-[0_0_20px_rgba(34,197,94,0.4)]',
      accentColor: 'text-green-400',
      emoji: '⚽',
    },
  },
  {
    id: 'banner_anime_std',
    name: 'ANIMEVERSE',
    type: 'standard',
    theme: 'anime',
    description: 'ANIME_MODE // OTAKU — Legendary anime heroes unite!',
    bannerImageUrl: '',
    active: true,
    featuredCharacterIds: [],
    rateUpPercent: 0,
    startDate: null,
    endDate: null,
    costSingle: 160,
    costTen: 1600,
    sortOrder: 2,
    createdAt: now,
    updatedAt: now,
    style: {
      bgGradient: 'from-purple-900/80 to-purple-500/20',
      borderColor: 'border-purple-500',
      glowEffect: 'shadow-[0_0_20px_rgba(168,85,247,0.4)]',
      accentColor: 'text-purple-400',
      emoji: '✨',
    },
  },
  {
    id: 'banner_famous_std',
    name: 'HALL OF FAME',
    type: 'standard',
    theme: 'famous',
    description: 'GENIUS_MODE // LEGENDS — History\'s greatest minds!',
    bannerImageUrl: '',
    active: true,
    featuredCharacterIds: [],
    rateUpPercent: 0,
    startDate: null,
    endDate: null,
    costSingle: 160,
    costTen: 1600,
    sortOrder: 3,
    createdAt: now,
    updatedAt: now,
    style: {
      bgGradient: 'from-amber-900/80 to-amber-500/20',
      borderColor: 'border-amber-500',
      glowEffect: 'shadow-[0_0_20px_rgba(234,179,8,0.4)]',
      accentColor: 'text-amber-400',
      emoji: '🏆',
    },
  },

  // ─── Example Limited Banner ───────────────────────────────
  {
    id: 'banner_legendary_showdown',
    name: 'LEGENDARY SHOWDOWN',
    type: 'limited',
    theme: 'famous',
    description: 'LIMITED_EVENT // CLASH — Einstein & Tesla face off! Rate-up for legendary scientists!',
    bannerImageUrl: '',
    active: true,
    featuredCharacterIds: ['fam_einstein', 'fam_tesla'],
    rateUpPercent: 50,
    startDate: now,
    endDate: daysFromNow(30),
    costSingle: 160,
    costTen: 1600,
    sortOrder: 10,
    createdAt: now,
    updatedAt: now,
    style: {
      bgGradient: 'from-red-900/80 to-red-500/20',
      borderColor: 'border-red-500',
      glowEffect: 'shadow-[0_0_20px_rgba(239,68,68,0.4)]',
      accentColor: 'text-red-400',
      emoji: '⚡',
    },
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

  console.log('Seeding banners collection...\n')

  for (const banner of bannersSeed) {
    const { id, ...data } = banner
    await setDoc(doc(db, 'banners', id), data)
    console.log(`  ✓ ${banner.type.toUpperCase().padEnd(8)} ${banner.name} (${id})`)
  }

  console.log(`\nDone! Seeded ${bannersSeed.length} banners.`)
  process.exit(0)
}

run().catch((e) => {
  console.error('Seed failed:', e)
  process.exit(1)
})
