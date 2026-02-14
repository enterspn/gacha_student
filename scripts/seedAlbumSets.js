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

// Album Sets Definition
const albumSetsSeed = [
  // Football Set - Complete all 14 Football characters
  {
    id: 'set_football_complete',
    name: 'Football Legends',
    description: 'Collect all 14 Football characters',
    theme: 'football',
    rarity: 'mixed',
    characters: [
      'fb_messi',
      'fb_ronaldo',
      'fb_mbappe',
      'fb_haaland',
      'fb_neymar',
      'fb_salah',
      'fb_kane',
      'fb_lewandowski',
      'fb_benzema',
      'fb_debruyne',
      'fb_modric',
      'fb_courtois',
      'fb_vinijr',
      'fb_bellingham',
    ],
    bonus: {
      type: 'stardust',
      value: 500,
      description: '+500 Stardust + "Striker Master" title'
    },
    isActive: true,
  },
  // Anime Set - Complete all 14 Anime characters
  {
    id: 'set_anime_complete',
    name: 'Anime Universe',
    description: 'Collect all 14 Anime characters',
    theme: 'anime',
    rarity: 'mixed',
    characters: [
      'an_naruto',
      'an_goku',
      'an_luffy',
      'an_ichigo',
      'an_edward',
      'an_light',
      'an_eren',
      'an_midoriya',
      'an_tanjiro',
      'an_saitama',
      'an_lelouch',
      'an_spike',
      'an_asta',
      'an_gon',
    ],
    bonus: {
      type: 'stardust',
      value: 500,
      description: '+500 Stardust + "Anime Legend" title'
    },
    isActive: true,
  },
  // Famous Set - Complete all 14 Famous characters
  {
    id: 'set_famous_complete',
    name: 'Historical Masters',
    description: 'Collect all 14 Famous characters',
    theme: 'famous',
    rarity: 'mixed',
    characters: [
      'fam_einstein',
      'fam_tesla',
      'fam_davinci',
      'fam_newton',
      'fam_shakespeare',
      'fam_mozart',
      'fam_curie',
      'fam_galileo',
      'fam_turing',
      'fam_hawking',
      'fam_edison',
      'fam_darwin',
      'fam_beethoven',
      'fam_cleopatra',
    ],
    bonus: {
      type: 'stardust',
      value: 500,
      description: '+500 Stardust + "History Buff" title'
    },
    isActive: true,
  },
  // 5★ Collection - Complete all 12 5★ characters
  {
    id: 'set_5star_complete',
    name: 'Legend Hunter',
    description: 'Collect all 12 ★★★★★ characters',
    theme: 'mixed',
    rarity: 5,
    characters: [
      'fb_messi',
      'fb_ronaldo',
      'fb_mbappe',
      'fb_haaland',
      'an_naruto',
      'an_goku',
      'an_luffy',
      'an_ichigo',
      'fam_einstein',
      'fam_tesla',
      'fam_davinci',
      'fam_newton',
    ],
    bonus: {
      type: 'stardust',
      value: 1000,
      description: '+1000 Stardust + "Legend Hunter" title'
    },
    isActive: true,
  },
  // 4★ Collection - Complete all 18 4★ characters
  {
    id: 'set_4star_complete',
    name: 'Rare Expert',
    description: 'Collect all 18 ★★★★ characters',
    theme: 'mixed',
    rarity: 4,
    characters: [
      'fb_neymar',
      'fb_salah',
      'fb_kane',
      'fb_lewandowski',
      'fb_benzema',
      'fb_debruyne',
      'an_edward',
      'an_light',
      'an_eren',
      'an_midoriya',
      'an_tanjiro',
      'an_saitama',
      'fam_shakespeare',
      'fam_mozart',
      'fam_curie',
      'fam_galileo',
      'fam_turing',
      'fam_hawking',
    ],
    bonus: {
      type: 'stardust',
      value: 750,
      description: '+750 Stardust + "Rare Expert" title'
    },
    isActive: true,
  },
  // Full Collection - Complete all 42 characters
  {
    id: 'set_full_collection',
    name: 'Ultimate Collector',
    description: 'Collect all 42 characters in the game',
    theme: 'mixed',
    rarity: 'mixed',
    characters: [
      // Football (14)
      'fb_messi',
      'fb_ronaldo',
      'fb_mbappe',
      'fb_haaland',
      'fb_neymar',
      'fb_salah',
      'fb_kane',
      'fb_lewandowski',
      'fb_benzema',
      'fb_debruyne',
      'fb_modric',
      'fb_courtois',
      'fb_vinijr',
      'fb_bellingham',
      // Anime (14)
      'an_naruto',
      'an_goku',
      'an_luffy',
      'an_ichigo',
      'an_edward',
      'an_light',
      'an_eren',
      'an_midoriya',
      'an_tanjiro',
      'an_saitama',
      'an_lelouch',
      'an_spike',
      'an_asta',
      'an_gon',
      // Famous (14)
      'fam_einstein',
      'fam_tesla',
      'fam_davinci',
      'fam_newton',
      'fam_shakespeare',
      'fam_mozart',
      'fam_curie',
      'fam_galileo',
      'fam_turing',
      'fam_hawking',
      'fam_edison',
      'fam_darwin',
      'fam_beethoven',
      'fam_cleopatra',
    ],
    bonus: {
      type: 'stardust',
      value: 5000,
      description: '+5000 Stardust + "Ultimate Collector" title'
    },
    isActive: true,
  },
]

async function run() {
  if (!process.env.VITE_FIREBASE_API_KEY || !process.env.VITE_FIREBASE_PROJECT_ID) {
    console.error('Set VITE_FIREBASE_* env vars (or .env file). See .env.example')
    process.exit(1)
  }
  
  const app = initializeApp(firebaseConfig)
  const db = getFirestore(app)
  
  for (const set of albumSetsSeed) {
    await setDoc(doc(db, 'album_sets', set.id), {
      name: set.name,
      description: set.description,
      theme: set.theme,
      rarity: set.rarity,
      characters: set.characters,
      bonus: set.bonus,
      isActive: set.isActive,
      createdAt: new Date().toISOString(),
    })
    console.log(`Added set: ${set.name} (${set.characters.length} characters)`)
  }
  
  console.log('Seed done. Total sets:', albumSetsSeed.length)
  process.exit(0)
}

run().catch((e) => {
  console.error(e)
  process.exit(1)
})
