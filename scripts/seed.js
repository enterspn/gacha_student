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

// Default abilities by rarity (5★ = most powerful)
const abilityByRarity = (r, name) => {
  if (r === 5) return { ability_name: 'ช่วยชีวิต', ability_description: 'ขอยกเว้นการสุ่มตอบในชั้นเรียน หรือขอคำใบ้ครั้งเดียวในข้อสอบได้' }
  if (r === 4) return { ability_name: 'เลื่อนส่งงาน', ability_description: 'เลื่อนกำหนดส่งงานหรือการบ้านได้ 1 วัน (ต้องแจ้งครูล่วงหน้า)' }
  return { ability_name: 'แลกของรางวัล', ability_description: 'แลกปากกา/ยางลบหรือของเล็กน้อยจากครูได้ 1 ครั้ง' }
}

const charactersSeed = [
  // Football - World Class Strikers (5★ = most powerful abilities)
  { id: 'fb_messi', name: 'Lionel Messi', rarity: 5, theme: 'football', imageUrl: '/images/football/messi.png', ...abilityByRarity(5), ability_name: 'โกลด์รางวัล', ability_description: 'ขอยกเว้นการสุ่มตอบหรือขอคำใบ้ในข้อสอบได้ 1 ครั้ง (ระดับสูงสุด)' },
  { id: 'fb_ronaldo', name: 'Cristiano Ronaldo', rarity: 5, theme: 'football', imageUrl: '/images/football/ronaldo.png', ...abilityByRarity(5), ability_name: 'แชมป์เลือกคำถาม', ability_description: 'เลือกข้ามคำถามที่ไม่อยากตอบได้ 1 ข้อ หรือขอยกเว้นการสุ่มตอบ' },
  { id: 'fb_mbappe', name: 'Kylian Mbappé', rarity: 5, theme: 'football', imageUrl: '/images/football/mbappe.png', ...abilityByRarity(5) },
  { id: 'fb_haaland', name: 'Erling Haaland', rarity: 5, theme: 'football', imageUrl: '/images/football/haaland.png', ...abilityByRarity(5) },
  { id: 'fb_neymar', name: 'Neymar Jr', rarity: 4, theme: 'football', imageUrl: '/images/football/neymar.png', ...abilityByRarity(4) },
  { id: 'fb_salah', name: 'Mohamed Salah', rarity: 4, theme: 'football', imageUrl: '/images/football/salah.png', ...abilityByRarity(4) },
  { id: 'fb_kane', name: 'Harry Kane', rarity: 4, theme: 'football', imageUrl: '/images/football/kane.png', ...abilityByRarity(4) },
  { id: 'fb_lewandowski', name: 'Robert Lewandowski', rarity: 4, theme: 'football', imageUrl: '/images/football/lewandowski.png', ...abilityByRarity(4) },
  { id: 'fb_benzema', name: 'Karim Benzema', rarity: 4, theme: 'football', imageUrl: '/images/football/benzema.png', ...abilityByRarity(4) },
  { id: 'fb_debruyne', name: 'Kevin De Bruyne', rarity: 4, theme: 'football', imageUrl: '/images/football/debruyne.png', ...abilityByRarity(4) },
  { id: 'fb_modric', name: 'Luka Modrić', rarity: 3, theme: 'football', imageUrl: '/images/football/modric.png', ...abilityByRarity(3) },
  { id: 'fb_courtois', name: 'Thibaut Courtois', rarity: 3, theme: 'football', imageUrl: '/images/football/courtois.png', ...abilityByRarity(3) },
  { id: 'fb_vinijr', name: 'Vinícius Jr', rarity: 3, theme: 'football', imageUrl: '/images/football/vinijr.png', ...abilityByRarity(3) },
  { id: 'fb_bellingham', name: 'Jude Bellingham', rarity: 3, theme: 'football', imageUrl: '/images/football/bellingham.png', ...abilityByRarity(3) },
  { id: 'an_naruto', name: 'Naruto Uzumaki', rarity: 5, theme: 'anime', imageUrl: '/images/anime/naruto.png', ...abilityByRarity(5), ability_name: 'โหมดซุนดะ', ability_description: 'ขอยกเว้นการสุ่มตอบหรือขอคำใบ้ในข้อสอบได้ 1 ครั้ง (พลังสูงสุด)' },
  { id: 'an_goku', name: 'Son Goku', rarity: 5, theme: 'anime', imageUrl: '/images/anime/goku.png', ...abilityByRarity(5) },
  { id: 'an_luffy', name: 'Monkey D. Luffy', rarity: 5, theme: 'anime', imageUrl: '/images/anime/luffy.png', ...abilityByRarity(5) },
  { id: 'an_ichigo', name: 'Ichigo Kurosaki', rarity: 5, theme: 'anime', imageUrl: '/images/anime/ichigo.png', ...abilityByRarity(5) },
  { id: 'an_edward', name: 'Edward Elric', rarity: 4, theme: 'anime', imageUrl: '/images/anime/edward.png', ...abilityByRarity(4) },
  { id: 'an_light', name: 'Light Yagami', rarity: 4, theme: 'anime', imageUrl: '/images/anime/light.png', ...abilityByRarity(4) },
  { id: 'an_eren', name: 'Eren Yeager', rarity: 4, theme: 'anime', imageUrl: '/images/anime/eren.png', ...abilityByRarity(4) },
  { id: 'an_midoriya', name: 'Izuku Midoriya', rarity: 4, theme: 'anime', imageUrl: '/images/anime/midoriya.png', ...abilityByRarity(4) },
  { id: 'an_tanjiro', name: 'Tanjiro Kamado', rarity: 4, theme: 'anime', imageUrl: '/images/anime/tanjiro.png', ...abilityByRarity(4) },
  { id: 'an_saitama', name: 'Saitama', rarity: 4, theme: 'anime', imageUrl: '/images/anime/saitama.png', ...abilityByRarity(4) },
  { id: 'an_lelouch', name: 'Lelouch vi Britannia', rarity: 3, theme: 'anime', imageUrl: '/images/anime/lelouch.png', ...abilityByRarity(3) },
  { id: 'an_spike', name: 'Spike Spiegel', rarity: 3, theme: 'anime', imageUrl: '/images/anime/spike.png', ...abilityByRarity(3) },
  { id: 'an_asta', name: 'Asta', rarity: 3, theme: 'anime', imageUrl: '/images/anime/asta.png', ...abilityByRarity(3) },
  { id: 'an_gon', name: 'Gon Freecss', rarity: 3, theme: 'anime', imageUrl: '/images/anime/gon.png', ...abilityByRarity(3) },
  { id: 'fam_einstein', name: 'Albert Einstein', rarity: 5, theme: 'famous', imageUrl: '/images/famous/einstein.png', ...abilityByRarity(5), ability_name: 'สมองอัจฉริยะ', ability_description: 'ขอยกเว้นการสุ่มตอบหรือขอคำใบ้ในข้อสอบได้ 1 ครั้ง (ระดับสูงสุด)' },
  { id: 'fam_tesla', name: 'Nikola Tesla', rarity: 5, theme: 'famous', imageUrl: '/images/famous/tesla.png', ...abilityByRarity(5) },
  { id: 'fam_davinci', name: 'Leonardo da Vinci', rarity: 5, theme: 'famous', imageUrl: '/images/famous/davinci.png', ...abilityByRarity(5) },
  { id: 'fam_newton', name: 'Isaac Newton', rarity: 5, theme: 'famous', imageUrl: '/images/famous/newton.png', ...abilityByRarity(5) },
  { id: 'fam_shakespeare', name: 'William Shakespeare', rarity: 4, theme: 'famous', imageUrl: '/images/famous/shakespeare.png', ...abilityByRarity(4) },
  { id: 'fam_mozart', name: 'Wolfgang Mozart', rarity: 4, theme: 'famous', imageUrl: '/images/famous/mozart.png', ...abilityByRarity(4) },
  { id: 'fam_curie', name: 'Marie Curie', rarity: 4, theme: 'famous', imageUrl: '/images/famous/curie.png', ...abilityByRarity(4) },
  { id: 'fam_galileo', name: 'Galileo Galilei', rarity: 4, theme: 'famous', imageUrl: '/images/famous/galileo.png', ...abilityByRarity(4) },
  { id: 'fam_turing', name: 'Alan Turing', rarity: 4, theme: 'famous', imageUrl: '/images/famous/turing.png', ...abilityByRarity(4) },
  { id: 'fam_hawking', name: 'Stephen Hawking', rarity: 4, theme: 'famous', imageUrl: '/images/famous/hawking.png', ...abilityByRarity(4) },
  { id: 'fam_edison', name: 'Thomas Edison', rarity: 3, theme: 'famous', imageUrl: '/images/famous/edison.png', ...abilityByRarity(3) },
  { id: 'fam_darwin', name: 'Charles Darwin', rarity: 3, theme: 'famous', imageUrl: '/images/famous/darwin.png', ...abilityByRarity(3) },
  { id: 'fam_beethoven', name: 'Ludwig van Beethoven', rarity: 3, theme: 'famous', imageUrl: '/images/famous/beethoven.png', ...abilityByRarity(3) },
  { id: 'fam_cleopatra', name: 'Cleopatra', rarity: 3, theme: 'famous', imageUrl: '/images/famous/cleopatra.png', ...abilityByRarity(3) },
]

async function run() {
  if (!process.env.VITE_FIREBASE_API_KEY || !process.env.VITE_FIREBASE_PROJECT_ID) {
    console.error('Set VITE_FIREBASE_* env vars (or .env file). See .env.example')
    process.exit(1)
  }
  const app = initializeApp(firebaseConfig)
  const db = getFirestore(app)
  // หลังรัน process-images แล้ว รูปจะอยู่ที่ public/images/characters/[id].webp
  for (const c of charactersSeed) {
    await setDoc(doc(db, 'characters', c.id), {
      name: c.name,
      rarity: c.rarity,
      theme: c.theme,
      imageUrl: `/images/characters/${c.id}.webp`,
      ability_name: c.ability_name || abilityByRarity(c.rarity).ability_name,
      ability_description: c.ability_description || abilityByRarity(c.rarity).ability_description,
    })
    console.log('Added', c.theme, c.name)
  }
  console.log('Seed done. Total:', charactersSeed.length)
  process.exit(0)
}

run().catch((e) => {
  console.error(e)
  process.exit(1)
})
