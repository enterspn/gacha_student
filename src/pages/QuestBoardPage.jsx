import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Trophy, Calendar, Gift, Star, ChevronRight } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import Navbar from '../components/layout/Navbar'
import CyberpunkLayout from '../components/layout/CyberpunkLayout'
import { CyberCard, CyberButton } from '../components/ui/CyberComponents'
import AchievementGrid from '../components/achievement/AchievementGrid'
import QuestBoard from '../components/quest/QuestBoard'
import DailyLoginCalendar from '../components/login/DailyLoginCalendar'
import LoginStreakBadge from '../components/login/LoginStreakBadge'
import { useAuth } from '../contexts/AuthContext'
import { getStudentQuests, getStudentAchievements } from '../firebase/services'

const TABS = [
  { id: 'achievements', label: 'ความสำเร็จ', icon: Trophy },
  { id: 'daily', label: 'ภารกิจรายวัน', icon: Calendar },
  { id: 'weekly', label: 'ภารกิจรายสัปดาห์', icon: Calendar },
  { id: 'onetime', label: 'ภารกิจครั้งเดียว', icon: Gift },
  { id: 'login', label: 'เช็คชื่อรายวัน', icon: Star },
]

export default function QuestBoardPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState('achievements')
  const [questProgress, setQuestProgress] = useState({})
  const [achievementStats, setAchievementStats] = useState({ earned: 0, total: 0 })
  const [showRewardModal, setShowRewardModal] = useState(false)
  const [dailyReward, setDailyReward] = useState(null)
  const [loading, setLoading] = useState(true)

  // Fetch user stats for header
  useEffect(() => {
    if (!user?.id) return

    const fetchStats = async () => {
      try {
        const [quests, achievements] = await Promise.all([
          getStudentQuests(user.id),
          getStudentAchievements(user.id)
        ])

        setQuestProgress(quests)

        // Calculate achievement stats
        const earned = achievements.earned?.length || 0
        // We'd need to fetch total achievements count
        setAchievementStats({ earned, total: earned }) // Placeholder - should fetch total
      } catch (err) {
        console.error('Error fetching stats:', err)
      } finally {
        setLoading(false)
      }
    }

    fetchStats()
  }, [user?.id])

  // Calculate total quest completion
  const totalQuestsCompleted = Object.values(questProgress).filter(
    p => p.isCompleted || p.claimedAt
  ).length

  // Calculate claimable quests
  const claimableQuests = Object.values(questProgress).filter(p => {
    const isCompleted = p.isCompleted || (p.currentValue >= 100)
    return isCompleted && !p.claimedAt
  }).length

  if (!user) {
    return (
      <CyberpunkLayout>
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <p className="text-white/40 font-mono text-sm">กรุณาเข้าสู่ระบบเพื่อดูภารกิจ</p>
          </div>
        </div>
      </CyberpunkLayout>
    )
  }

  return (
    <CyberpunkLayout>
      <Navbar />

      <main className="pt-16 md:pt-24 pb-24 md:pb-12 px-3 sm:px-4 max-w-6xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-3xl font-display font-bold text-white mb-2 uppercase tracking-wider">
            กระดานภารกิจ
          </h1>
          <p className="text-white/40 font-mono text-sm">
            ทำภารกิจให้สำเร็จและรับรางวัลเพื่อพัฒนาตนเอง
          </p>
        </motion.div>

        {/* Stats bar */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {/* Points */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <CyberCard className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-neon-yellow/20 flex items-center justify-center">
                <Star className="w-5 h-5 text-neon-yellow fill-neon-yellow" />
              </div>
              <div>
                <p className="text-2xl font-bold text-white font-mono">{user.points || 0}</p>
                <p className="text-white/40 text-xs uppercase tracking-wider">แต้ม</p>
              </div>
            </CyberCard>
          </motion.div>

          {/* Stardust */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <CyberCard className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-neon-purple/20 flex items-center justify-center">
                <span className="text-xl">✨</span>
              </div>
              <div>
                <p className="text-2xl font-bold text-white font-mono">{user.stardust || 0}</p>
                <p className="text-white/40 text-xs uppercase tracking-wider">เศษดาว</p>
              </div>
            </CyberCard>
          </motion.div>

          {/* Quests Completed */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <CyberCard className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-neon-green/20 flex items-center justify-center">
                <Trophy className="w-5 h-5 text-neon-green" />
              </div>
              <div>
                <p className="text-2xl font-bold text-white font-mono">{totalQuestsCompleted}</p>
                <p className="text-white/40 text-xs uppercase tracking-wider">สำเร็จแล้ว</p>
              </div>
            </CyberCard>
          </motion.div>

          {/* Login Streak */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <CyberCard className="flex items-center gap-3">
              <LoginStreakBadge studentDocId={user.id} />
              <div className="text-left">
                <p className="text-2xl font-bold text-white font-mono">
                  {user.loginStreak?.current || 0}
                </p>
                <p className="text-white/40 text-xs uppercase tracking-wider">ต่อเนื่อง (วัน)</p>
              </div>
            </CyberCard>
          </motion.div>
        </div>

        {/* Main content */}
        <div className="grid lg:grid-cols-4 gap-6">
          {/* Sidebar - Tabs */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5 }}
            className="lg:col-span-1"
          >
            <div className="bg-cyber-dark/40 border border-white/10 rounded-lg p-2 space-y-1">
              {TABS.map((tab, index) => {
                const Icon = tab.icon
                const isActive = activeTab === tab.id
                const showBadge = tab.id === 'daily' && claimableQuests > 0

                return (
                  <motion.button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    whileHover={{ x: 4 }}
                    whileTap={{ scale: 0.98 }}
                    className={`
                      w-full flex items-center gap-3 px-4 py-3 rounded-lg
                      transition-all duration-200
                      ${isActive
                        ? 'bg-neon-blue/20 text-neon-blue border border-neon-blue/30'
                        : 'text-white/60 hover:text-white hover:bg-white/5'
                      }
                    `}
                  >
                    <Icon className="w-5 h-5" />
                    <span className="font-mono text-sm uppercase tracking-wider flex-1 text-left">
                      {tab.label}
                    </span>
                    {showBadge && (
                      <span className="px-2 py-0.5 bg-neon-yellow text-black text-xs font-bold rounded-full">
                        {claimableQuests}
                      </span>
                    )}
                    <ChevronRight className={`w-4 h-4 transition-transform ${isActive ? 'rotate-90' : ''}`} />
                  </motion.button>
                )
              })}
            </div>
          </motion.div>

          {/* Content area */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.6 }}
            className="lg:col-span-3"
          >
            <AnimatePresence mode="wait">
              {activeTab === 'achievements' && (
                <motion.div
                  key="achievements"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                >
                  <AchievementGrid
                    onAchievementClick={(achievement) => {
                      console.log('Achievement clicked:', achievement)
                    }}
                  />
                </motion.div>
              )}

              {['daily', 'weekly', 'onetime'].includes(activeTab) && (
                <motion.div
                  key={activeTab}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                >
                  <QuestBoard />
                </motion.div>
              )}

              {activeTab === 'login' && (
                <motion.div
                  key="login"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                >
                  <DailyLoginCalendar studentDocId={user.id} />
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </div>
      </main>
    </CyberpunkLayout>
  )
}
