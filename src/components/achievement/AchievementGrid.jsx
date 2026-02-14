import { useState, useEffect, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, Trophy, Gift, Clock, Star, Users, Filter } from 'lucide-react'
import AchievementCard from './AchievementCard'
import { getAllAchievements, getStudentAchievements } from '../../firebase/services'
import { useAuth } from '../../contexts/AuthContext'

const CATEGORIES = [
  { id: 'all', label: 'ทั้งหมด', icon: Trophy },
  { id: 'collection', label: 'ของสะสม', icon: Star },
  { id: 'pull', label: 'การสุ่ม', icon: Gift },
  { id: 'time', label: 'เวลา', icon: Clock },
  { id: 'point', label: 'แต้ม', icon: Star },
  { id: 'social', label: 'สังคม', icon: Users },
]

const SKELETON_COUNT = 8

function AchievementSkeleton() {
  return (
    <div className="bg-cyber-dark/60 border border-white/10 rounded-lg p-4 animate-pulse">
      <div className="flex items-start gap-3 mb-3">
        <div className="w-12 h-12 bg-white/10 rounded-lg" />
        <div className="flex-1">
          <div className="h-4 bg-white/10 rounded w-3/4 mb-2" />
          <div className="h-3 bg-white/10 rounded w-full" />
        </div>
      </div>
      <div className="h-1.5 bg-white/10 rounded-full mb-3" />
      <div className="h-3 bg-white/10 rounded w-1/3" />
    </div>
  )
}

export default function AchievementGrid({ onAchievementClick }) {
  const { user } = useAuth()
  const [achievements, setAchievements] = useState([])
  const [studentData, setStudentData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [activeCategory, setActiveCategory] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [error, setError] = useState(null)

  // Fetch achievements and student data
  useEffect(() => {
    if (!user?.id) return

    const fetchData = async () => {
      try {
        setLoading(true)
        setError(null)
        const [achievementsData, studentAchievements] = await Promise.all([
          getAllAchievements(),
          getStudentAchievements(user.id)
        ])
        setAchievements(achievementsData)
        setStudentData(studentAchievements)
      } catch (err) {
        console.error('Error fetching achievements:', err)
        setError('โหลดข้อมูลความสำเร็จล้มเหลว')
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [user?.id])

  // Filter and search achievements
  const filteredAchievements = useMemo(() => {
    let filtered = [...achievements]

    // Filter by category
    if (activeCategory !== 'all') {
      filtered = filtered.filter(a => a.category === activeCategory)
    }

    // Search
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase()
      filtered = filtered.filter(a =>
        a.name.toLowerCase().includes(query) ||
        a.description.toLowerCase().includes(query)
      )
    }

    // Sort: earned first, then by sortOrder
    const earnedIds = new Set(studentData?.earned || [])
    filtered.sort((a, b) => {
      const aEarned = earnedIds.has(a.id)
      const bEarned = earnedIds.has(b.id)
      if (aEarned && !bEarned) return -1
      if (!aEarned && bEarned) return 1
      return (a.sortOrder || 0) - (b.sortOrder || 0)
    })

    return filtered
  }, [achievements, activeCategory, searchQuery, studentData])

  // Calculate stats
  const stats = useMemo(() => {
    const earnedIds = new Set(studentData?.earned || [])
    const earned = achievements.filter(a => earnedIds.has(a.id)).length
    const total = achievements.length
    return { earned, total, percent: total > 0 ? Math.round((earned / total) * 100) : 0 }
  }, [achievements, studentData])

  // Calculate progress for an achievement
  const calculateProgress = (achievement) => {
    if (!studentData?.progress?.[achievement.id]) {
      return null
    }
    return studentData.progress[achievement.id]
  }

  const isEarned = (achievementId) => {
    return studentData?.earned?.includes(achievementId)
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
      {/* Header stats */}
      <div className="bg-cyber-dark/40 border border-white/10 rounded-lg p-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-white uppercase tracking-wider">ความสำเร็จ</h2>
            <p className="text-white/40 text-sm font-mono">
              {stats.earned} / {stats.total} ปลดล็อกแล้ว ({stats.percent}%)
            </p>
          </div>
          <div className="w-32 h-2 bg-white/10 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${stats.percent}%` }}
              transition={{ duration: 1, ease: 'easeOut' }}
              className="h-full bg-gradient-to-r from-neon-blue to-neon-purple"
            />
          </div>
        </div>
      </div>

      {/* Search and Filter */}
      <div className="flex flex-col md:flex-row gap-4">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
          <input
            type="text"
            placeholder="ค้นหาความสำเร็จ..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-cyber-dark/40 border border-white/10 rounded-lg
              text-white placeholder-white/40 text-sm
              focus:border-neon-blue focus:outline-none transition-colors"
          />
        </div>

        {/* Category tabs */}
        <div className="flex gap-1 p-1 bg-cyber-dark/40 rounded-lg overflow-x-auto">
          {CATEGORIES.map((cat) => {
            const Icon = cat.icon
            return (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`
                  flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-mono uppercase tracking-wider
                  transition-all duration-200 whitespace-nowrap
                  ${activeCategory === cat.id
                    ? 'bg-neon-blue/20 text-neon-blue border border-neon-blue/30'
                    : 'text-white/50 hover:text-white hover:bg-white/5'
                  }
                `}
              >
                <Icon className="w-3.5 h-3.5" />
                {cat.label}
              </button>
            )
          })}
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        <AnimatePresence mode="wait">
          {loading ? (
            // Loading skeletons
            Array.from({ length: SKELETON_COUNT }).map((_, i) => (
              <motion.div
                key={`skeleton-${i}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <AchievementSkeleton />
              </motion.div>
            ))
          ) : filteredAchievements.length > 0 ? (
            // Achievement cards
            filteredAchievements.map((achievement, index) => (
              <motion.div
                key={achievement.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <AchievementCard
                  achievement={achievement}
                  progress={calculateProgress(achievement)}
                  earned={isEarned(achievement.id)}
                  onClick={() => onAchievementClick?.(achievement)}
                />
              </motion.div>
            ))
          ) : (
            // Empty state
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="col-span-full text-center py-12"
            >
              <Trophy className="w-12 h-12 text-white/20 mx-auto mb-4" />
              <p className="text-white/40 font-mono text-sm">
                {searchQuery ? 'ไม่พบความสำเร็จที่ค้นหา' : 'ยังไม่มีข้อมูลความสำเร็จ'}
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Results count */}
      {!loading && filteredAchievements.length > 0 && (
        <div className="text-center text-white/30 text-xs font-mono">
          แสดง {filteredAchievements.length} จาก {achievements.length} ความสำเร็จ
        </div>
      )}
    </div>
  )
}
