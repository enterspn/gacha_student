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

const charactersSeed = [
  // Football - World Class Strikers
  { id: 'fb_messi', name: 'Lionel Messi', rarity: 5, theme: 'football', imageUrl: '/images/football/messi.png' },
  { id: 'fb_ronaldo', name: 'Cristiano Ronaldo', rarity: 5, theme: 'football', imageUrl: '/images/football/ronaldo.png' },
  { id: 'fb_mbappe', name: 'Kylian Mbappé', rarity: 5, theme: 'football', imageUrl: '/images/football/mbappe.png' },
  { id: 'fb_haaland', name: 'Erling Haaland', rarity: 5, theme: 'football', imageUrl: '/images/football/haaland.png' },
  { id: 'fb_neymar', name: 'Neymar Jr', rarity: 4, theme: 'football', imageUrl: '/images/football/neymar.png' },
  { id: 'fb_salah', name: 'Mohamed Salah', rarity: 4, theme: 'football', imageUrl: '/images/football/salah.png' },
  { id: 'fb_kane', name: 'Harry Kane', rarity: 4, theme: 'football', imageUrl: '/images/football/kane.png' },
  { id: 'fb_lewandowski', name: 'Robert Lewandowski', rarity: 4, theme: 'football', imageUrl: '/images/football/lewandowski.png' },
  { id: 'fb_benzema', name: 'Karim Benzema', rarity: 4, theme: 'football', imageUrl: '/images/football/benzema.png' },
  { id: 'fb_debruyne', name: 'Kevin De Bruyne', rarity: 4, theme: 'football', imageUrl: '/images/football/debruyne.png' },
  { id: 'fb_modric', name: 'Luka Modrić', rarity: 3, theme: 'football', imageUrl: '/images/football/modric.png' },
  { id: 'fb_courtois', name: 'Thibaut Courtois', rarity: 3, theme: 'football', imageUrl: '/images/football/courtois.png' },
  { id: 'fb_vinijr', name: 'Vinícius Jr', rarity: 3, theme: 'football', imageUrl: '/images/football/vinijr.png' },
  { id: 'fb_bellingham', name: 'Jude Bellingham', rarity: 3, theme: 'football', imageUrl: '/images/football/bellingham.png' },
  { id: 'an_naruto', name: 'Naruto Uzumaki', rarity: 5, theme: 'anime', imageUrl: '/images/anime/naruto.png' },
  { id: 'an_goku', name: 'Son Goku', rarity: 5, theme: 'anime', imageUrl: '/images/anime/goku.png' },
  { id: 'an_luffy', name: 'Monkey D. Luffy', rarity: 5, theme: 'anime', imageUrl: '/images/anime/luffy.png' },
  { id: 'an_ichigo', name: 'Ichigo Kurosaki', rarity: 5, theme: 'anime', imageUrl: '/images/anime/ichigo.png' },
  { id: 'an_edward', name: 'Edward Elric', rarity: 4, theme: 'anime', imageUrl: '/images/anime/edward.png' },
  { id: 'an_light', name: 'Light Yagami', rarity: 4, theme: 'anime', imageUrl: '/images/anime/light.png' },
  { id: 'an_eren', name: 'Eren Yeager', rarity: 4, theme: 'anime', imageUrl: '/images/anime/eren.png' },
  { id: 'an_midoriya', name: 'Izuku Midoriya', rarity: 4, theme: 'anime', imageUrl: '/images/anime/midoriya.png' },
  { id: 'an_tanjiro', name: 'Tanjiro Kamado', rarity: 4, theme: 'anime', imageUrl: '/images/anime/tanjiro.png' },
  { id: 'an_saitama', name: 'Saitama', rarity: 4, theme: 'anime', imageUrl: '/images/anime/saitama.png' },
  { id: 'an_lelouch', name: 'Lelouch vi Britannia', rarity: 3, theme: 'anime', imageUrl: '/images/anime/lelouch.png' },
  { id: 'an_spike', name: 'Spike Spiegel', rarity: 3, theme: 'anime', imageUrl: '/images/anime/spike.png' },
  { id: 'an_asta', name: 'Asta', rarity: 3, theme: 'anime', imageUrl: '/images/anime/asta.png' },
  { id: 'an_gon', name: 'Gon Freecss', rarity: 3, theme: 'anime', imageUrl: '/images/anime/gon.png' },
  { id: 'fam_einstein', name: 'Albert Einstein', rarity: 5, theme: 'famous', imageUrl: '/images/famous/einstein.png' },
  { id: 'fam_tesla', name: 'Nikola Tesla', rarity: 5, theme: 'famous', imageUrl: '/images/famous/tesla.png' },
  { id: 'fam_davinci', name: 'Leonardo da Vinci', rarity: 5, theme: 'famous', imageUrl: '/images/famous/davinci.png' },
  { id: 'fam_newton', name: 'Isaac Newton', rarity: 5, theme: 'famous', imageUrl: '/images/famous/newton.png' },
  { id: 'fam_shakespeare', name: 'William Shakespeare', rarity: 4, theme: 'famous', imageUrl: '/images/famous/shakespeare.png' },
  { id: 'fam_mozart', name: 'Wolfgang Mozart', rarity: 4, theme: 'famous', imageUrl: '/images/famous/mozart.png' },
  { id: 'fam_curie', name: 'Marie Curie', rarity: 4, theme: 'famous', imageUrl: '/images/famous/curie.png' },
  { id: 'fam_galileo', name: 'Galileo Galilei', rarity: 4, theme: 'famous', imageUrl: '/images/famous/galileo.png' },
  { id: 'fam_turing', name: 'Alan Turing', rarity: 4, theme: 'famous', imageUrl: '/images/famous/turing.png' },
  { id: 'fam_hawking', name: 'Stephen Hawking', rarity: 4, theme: 'famous', imageUrl: '/images/famous/hawking.png' },
  { id: 'fam_edison', name: 'Thomas Edison', rarity: 3, theme: 'famous', imageUrl: '/images/famous/edison.png' },
  { id: 'fam_darwin', name: 'Charles Darwin', rarity: 3, theme: 'famous', imageUrl: '/images/famous/darwin.png' },
  { id: 'fam_beethoven', name: 'Ludwig van Beethoven', rarity: 3, theme: 'famous', imageUrl: '/images/famous/beethoven.png' },
  { id: 'fam_cleopatra', name: 'Cleopatra', rarity: 3, theme: 'famous', imageUrl: '/images/famous/cleopatra.png' },
]

async function run() {
  if (!process.env.VITE_FIREBASE_API_KEY || !process.env.VITE_FIREBASE_PROJECT_ID) {
    console.error('Set VITE_FIREBASE_* env vars (or .env file). See .env.example')
    process.exit(1)
  }
  const app = initializeApp(firebaseConfig)
  const db = getFirestore(app)
  for (const c of charactersSeed) {
    await setDoc(doc(db, 'characters', c.id), {
      name: c.name,
      rarity: c.rarity,
      theme: c.theme,
      imageUrl: c.imageUrl,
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
