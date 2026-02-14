import { useState, useEffect, useCallback } from 'react'
import { motion } from 'framer-motion'
import Navbar from '../components/layout/Navbar'
import CyberpunkLayout from '../components/layout/CyberpunkLayout'
import LeaderboardCard from '../components/leaderboard/LeaderboardCard'
import LeaderboardFilters from '../components/leaderboard/LeaderboardFilters'
import TopThreePodium from '../components/leaderboard/TopThreePodium'
import { useAuth } from '../contexts/AuthContext'
import { getLeaderboard, getStudentRank, getTopThree } from '../firebase/services'
import { Loader2 } from 'lucide-react'

export default function LeaderboardPage() {
  const { user } = useAuth()
  const [loading, setLoading] = useState(true)
  const [leaderboard, setLeaderboard] = useState([])
  const [podium, setPodium] = useState([null, null, null])
  const [userRank, setUserRank] = useState(null)
  const [filters, setFilters] = useState({
    type: 'points',
    timeFilter: 'all',
    scope: 'school',
  })
  const [hoveredEntry, setHoveredEntry] = useState(null)
  const [pagination, setPagination] = useState({ offset: 0, limit: 20, hasMore: true })

  const loadData = useCallback(async () => {
    if (!user) return

    setLoading(true)
    try {
      const [leaderboardData, topThree, rankData] = await Promise.all([
        getLeaderboard(filters.type, filters.scope, filters.timeFilter, pagination.limit, pagination.offset),
        getTopThree(filters.type, filters.scope, filters.timeFilter),
        user ? getStudentRank(user.id || user.studentId, filters.type, filters.scope, filters.timeFilter) : Promise.resolve(null),
      ])

      setLeaderboard(leaderboardData)
      setPodium(topThree)
      setUserRank(rankData)
      setPagination(prev => ({ ...prev, hasMore: leaderboardData.length >= pagination.limit }))
    } catch (error) {
      console.error('Error loading leaderboard:', error)
    } finally {
      setLoading(false)
    }
  }, [user, filters, pagination.limit, pagination.offset])

  useEffect(() => {
    setPagination(prev => ({ ...prev, offset: 0 }))
  }, [filters])

  useEffect(() => {
    loadData()
  }, [loadData])

  const loadMore = async () => {
    if (!pagination.hasMore || loading) return

    setLoading(true)
    try {
      const moreData = await getLeaderboard(
        filters.type,
        filters.scope,
        filters.timeFilter,
        pagination.limit,
        pagination.offset + pagination.limit
      )

      setLeaderboard(prev => [...prev, ...moreData])
      setPagination(prev => ({
        ...prev,
        offset: prev.offset + prev.limit,
        hasMore: moreData.length >= pagination.limit,
      }))
    } catch (error) {
      console.error('Error loading more:', error)
    } finally {
      setLoading(false)
    }
  }

  const getTypeLabel = (type) => {
    switch (type) {
      case 'points': return 'คะแนนแต้ม'
      case 'collection': return 'ของสะสม'
      case 'rarity': return 'ความหายาก'
      case 'pull': return 'จำนวนครั้งที่สุ่ม'
      case 'streak': return 'จำนวนเช็คชื่อต่อเนื่อง'
      default: return 'ตารางจัดอันดับ'
    }
  }

  return (
    <CyberpunkLayout>
      <Navbar />
      <main className="pt-16 md:pt-24 pb-24 md:pb-12 px-3 sm:px-4 max-w-7xl mx-auto">
        {/* Header */}
        <header className="mb-8 border-b border-white/10 pb-4">
          <h1 className="text-4xl font-display font-bold text-white mb-2 glitch" data-text="ตารางจัดอันดับ">
            ตารางจัดอันดับ
          </h1>
          <p className="font-mono text-neon-blue text-xs tracking-widest">
            // จัดอันดับ {getTypeLabel(filters.type)}
          </p>
        </header>

        {/* Filters */}
        <LeaderboardFilters filters={filters} onFilterChange={setFilters} className="mb-8" />

        {/* Loading State */}
        {loading && leaderboard.length === 0 && (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-neon-blue" />
            <span className="ml-2 text-white/60 font-mono">กำลังโหลดอันดับ...</span>
          </div>
        )}

        {/* Top 3 Podium */}
        {!loading && podium.some(p => p !== null) && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-12"
          >
            <TopThreePodium podium={podium} type={filters.type} onHover={setHoveredEntry} />
          </motion.div>
        )}

        {/* Around You Section (if user has rank) */}
        {userRank && userRank.rank && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <div className="flex items-center gap-2 mb-4">
              <div className="w-2 h-2 bg-neon-blue rounded-full animate-pulse" />
              <h2 className="text-lg font-display font-bold text-white">อันดับใกล้เคียงคุณ</h2>
            </div>

            <div className="grid gap-2">
              {leaderboard
                .filter(entry => {
                  if (!userRank.rank) return false
                  const rank = entry.rank
                  return rank >= userRank.rank - 2 && rank <= userRank.rank + 2
                })
                .map((entry) => (
                  <LeaderboardCard
                    key={entry.studentId}
                    entry={entry}
                    type={filters.type}
                    isCurrentUser={entry.studentId === user?.id || entry.studentId === user?.studentId}
                  />
                ))}
            </div>
          </motion.div>
        )}

        {/* Your Rank Card */}
        {userRank && userRank.rank && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mb-8 p-6 bg-cyber-dark/50 border border-neon-blue/30 rounded-lg"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-full bg-neon-blue/20 border-2 border-neon-blue flex items-center justify-center">
                  <span className="text-2xl font-bold text-neon-blue">#{userRank.rank}</span>
                </div>
                <div>
                  <h3 className="text-xl font-display font-bold text-white">อันดับของคุณ</h3>
                  <p className="text-white/40 font-mono text-sm">
                    ท็อป {userRank.percentile.toFixed(1)}% • ผู้เล่น {userRank.totalStudents} คน
                  </p>
                </div>
              </div>
              <div className="text-right">
                <div className="text-3xl font-bold text-neon-blue">
                  {userRank.value?.toLocaleString() || 0}
                </div>
                <div className="text-white/40 text-sm font-mono uppercase">
                  {getTypeLabel(filters.type)}
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Full Leaderboard */}
        {leaderboard.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            <div className="flex items-center gap-2 mb-4">
              <div className="w-2 h-2 bg-neon-pink rounded-full" />
              <h2 className="text-lg font-display font-bold text-white">อันดับสูงสุด</h2>
              <span className="text-white/40 text-sm font-mono">({leaderboard.length} ผู้เล่น)</span>
            </div>

            <div className="grid gap-2">
              {leaderboard
                .filter(entry => {
                  // Skip entries already shown in "Around You" if applicable
                  if (userRank?.rank && Math.abs(entry.rank - userRank.rank) <= 2) {
                    return false
                  }
                  return true
                })
                .slice(0, 20)
                .map((entry) => (
                  <LeaderboardCard
                    key={entry.studentId}
                    entry={entry}
                    type={filters.type}
                    isCurrentUser={entry.studentId === user?.id || entry.studentId === user?.studentId}
                  />
                ))}
            </div>

            {/* Load More */}
            {pagination.hasMore && (
              <div className="mt-6 text-center">
                <button
                  onClick={loadMore}
                  disabled={loading}
                  className="px-6 py-2 bg-transparent border border-neon-blue/50 text-neon-blue rounded hover:bg-neon-blue/10 transition-colors font-mono"
                >
                  {loading ? (
                    <span className="flex items-center gap-2">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      กำลังโหลด...
                    </span>
                  ) : (
                    'โหลดเพิ่มเติม'
                  )}
                </button>
              </div>
            )}
          </motion.div>
        )}

        {/* Empty State */}
        {!loading && leaderboard.length === 0 && (
          <div className="text-center py-20 border border-white/10 border-dashed rounded-lg bg-cyber-dark/30">
            <p className="font-mono text-white/40 mb-4">ไม่พบข้อมูลการจัดอันดับ</p>
            <p className="text-white/30 text-sm">มาร่วมเป็นคนแรกที่มีรายชื่อในอันดับกันเถอะ!</p>
          </div>
        )}
      </main>
    </CyberpunkLayout>
  )
}
