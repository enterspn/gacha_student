/**
 * ยศ (Titles) — ปลดล็อกจากความสำเร็จ / สถิติ แล้วเลือกแสดงบนโปรไฟล์
 * unlockType: 'default' | 'achievement' | 'pulls' | 'collect_rarity' | 'login_streak'
 */

export const TITLES = [
  { id: 'beginner', name: 'ผู้เริ่มต้น', unlockType: 'default' },
  { id: 'collector_10', name: 'นักสะสมตัวละคร', unlockType: 'pulls', unlockValue: 10 },
  { id: 'collector_50', name: 'นักสะสมมือใหม่', unlockType: 'pulls', unlockValue: 50 },
  { id: 'lucky_4', name: 'ผู้โชคดี', unlockType: 'collect_rarity', unlockValue: { rarity: 4, count: 1 } },
  { id: 'legend_seeker', name: 'ผู้แสวงหาตำนาน', unlockType: 'collect_rarity', unlockValue: { rarity: 5, count: 1 } },
  { id: 'dedicated', name: 'ผู้ไม่ย่อท้อ', unlockType: 'login_streak', unlockValue: 7 },
  { id: 'veteran', name: 'มือเก๋า', unlockType: 'pulls', unlockValue: 200 },
  { id: 'top_spender', name: 'เจ้าแห่งการสุ่ม', unlockType: 'pulls', unlockValue: 500 },
]

/**
 * Check which title IDs are unlocked for a student profile
 * @param {object} profile - Full profile from getStudentProfile (has stats, achievements, etc.)
 * @returns {string[]} - Array of unlocked title IDs
 */
export function getUnlockedTitleIds(profile) {
  const stats = profile?.stats || {}
  const earnedAchievements = new Set(profile?.achievements?.earned || [])
  const totalPulls = stats.totalPulls ?? 0
  const r3 = stats.rarityCounts?.[3] ?? 0
  const r4 = stats.rarityCounts?.[4] ?? 0
  const r5 = stats.rarityCounts?.[5] ?? 0
  const loginStreak = stats.loginStreak ?? 0

  return TITLES.filter((t) => {
    if (t.unlockType === 'default') return true
    if (t.unlockType === 'pulls') return totalPulls >= (t.unlockValue || 0)
    if (t.unlockType === 'collect_rarity') {
      const { rarity, count } = t.unlockValue || {}
      const n = rarity === 3 ? r3 : rarity === 4 ? r4 : r5
      return n >= (count || 1)
    }
    if (t.unlockType === 'login_streak') return loginStreak >= (t.unlockValue || 0)
    if (t.unlockType === 'achievement') return earnedAchievements.has(t.unlockValue)
    return false
  }).map((t) => t.id)
}

export function getTitleById(id) {
  return TITLES.find((t) => t.id === id) || null
}
