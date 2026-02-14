// Seed script for quests collection
// Run with: node scripts/seedQuests.js

import { initializeApp, cert } from 'firebase-admin/app'
import { getFirestore } from 'firebase-admin/firestore'
import serviceAccount from '../serviceAccountKey.json' assert { type: 'json' }

// Initialize Firebase Admin
initializeApp({
  credential: cert(serviceAccount)
})

const db = getFirestore()
const QUESTS_COLLECTION = 'quests'

// Comprehensive quest data based on design document
const quests = [
  // === DAILY QUESTS ===

  {
    id: 'daily_login',
    name: 'Good Morning',
    description: 'Log in to Classroom Legends',
    type: 'daily',
    requirementType: 'login',
    requirementValue: { count: 1 },
    rewardType: 'points',
    rewardValue: 50,
    isActive: true,
    isClaimable: true, // Auto-claim on login
    sortOrder: 1
  },
  {
    id: 'daily_pull_once',
    name: 'Test Your Luck',
    description: 'Perform 1 gacha pull',
    type: 'daily',
    requirementType: 'pull',
    requirementValue: { count: 1 },
    rewardType: 'stardust',
    rewardValue: 25,
    isActive: true,
    isClaimable: false,
    sortOrder: 2
  },
  {
    id: 'daily_pull_ten',
    name: 'Double Fortune',
    description: 'Perform a 10-pull',
    type: 'daily',
    requirementType: 'pull_ten',
    requirementValue: { count: 1 },
    rewardType: 'stardust',
    rewardValue: 100,
    isActive: true,
    isClaimable: false,
    sortOrder: 3
  },
  {
    id: 'daily_lucky_pull',
    name: 'Lucky Day',
    description: 'Obtain a 4★ or higher character',
    type: 'daily',
    requirementType: 'collect_rarity',
    requirementValue: { rarity: 4, count: 1 },
    rewardType: 'stardust',
    rewardValue: 75,
    isActive: true,
    isClaimable: false,
    sortOrder: 4
  },
  {
    id: 'daily_practice',
    name: 'Practice Mode',
    description: 'Earn 100 points from any activity',
    type: 'daily',
    requirementType: 'earn_points',
    requirementValue: { count: 100 },
    rewardType: 'points',
    rewardValue: 100,
    isActive: true,
    isClaimable: false,
    sortOrder: 5
  },
  {
    id: 'daily_quick_draw',
    name: 'Quick Draw',
    description: 'Pull 5 times today',
    type: 'daily',
    requirementType: 'pull',
    requirementValue: { count: 5 },
    rewardType: 'points',
    rewardValue: 30,
    isActive: true,
    isClaimable: false,
    sortOrder: 6
  },

  // === WEEKLY QUESTS ===

  {
    id: 'weekly_collector',
    name: 'Collector Week',
    description: 'Collect 5 characters of any rarity',
    type: 'weekly',
    requirementType: 'collect_characters',
    requirementValue: { count: 5 },
    rewardType: 'ticket',
    rewardValue: 1,
    rewardItem: 'guaranteed_4star_ticket',
    isActive: true,
    isClaimable: false,
    sortOrder: 1
  },
  {
    id: 'weekly_pull_party',
    name: 'Pull Party',
    description: 'Perform 10 gacha pulls this week',
    type: 'weekly',
    requirementType: 'pull',
    requirementValue: { count: 10 },
    rewardType: 'stardust',
    rewardValue: 200,
    isActive: true,
    isClaimable: false,
    sortOrder: 2
  },
  {
    id: 'weekly_high_roller',
    name: 'High Roller',
    description: 'Earn 1,000 points this week',
    type: 'weekly',
    requirementType: 'earn_points',
    requirementValue: { count: 1000 },
    rewardType: 'points',
    rewardValue: 500,
    isActive: true,
    isClaimable: false,
    sortOrder: 3
  },
  {
    id: 'weekly_streak',
    name: 'Streak Master',
    description: 'Log in 5 days this week',
    type: 'weekly',
    requirementType: 'login_days',
    requirementValue: { count: 5 },
    rewardType: 'stardust',
    rewardValue: 150,
    isActive: true,
    isClaimable: false,
    sortOrder: 4
  },
  {
    id: 'weekly_weekend_warrior',
    name: 'Weekend Warrior',
    description: 'Pull 20 times this week',
    type: 'weekly',
    requirementType: 'pull',
    requirementValue: { count: 20 },
    rewardType: 'points',
    rewardValue: 200,
    rewardType2: 'stardust',
    rewardValue2: 50,
    isActive: true,
    isClaimable: false,
    sortOrder: 5
  },
  {
    id: 'weekly_lucky_week',
    name: 'Lucky Week',
    description: 'Get 2 5★ characters this week',
    type: 'weekly',
    requirementType: 'collect_rarity',
    requirementValue: { rarity: 5, count: 2 },
    rewardType: 'points',
    rewardValue: 500,
    isActive: true,
    isClaimable: false,
    sortOrder: 6
  },

  // === ONE-TIME QUESTS ===

  {
    id: 'onetime_welcome',
    name: 'Welcome!',
    description: 'Register your account',
    type: 'onetime',
    requirementType: 'register',
    requirementValue: { count: 1 },
    rewardType: 'stardust',
    rewardValue: 100,
    isActive: true,
    isClaimable: false,
    sortOrder: 1
  },
  {
    id: 'onetime_first_summon',
    name: 'First Summon',
    description: 'Perform your first gacha pull',
    type: 'onetime',
    requirementType: 'pull',
    requirementValue: { count: 1 },
    rewardType: 'points',
    rewardValue: 50,
    isActive: true,
    isClaimable: false,
    sortOrder: 2
  },
  {
    id: 'onetime_first_4star',
    name: 'First Rare',
    description: 'Obtain your first 4★ character',
    type: 'onetime',
    requirementType: 'collect_rarity',
    requirementValue: { rarity: 4, count: 1 },
    rewardType: 'stardust',
    rewardValue: 50,
    isActive: true,
    isClaimable: false,
    sortOrder: 3
  },
  {
    id: 'onetime_first_5star',
    name: 'First Legend',
    description: 'Obtain your first 5★ character',
    type: 'onetime',
    requirementType: 'collect_rarity',
    requirementValue: { rarity: 5, count: 1 },
    rewardType: 'ticket',
    rewardValue: 1,
    rewardItem: 'guaranteed_5star_ticket',
    isActive: true,
    isClaimable: false,
    sortOrder: 4
  },
  {
    id: 'onetime_team_builder',
    name: 'Team Builder',
    description: 'Collect 10 different characters',
    type: 'onetime',
    requirementType: 'collect_characters',
    requirementValue: { count: 10 },
    rewardType: 'stardust',
    rewardValue: 200,
    isActive: true,
    isClaimable: false,
    sortOrder: 5
  },
  {
    id: 'onetime_halfway',
    name: 'Halfway There',
    description: 'Collect 21 characters (half of all)',
    type: 'onetime',
    requirementType: 'collect_characters',
    requirementValue: { count: 21 },
    rewardType: 'points',
    rewardValue: 300,
    isActive: true,
    isClaimable: false,
    sortOrder: 6
  },
  {
    id: 'onetime_century',
    name: 'Century Club',
    description: 'Reach 100 total pulls',
    type: 'onetime',
    requirementType: 'total_pulls',
    requirementValue: { count: 100 },
    rewardType: 'ticket',
    rewardValue: 1,
    rewardItem: 'guaranteed_4star_ticket',
    isActive: true,
    isClaimable: false,
    sortOrder: 7
  },
  {
    id: 'onetime_complete_10',
    name: 'Collector',
    description: 'Collect 10 characters',
    type: 'onetime',
    requirementType: 'collect_characters',
    requirementValue: { count: 10 },
    rewardType: 'points',
    rewardValue: 150,
    isActive: true,
    isClaimable: false,
    sortOrder: 8
  },
  {
    id: 'onetime_3star_hunter',
    name: 'Rookie Collector',
    description: 'Collect all 3★ characters',
    type: 'onetime',
    requirementType: 'collect_rarity',
    requirementValue: { rarity: 3, count: 50 },
    rewardType: 'points',
    rewardValue: 500,
    isActive: true,
    isClaimable: false,
    sortOrder: 9
  },
  {
    id: 'onetime_complete_collection',
    name: 'Master Collector',
    description: 'Collect all 42 characters',
    type: 'onetime',
    requirementType: 'collect_characters',
    requirementValue: { count: 42 },
    rewardType: 'ticket',
    rewardValue: 1,
    rewardItem: 'guaranteed_5star_ticket',
    isActive: true,
    isClaimable: false,
    sortOrder: 10
  }
]

async function seedQuests() {
  console.log('🌱 Seeding quests...')
  
  const batch = db.batch()
  
  for (const quest of quests) {
    const docRef = db.collection(QUESTS_COLLECTION).doc(quest.id)
    const data = {
      ...quest,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
    delete data.id // Remove id from data, it's in the doc path
    batch.set(docRef, data)
  }
  
  await batch.commit()
  console.log(`✅ Successfully seeded ${quests.length} quests!`)
}

// Run if executed directly
seedQuests().catch(console.error)
