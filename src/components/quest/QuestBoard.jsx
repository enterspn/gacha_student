import { useState, useEffect, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Clock, CheckCircle, Gift, RefreshCw } from 'lucide-react'
import QuestCard, { QuestCardSkeleton } from './QuestCard'
import { getActiveQuests, getStudentQuests, claimQuestReward } from '../../firebase/services'
import { useAuth } from '../../contexts/AuthContext'
import { CyberButton } from '../ui/CyberComponents'

const QUEST_TYPES = [
  { id: 'daily', label: 'รายวัน', icon: '📅' },
  { id: 'weekly', label: 'รายสัปดาห์', icon: '📆' },
  { id: 'onetime', label: 'ครั้งเดียว', icon: '⭐' },
]

export default function QuestBoard({ onNavigate }) {
  const { user } = useAuth()
  const [quests, setQuests] = useState([])
  const [questProgress, setQuestProgress] = useState({})
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('daily')
  const [claimLoading, setClaimLoading] = useState(false)
  const [resetTime, setResetTime] = useState(null)
  const [error, setError] = useState(null)

  // Fetch quests and progress
  useEffect(() => {
    if (!user?.id) return

    const fetchData = async () => {
      try {
        setLoading(true)
        setError(null)

        const [allQuests, progress] = await Promise.all([
          getAllActiveQuests(),
          getStudentQuests(user.id)
        ])

        setQuests(allQuests)
        setQuestProgress(progress)
      } catch (err) {
        console.error('Error fetching quests:', err)
        setError('ไม่สามารถโหลดภารกิจได้')
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [user?.id])

  // Calculate reset time
  useEffect(() => {
    const calculateResetTime = () => {
      const now = new Date()

      if (activeTab === 'daily') {
        // Reset at midnight tonight
        const tomorrow = new Date(now)
        tomorrow.setHours(24, 0, 0, 0)
        setResetTime(tomorrow)
      } else if (activeTab === 'weekly') {
        // Reset at next Sunday midnight
        const sunday = new Date(now)
        sunday.setDate(sunday.getDate() + (7 - sunday.getDay()))
        sunday.setHours(24, 0, 0, 0)
        setResetTime(sunday)
      } else {
        setResetTime(null)
      }
    }

    calculateResetTime()
    const interval = setInterval(calculateResetTime, 1000)
    return () => clearInterval(interval)
  }, [activeTab])

  // Filter quests by type
  const filteredQuests = useMemo(() => {
    return quests.filter(q => q.type === activeTab)
  }, [quests, activeTab])

  // Calculate stats
  const stats = useMemo(() => {
    const typeQuests = filteredQuests
    let completed = 0
    let claimable = 0
    let total = typeQuests.length

    typeQuests.forEach(quest => {
      const progress = questProgress[quest.id] || {}
      const currentValue = progress.currentValue || 0
      const targetValue = quest.requirementValue?.count || quest.targetValue || 100
      const isCompleted = progress.isCompleted || currentValue >= targetValue
      const isClaimed = progress.claimedAt != null

      if (isCompleted && !isClaimed) {
        claimable++
      }
      if (isCompleted || isClaimed) {
        completed++
      }
    })

    return { completed, claimable, total }
  }, [filteredQuests, questProgress])

  // Format reset time
  const formatResetTime = () => {
    if (!resetTime) return ''

    const now = new Date()
    const diff = resetTime - now

    if (diff <= 0) return 'กำลังรีเซ็ต...'

    const hours = Math.floor(diff / (1000 * 60 * 60))
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
    const seconds = Math.floor((diff % (1000 * 60)) / 1000)

    if (activeTab === 'daily') {
      return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
    } else {
      const days = Math.ceil(diff / (1000 * 60 * 60 * 24))
      return `${days} วัน`
    }
  }

  // Handle claim
  const handleClaim = async (quest) => {
    if (!user?.id || claimLoading) return

    try {
      setClaimLoading(true)
      const reward = {
        type: quest.rewardType,
        value: quest.rewardValue,
        itemId: quest.rewardItem
      }

      await claimQuestReward(user.id, quest.id, reward)

      // Update local progress
      setQuestProgress(prev => ({
        ...prev,
        [quest.id]: {
          ...prev[quest.id],
          claimedAt: new Date().toISOString()
        }
      }))
    } catch (err) {
      console.error('Error claiming quest:', err)
      setError(err.message || 'ไม่สามารถรับรางวัลได้')
    } finally {
      setClaimLoading(false)
    }
  }

  // Claim all
  const handleClaimAll = async () => {
    const claimableQuests = filteredQuests.filter(quest => {
      const progress = questProgress[quest.id] || {}
      const currentValue = progress.currentValue || 0
      const targetValue = quest.requirementValue?.count || quest.targetValue || 100
      const isCompleted = progress.isCompleted || currentValue >= targetValue
      const isClaimed = progress.claimedAt != null
      return isCompleted && !isClaimed && !quest.isClaimable
    })

    for (const quest of claimableQuests) {
      await handleClaim(quest)
    }
  }

  // Check if quest is expired
  const isQuestExpired = (quest) => {
    if (quest.type === 'daily' || quest.type === 'weekly') {
      const progress = questProgress[quest.id] || {}
      const today = new Date().toISOString().split('T')[0]
      return progress.period !== today
    }
    return false
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <div className="text-red-400 font-mono text-sm mb-4">{error}</div>
        <button
          onClick={() => window.location.reload()}
          className="px-4 py-2 bg-white/10 hover:bg-white/20 rounded text-white/60 text-sm transition-colors"
        >
          ลองใหม่อีกครั้ง
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header with stats */}
      <div className="bg-cyber-dark/40 border border-white/10 rounded-lg p-4">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-bold text-white uppercase tracking-wider">
              ภารกิจ{QUEST_TYPES.find(t => t.id === activeTab)?.label}
            </h2>
            <p className="text-white/40 text-sm font-mono">
              สำเร็จแล้ว {stats.completed} / {stats.total}
            </p>
          </div>

          {/* Progress ring */}
          <div className="relative w-16 h-16">
            <svg className="w-full h-full transform -rotate-90">
              <circle
                cx="32"
                cy="32"
                r="28"
                fill="none"
                stroke="rgba(255,255,255,0.1)"
                strokeWidth="4"
              />
              <motion.circle
                cx="32"
                cy="32"
                r="28"
                fill="none"
                stroke="url(#progressGradient)"
                strokeWidth="4"
                strokeLinecap="round"
                initial={{ strokeDashoffset: 176 }}
                animate={{
                  strokeDashoffset: 176 - (176 * stats.completed / Math.max(stats.total, 1))
                }}
                transition={{ duration: 1, ease: 'easeOut' }}
              />
              <defs>
                <linearGradient id="progressGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#00f3ff" />
                  <stop offset="100%" stopColor="#ff00ff" />
                </linearGradient>
              </defs>
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-xs font-mono text-white">
                {Math.round((stats.completed / Math.max(stats.total, 1)) * 100)}%
              </span>
            </div>
          </div>
        </div>

        {/* Reset timer */}
        {(activeTab === 'daily' || activeTab === 'weekly') && (
          <div className="flex items-center gap-2 text-xs font-mono text-white/40">
            <Clock className="w-4 h-4" />
            <span>รีเซ็ตในอีก: </span>
            <span className="text-neon-blue font-bold">{formatResetTime()}</span>
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="flex gap-2">
        {QUEST_TYPES.map((type) => (
          <button
            key={type.id}
            onClick={() => setActiveTab(type.id)}
            className={`
              flex items-center gap-2 px-4 py-2 rounded-lg font-mono text-xs uppercase tracking-wider
              transition-all duration-200
              ${activeTab === type.id
                ? 'bg-neon-blue/20 text-neon-blue border border-neon-blue/30'
                : 'bg-cyber-dark/40 text-white/50 hover:text-white hover:bg-white/5'
              }
            `}
          >
            <span>{type.icon}</span>
            {type.label}
          </button>
        ))}
      </div>

      {/* Quest list */}
      <div className="space-y-4">
        {loading ? (
          // Loading skeletons
          Array.from({ length: 3 }).map((_, i) => (
            <QuestCardSkeleton key={i} />
          ))
        ) : filteredQuests.length > 0 ? (
          filteredQuests.map((quest, index) => (
            <motion.div
              key={quest.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <QuestCard
                quest={quest}
                progress={questProgress[quest.id]}
                onClaim={handleClaim}
                isExpired={isQuestExpired(quest)}
              />
            </motion.div>
          ))
        ) : (
          // Empty state
          <div className="text-center py-12">
            <Gift className="w-12 h-12 text-white/20 mx-auto mb-4" />
            <p className="text-white/40 font-mono text-sm">
              ไม่มีภารกิจ{QUEST_TYPES.find(t => t.id === activeTab)?.label}ที่มีให้ในขณะนี้
            </p>
          </div>
        )}
      </div>

      {/* Claim All button */}
      {stats.claimable > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <CyberButton
            onClick={handleClaimAll}
            disabled={claimLoading}
            className="w-full flex items-center justify-center gap-2"
          >
            {claimLoading ? (
              <>
                <div className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full animate-spin" />
                กำลังรับรางวัล...
              </>
            ) : (
              <>
                <Gift className="w-4 h-4" />
                รับรางวัลทั้งหมด ({stats.claimable})
              </>
            )}
          </CyberButton>
        </motion.div>
      )}
    </div>
  )
}

// Helper function to get all active quests
async function getAllActiveQuests() {
  const { getActiveQuests } = await import('../../firebase/services')
  const [daily, weekly, onetime] = await Promise.all([
    getActiveQuests('daily'),
    getActiveQuests('weekly'),
    getActiveQuests('onetime')
  ])
  return [...daily, ...weekly, ...onetime]
}
