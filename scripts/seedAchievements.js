// Seed script for achievements collection
// Run with: node scripts/seedAchievements.js

import { initializeApp, cert } from 'firebase-admin/app'
import { getFirestore } from 'firebase-admin/firestore'
import serviceAccount from '../serviceAccountKey.json' assert { type: 'json' }

// Initialize Firebase Admin
initializeApp({
  credential: cert(serviceAccount)
})

const db = getFirestore()
const ACHIEVEMENTS_COLLECTION = 'achievements'

// Comprehensive achievement data based on design document
const achievements = [
  // === COLLECTION ACHIEVEMENTS ===
  
  // 3★ Collection - Bronze tier
  {
    id: 'collect_3star_1',
    name: 'First Steps',
    description: 'Collect your first 3★ character',
    category: 'collection',
    icon: '🌟',
    tier: 'bronze',
    requirementType: 'collect_rarity',
    requirementValue: { rarity: 3, count: 1 },
    rewardType: 'stardust',
    rewardValue: 10,
    isActive: true,
    sortOrder: 1
  },
  {
    id: 'collect_3star_5',
    name: 'Building the Team',
    description: 'Collect 5 3★ characters',
    category: 'collection',
    icon: '📦',
    tier: 'bronze',
    requirementType: 'collect_rarity',
    requirementValue: { rarity: 3, count: 5 },
    rewardType: 'stardust',
    rewardValue: 25,
    isActive: true,
    sortOrder: 2
  },
  {
    id: 'collect_3star_10',
    name: 'Growing Collection',
    description: 'Collect 10 3★ characters',
    category: 'collection',
    icon: '📚',
    tier: 'silver',
    requirementType: 'collect_rarity',
    requirementValue: { rarity: 3, count: 10 },
    rewardType: 'stardust',
    rewardValue: 50,
    isActive: true,
    sortOrder: 3
  },
  {
    id: 'collect_3star_25',
    name: '3★ Enthusiast',
    description: 'Collect 25 3★ characters',
    category: 'collection',
    icon: '🏅',
    tier: 'silver',
    requirementType: 'collect_rarity',
    requirementValue: { rarity: 3, count: 25 },
    rewardType: 'stardust',
    rewardValue: 100,
    isActive: true,
    sortOrder: 4
  },
  {
    id: 'collect_3star_all',
    name: 'Complete 3★ Collection',
    description: 'Collect all 3★ characters',
    category: 'collection',
    icon: '👑',
    tier: 'gold',
    requirementType: 'collect_rarity',
    requirementValue: { rarity: 3, count: 50 },
    rewardType: 'points',
    rewardValue: 500,
    isActive: true,
    sortOrder: 5
  },

  // 4★ Collection - Silver/Gold tier
  {
    id: 'collect_4star_1',
    name: 'Lucky Find',
    description: 'Collect your first 4★ character',
    category: 'collection',
    icon: '✨',
    tier: 'silver',
    requirementType: 'collect_rarity',
    requirementValue: { rarity: 4, count: 1 },
    rewardType: 'stardust',
    rewardValue: 50,
    isActive: true,
    sortOrder: 10
  },
  {
    id: 'collect_4star_3',
    name: 'Rare Hunter',
    description: 'Collect 3 4★ characters',
    category: 'collection',
    icon: '⭐',
    tier: 'silver',
    requirementType: 'collect_rarity',
    requirementValue: { rarity: 4, count: 3 },
    rewardType: 'stardust',
    rewardValue: 100,
    isActive: true,
    sortOrder: 11
  },
  {
    id: 'collect_4star_5',
    name: 'Rising Star',
    description: 'Collect 5 4★ characters',
    category: 'collection',
    icon: '💎',
    tier: 'gold',
    requirementType: 'collect_rarity',
    requirementValue: { rarity: 4, count: 5 },
    rewardType: 'stardust',
    rewardValue: 200,
    isActive: true,
    sortOrder: 12
  },
  {
    id: 'collect_4star_all',
    name: 'Complete 4★ Collection',
    description: 'Collect all 4★ characters',
    category: 'collection',
    icon: '👑',
    tier: 'platinum',
    requirementType: 'collect_rarity',
    requirementValue: { rarity: 4, count: 10 },
    rewardType: 'ticket',
    rewardValue: 1,
    rewardItem: 'guaranteed_4star_ticket',
    isActive: true,
    sortOrder: 13
  },

  // 5★ Collection - Gold/Platinum tier
  {
    id: 'collect_5star_1',
    name: 'Legendary Discovery',
    description: 'Collect your first 5★ character',
    category: 'collection',
    icon: '🌟',
    tier: 'gold',
    requirementType: 'collect_rarity',
    requirementValue: { rarity: 5, count: 1 },
    rewardType: 'stardust',
    rewardValue: 200,
    isActive: true,
    sortOrder: 20
  },
  {
    id: 'collect_5star_3',
    name: 'Hall of Famer',
    description: 'Collect 3 5★ characters',
    category: 'collection',
    icon: '🏆',
    tier: 'gold',
    requirementType: 'collect_rarity',
    requirementValue: { rarity: 5, count: 3 },
    rewardType: 'points',
    rewardValue: 1000,
    isActive: true,
    sortOrder: 21
  },
  {
    id: 'collect_5star_6',
    name: 'Legend Collector',
    description: 'Collect 6 5★ characters',
    category: 'collection',
    icon: '🏅',
    tier: 'platinum',
    requirementType: 'collect_rarity',
    requirementValue: { rarity: 5, count: 6 },
    rewardType: 'points',
    rewardValue: 2000,
    isActive: true,
    sortOrder: 22
  },
  {
    id: 'collect_5star_all',
    name: 'Legend Master',
    description: 'Collect all 5★ characters',
    category: 'collection',
    icon: '👑',
    tier: 'platinum',
    requirementType: 'collect_rarity',
    requirementValue: { rarity: 5, count: 8 },
    rewardType: 'ticket',
    rewardValue: 1,
    rewardItem: 'guaranteed_5star_ticket',
    isActive: true,
    sortOrder: 23
  },

  // Theme Collection achievements
  {
    id: 'theme_football_3star',
    name: 'Football Expert',
    description: 'Collect all 3★ football characters',
    category: 'collection',
    icon: '⚽',
    tier: 'gold',
    requirementType: 'collect_theme',
    requirementValue: { theme: 'football', rarity: 3 },
    rewardType: 'points',
    rewardValue: 300,
    isActive: true,
    sortOrder: 30
  },
  {
    id: 'theme_anime_3star',
    name: 'Anime Fan',
    description: 'Collect all 3★ anime characters',
    category: 'collection',
    icon: '🎌',
    tier: 'gold',
    requirementType: 'collect_theme',
    requirementValue: { theme: 'anime', rarity: 3 },
    rewardType: 'points',
    rewardValue: 300,
    isActive: true,
    sortOrder: 31
  },
  {
    id: 'theme_famous_3star',
    name: 'History Buff',
    description: 'Collect all 3★ famous characters',
    category: 'collection',
    icon: '📜',
    tier: 'gold',
    requirementType: 'collect_theme',
    requirementValue: { theme: 'famous', rarity: 3 },
    rewardType: 'points',
    rewardValue: 300,
    isActive: true,
    sortOrder: 32
  },

  // === PULL ACHIEVEMENTS ===

  {
    id: 'pull_1',
    name: 'First Pull',
    description: 'Perform your first gacha pull',
    category: 'pull',
    icon: '🎰',
    tier: 'bronze',
    requirementType: 'total_pulls',
    requirementValue: { count: 1 },
    rewardType: 'stardust',
    rewardValue: 10,
    isActive: true,
    sortOrder: 100
  },
  {
    id: 'pull_10',
    name: 'Getting Started',
    description: 'Perform 10 gacha pulls',
    category: 'pull',
    icon: '🎰',
    tier: 'bronze',
    requirementType: 'total_pulls',
    requirementValue: { count: 10 },
    rewardType: 'stardust',
    rewardValue: 25,
    isActive: true,
    sortOrder: 101
  },
  {
    id: 'pull_50',
    name: 'Dedicated Summoner',
    description: 'Perform 50 gacha pulls',
    category: 'pull',
    icon: '🎰',
    tier: 'silver',
    requirementType: 'total_pulls',
    requirementValue: { count: 50 },
    rewardType: 'stardust',
    rewardValue: 100,
    isActive: true,
    sortOrder: 102
  },
  {
    id: 'pull_100',
    name: 'Gacha Master',
    description: 'Perform 100 gacha pulls',
    category: 'pull',
    icon: '🎰',
    tier: 'gold',
    requirementType: 'total_pulls',
    requirementValue: { count: 100 },
    rewardType: 'stardust',
    rewardValue: 250,
    isActive: true,
    sortOrder: 103
  },
  {
    id: 'pull_250',
    name: 'Summoning Pro',
    description: 'Perform 250 gacha pulls',
    category: 'pull',
    icon: '🎰',
    tier: 'gold',
    requirementType: 'total_pulls',
    requirementValue: { count: 250 },
    rewardType: 'ticket',
    rewardValue: 1,
    rewardItem: 'guaranteed_4star_ticket',
    isActive: true,
    sortOrder: 104
  },
  {
    id: 'pull_500',
    name: 'Legendary Puller',
    description: 'Perform 500 gacha pulls',
    category: 'pull',
    icon: '🎰',
    tier: 'platinum',
    requirementType: 'total_pulls',
    requirementValue: { count: 500 },
    rewardType: 'ticket',
    rewardValue: 1,
    rewardItem: 'guaranteed_5star_ticket',
    isActive: true,
    sortOrder: 105
  },

  // First 5★ pull achievement
  {
    id: 'first_5star',
    name: 'Lucky Star',
    description: 'Get your first 5★ character',
    category: 'pull',
    icon: '⭐',
    tier: 'gold',
    requirementType: 'first_5star',
    requirementValue: {},
    rewardType: 'stardust',
    rewardValue: 100,
    isActive: true,
    sortOrder: 110
  },

  // === TIME/LOGIN ACHIEVEMENTS ===

  {
    id: 'login_1',
    name: 'First Steps',
    description: 'Log in for the first time',
    category: 'time',
    icon: '👋',
    tier: 'bronze',
    requirementType: 'login_days',
    requirementValue: { count: 1 },
    rewardType: 'stardust',
    rewardValue: 10,
    isActive: true,
    sortOrder: 200
  },
  {
    id: 'login_7',
    name: 'Consistent Player',
    description: 'Log in 7 days in a row',
    category: 'time',
    icon: '🔥',
    tier: 'silver',
    requirementType: 'login_days',
    requirementValue: { count: 7 },
    rewardType: 'stardust',
    rewardValue: 100,
    isActive: true,
    sortOrder: 201
  },
  {
    id: 'login_14',
    name: 'Week Warrior',
    description: 'Log in 14 days in a row',
    category: 'time',
    icon: '🔥',
    tier: 'gold',
    requirementType: 'login_days',
    requirementValue: { count: 14 },
    rewardType: 'ticket',
    rewardValue: 1,
    rewardItem: 'guaranteed_4star_ticket',
    isActive: true,
    sortOrder: 202
  },
  {
    id: 'login_30',
    name: 'Monthly Champion',
    description: 'Log in 30 days in a row',
    category: 'time',
    icon: '🔥',
    tier: 'platinum',
    requirementType: 'login_days',
    requirementValue: { count: 30 },
    rewardType: 'ticket',
    rewardValue: 1,
    rewardItem: 'guaranteed_5star_ticket',
    isActive: true,
    sortOrder: 203
  },
  {
    id: 'login_100',
    name: 'Century Club',
    description: 'Log in 100 days in a row',
    category: 'time',
    icon: '💯',
    tier: 'platinum',
    requirementType: 'login_days',
    requirementValue: { count: 100 },
    rewardType: 'points',
    rewardValue: 5000,
    isActive: true,
    sortOrder: 204
  },

  // Early bird achievement (login before 7 AM)
  {
    id: 'early_bird',
    name: 'Early Bird',
    description: 'Log in before 7 AM',
    category: 'time',
    icon: '🐦',
    tier: 'bronze',
    requirementType: 'early_login',
    requirementValue: { hour: 7 },
    rewardType: 'stardust',
    rewardValue: 25,
    isActive: true,
    sortOrder: 210
  },

  // === POINT ACHIEVEMENTS ===

  {
    id: 'points_1000',
    name: 'Point Collector',
    description: 'Earn 1,000 total points',
    category: 'point',
    icon: '💰',
    tier: 'bronze',
    requirementType: 'total_points',
    requirementValue: { count: 1000 },
    rewardType: 'stardust',
    rewardValue: 25,
    isActive: true,
    sortOrder: 300
  },
  {
    id: 'points_5000',
    name: 'Point Millionaire',
    description: 'Earn 5,000 total points',
    category: 'point',
    icon: '💰',
    tier: 'silver',
    requirementType: 'total_points',
    requirementValue: { count: 5000 },
    rewardType: 'stardust',
    rewardValue: 100,
    isActive: true,
    sortOrder: 301
  },
  {
    id: 'points_10000',
    name: 'Point Tycoon',
    description: 'Earn 10,000 total points',
    category: 'point',
    icon: '💰',
    tier: 'gold',
    requirementType: 'total_points',
    requirementValue: { count: 10000 },
    rewardType: 'stardust',
    rewardValue: 250,
    isActive: true,
    sortOrder: 302
  },

  // Points spent achievements
  {
    id: 'points_spent_5000',
    name: 'Big Spender',
    description: 'Spend 5,000 points',
    category: 'point',
    icon: '💸',
    tier: 'silver',
    requirementType: 'points_spent',
    requirementValue: { count: 5000 },
    rewardType: 'stardust',
    rewardValue: 50,
    isActive: true,
    sortOrder: 310
  },
  {
    id: 'points_spent_20000',
    name: 'Whale Status',
    description: 'Spend 20,000 points',
    category: 'point',
    icon: '🐋',
    tier: 'gold',
    requirementType: 'points_spent',
    requirementValue: { count: 20000 },
    rewardType: 'ticket',
    rewardValue: 1,
    rewardItem: 'guaranteed_4star_ticket',
    isActive: true,
    sortOrder: 311
  },
  {
    id: 'points_spent_50000',
    name: 'Ultimate Spender',
    description: 'Spend 50,000 points',
    category: 'point',
    icon: '💎',
    tier: 'platinum',
    requirementType: 'points_spent',
    requirementValue: { count: 50000 },
    rewardType: 'ticket',
    rewardValue: 1,
    rewardItem: 'guaranteed_5star_ticket',
    isActive: true,
    sortOrder: 312
  }
]

async function seedAchievements() {
  console.log('🌱 Seeding achievements...')
  
  const batch = db.batch()
  
  for (const achievement of achievements) {
    const docRef = db.collection(ACHIEVEMENTS_COLLECTION).doc(achievement.id)
    const data = {
      ...achievement,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
    delete data.id // Remove id from data, it's in the doc path
    batch.set(docRef, data)
  }
  
  await batch.commit()
  console.log(`✅ Successfully seeded ${achievements.length} achievements!`)
}

// Run if executed directly
seedAchievements().catch(console.error)
