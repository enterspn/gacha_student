import { useState, useEffect, useCallback } from 'react'
import { motion } from 'framer-motion'
import Navbar from '../components/layout/Navbar'
import CyberpunkLayout from '../components/layout/CyberpunkLayout'
import ProfileHeader from '../components/profile/ProfileHeader'
import ProfileStats from '../components/profile/ProfileStats'
import ProfileShowcase from '../components/profile/ProfileShowcase'
import { useAuth } from '../contexts/AuthContext'
import { getStudentProfile, getRecentActivity, getAlbumData } from '../firebase/services'
import { Loader2, Clock, Gift, Trophy, Star, RefreshCw } from 'lucide-react'

export default function ProfilePage() {
  const { user: authUser } = useAuth()
  const [loading, setLoading] = useState(true)
  const [profile, setProfile] = useState(null)
  const [stats, setStats] = useState(null)
  const [ranks, setRanks] = useState(null)
  const [recentActivity, setRecentActivity] = useState([])
  const [albumData, setAlbumData] = useState(null)

  // Get student ID from URL params or use current user
  const studentId = authUser?.id || authUser?.studentId

  const loadProfile = useCallback(async () => {
    if (!studentId) return

    setLoading(true)
    try {
      const [profileData, activity, album] = await Promise.all([
        getStudentProfile(studentId),
        getRecentActivity(studentId, 10),
        getAlbumData(studentId, 'grid'),
      ])

      setProfile(profileData)
      setStats(profileData.stats)
      setRanks(profileData.ranks)
      setRecentActivity(activity)
      setAlbumData(album)
    } catch (error) {
      console.error('Error loading profile:', error)
    } finally {
      setLoading(false)
    }
  }, [studentId])

  useEffect(() => {
    loadProfile()
  }, [loadProfile])

  const isOwnProfile = !authUser?.studentId || authUser.id === studentId || authUser.studentId === studentId

  const getActivityIcon = (type) => {
    switch (type) {
      case 'pull': return <Star className="w-4 h-4 text-neon-yellow" />
      case 'achievement': return <Trophy className="w-4 h-4 text-neon-purple" />
      case 'quest': return <Gift className="w-4 h-4 text-neon-blue" />
      case 'set_complete': return <RefreshCw className="w-4 h-4 text-green-400" />
      default: return <Clock className="w-4 h-4 text-white/40" />
    }
  }

  const getActivityText = (activity) => {
    switch (activity.type) {
      case 'pull':
        return `สุ่มได้ ${activity.data.characterName} ระดับ ${activity.data.rarity}★`
      case 'achievement':
        return `ได้รับความสำเร็จ: ${activity.data.achievementName}`
      case 'quest':
        return `ทำภารกิจสำเร็จ: ${activity.data.questName}`
      case 'set_complete':
        return `สะสมตัวละครในเซ็ตครบ: ${activity.data.setName}`
      case 'level_up':
        return `เลเวลเพิ่มขึ้น! ตอนนี้เลเวล ${activity.data.level}`
      default:
        return activity.type
    }
  }

  const formatTimeAgo = (timestamp) => {
    if (!timestamp) return 'ไม่ทราบ'
    const date = new Date(timestamp)
    const now = new Date()
    const diffMs = now - date
    const diffMins = Math.floor(diffMs / 60000)
    const diffHours = Math.floor(diffMs / 3600000)
    const diffDays = Math.floor(diffMs / 86400000)

    if (diffMins < 1) return 'เมื่อสักครู่'
    if (diffMins < 60) return `${diffMins} นาทีที่แล้ว`
    if (diffHours < 24) return `${diffHours} ชั่วโมงที่แล้ว`
    if (diffDays < 7) return `${diffDays} วันที่แล้ว`
    return date.toLocaleDateString('th-TH', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  const handleShowcaseChange = (newShowcase) => {
    setProfile(prev => ({
      ...prev,
      profile: {
        ...prev.profile,
        showcase: newShowcase
      }
    }))
  }

  if (loading) {
    return (
      <CyberpunkLayout>
        <Navbar />
        <main className="pt-16 md:pt-24 pb-24 md:pb-12 px-3 sm:px-4 max-w-7xl mx-auto">
          <div className="flex items-center justify-center py-40">
            <Loader2 className="w-8 h-8 animate-spin text-neon-blue" />
            <span className="ml-2 text-white/60 font-mono">กำลังโหลดโปรไฟล์...</span>
          </div>
        </main>
      </CyberpunkLayout>
    )
  }

  if (!profile) {
    return (
      <CyberpunkLayout>
        <Navbar />
        <main className="pt-16 md:pt-24 pb-24 md:pb-12 px-3 sm:px-4 max-w-7xl mx-auto">
          <div className="text-center py-20">
            <h1 className="text-2xl font-display font-bold text-white mb-4">ไม่พบโปรไฟล์</h1>
            <p className="text-white/60">ไม่สามารถโหลดข้อมูลโปรไฟล์ที่ต้องการได้</p>
          </div>
        </main>
      </CyberpunkLayout>
    )
  }

  return (
    <CyberpunkLayout>
      <Navbar />
      <main className="pt-16 md:pt-24 pb-24 md:pb-12 px-3 sm:px-4 max-w-7xl mx-auto">
        {/* Header */}
        <ProfileHeader
          student={profile}
          stats={stats}
          isOwnProfile={isOwnProfile}
          onEditProfile={() => console.log('Edit profile')}
        />

        {/* Stats */}
        <div className="mt-8">
          <ProfileStats
            stats={stats}
            ranks={ranks}
            isOwnProfile={isOwnProfile}
          />
        </div>

        {/* Showcase */}
        <div className="mt-8">
          <ProfileShowcase
            showcase={profile.profile?.showcase || []}
            allCharacters={albumData?.characters?.filter(c => c.isCollected) || []}
            isOwnProfile={isOwnProfile}
            onShowcaseChange={handleShowcaseChange}
          />
        </div>

        {/* Recent Activity */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="mt-8"
        >
          <div className="flex items-center gap-2 mb-4">
            <Clock className="w-5 h-5 text-neon-pink" />
            <h2 className="text-xl font-display font-bold text-white">กิจกรรมล่าสุด</h2>
            <span className="text-white/40 text-sm font-mono">({recentActivity.length})</span>
          </div>

          {recentActivity.length === 0 ? (
            <div className="p-6 bg-cyber-dark/30 border border-white/10 rounded-lg text-center">
              <p className="text-white/40">ไม่มีกิจกรรมล่าสุด</p>
            </div>
          ) : (
            <div className="space-y-2">
              {recentActivity.map((activity, index) => (
                <motion.div
                  key={activity.id || index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="flex items-center gap-4 p-4 bg-cyber-dark/30 border border-white/10 rounded-lg"
                >
                  {/* Icon */}
                  <div className="flex-shrink-0 w-10 h-10 rounded-full bg-white/5 flex items-center justify-center">
                    {getActivityIcon(activity.type)}
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <p className="text-white font-medium truncate">
                      {getActivityText(activity)}
                    </p>
                    <p className="text-white/40 text-sm">
                      {formatTimeAgo(activity.timestamp)}
                    </p>
                  </div>

                  {/* Details (optional) */}
                  {activity.data?.rarity && (
                    <div className={`
                      px-2 py-1 rounded text-xs font-bold
                      ${activity.data.rarity === 5 ? 'bg-yellow-500/20 text-yellow-400' : ''}
                      ${activity.data.rarity === 4 ? 'bg-purple-500/20 text-purple-400' : ''}
                      ${activity.data.rarity === 3 ? 'bg-blue-500/20 text-blue-400' : ''}
                    `}>
                      {'★'.repeat(activity.data.rarity)}
                    </div>
                  )}
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>

        {/* Achievements Preview */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="mt-8"
        >
          <div className="flex items-center gap-2 mb-4">
            <Trophy className="w-5 h-5 text-neon-yellow" />
            <h2 className="text-xl font-display font-bold text-white">ความสำเร็จ</h2>
            <span className="text-white/40 text-sm font-mono">
              (ได้รับ {profile.achievements?.earned?.length || 0})
            </span>
          </div>

          <div className="p-6 bg-cyber-dark/30 border border-white/10 rounded-lg text-center">
            <p className="text-white/60 mb-4">ดูความสำเร็จทั้งหมดในกระดานภารกิจ</p>
            <a
              href="/quests"
              className="inline-flex items-center gap-2 px-4 py-2 bg-neon-blue/20 border border-neon-blue text-neon-blue rounded hover:bg-neon-blue/30 transition-colors"
            >
              <Trophy className="w-4 h-4" />
              ดูความสำเร็จ
            </a>
          </div>
        </motion.div>
      </main>
    </CyberpunkLayout>
  )
}
