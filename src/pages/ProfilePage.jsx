import { useState, useEffect, useCallback } from 'react'
import { motion } from 'framer-motion'
import Navbar from '../components/layout/Navbar'
import CyberpunkLayout from '../components/layout/CyberpunkLayout'
import ProfileHeader from '../components/profile/ProfileHeader'
import ProfileStats from '../components/profile/ProfileStats'
import ProfileShowcase from '../components/profile/ProfileShowcase'
import { useAuth } from '../contexts/AuthContext'
import { getStudentProfile, getRecentActivity, getAlbumData, updateProfile } from '../firebase/services'
import { TITLES, getUnlockedTitleIds, getTitleById } from '../constants/titles'
import { Loader2, Clock, Gift, Trophy, Star, RefreshCw, Crown } from 'lucide-react'

export default function ProfilePage() {
  const { user: authUser } = useAuth()
  const [loading, setLoading] = useState(true)
  const [profile, setProfile] = useState(null)
  const [stats, setStats] = useState(null)
  const [ranks, setRanks] = useState(null)
  const [recentActivity, setRecentActivity] = useState([])
  const [albumData, setAlbumData] = useState(null)
  const [showEditProfile, setShowEditProfile] = useState(false)
  const [editName, setEditName] = useState('')

  // ใช้ document ID ของนักเรียน (getStudentProfile, getAlbumData ใช้ doc id)
  const studentDocId = authUser?.id

  const loadProfile = useCallback(async () => {
    if (!studentDocId) return

    setLoading(true)
    try {
      const [profileData, activity, album] = await Promise.all([
        getStudentProfile(studentDocId),
        getRecentActivity(studentDocId, 10),
        getAlbumData(studentDocId, 'grid'),
      ])

      setProfile(profileData)
      setStats(profileData.stats)
      setRanks(profileData.ranks)
      setRecentActivity(activity || [])
      setAlbumData(album)
    } catch (error) {
      console.error('Error loading profile:', error)
      if (authUser) {
        const inv = authUser.inventory || []
        const fallbackStats = {
          totalPointsEarned: authUser.points ?? 0,
          stardust: authUser.stardust ?? 0,
          totalPulls: inv.length,
          totalCharacters: new Set(inv.map(i => i.charId)).size,
          rarityCounts: { 3: 0, 4: 0, 5: 0 },
          themeCounts: {},
          loginStreak: 0,
          longestStreak: 0,
        }
        setProfile({
          id: authUser.id,
          name: authUser.name || authUser.studentId || 'ผู้ใช้',
          studentId: authUser.studentId,
          points: authUser.points ?? 0,
          stardust: authUser.stardust ?? 0,
          inventory: inv,
          stats: fallbackStats,
          ranks: null,
          profile: authUser.profile || {},
        })
        setStats(fallbackStats)
        setRanks(null)
        setRecentActivity([])
        setAlbumData(null)
      }
    } finally {
      setLoading(false)
    }
  }, [studentDocId, authUser])

  useEffect(() => {
    loadProfile()
  }, [loadProfile])

  useEffect(() => {
    if (profile?.name) setEditName(profile.name)
  }, [profile?.name])

  const isOwnProfile = !!authUser && authUser.id === studentDocId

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
          onEditProfile={isOwnProfile ? () => setShowEditProfile(true) : undefined}
        />

        {/* Stats */}
        <div className="mt-8">
          <ProfileStats
            stats={stats}
            ranks={ranks}
            isOwnProfile={isOwnProfile}
          />
        </div>

        {/* Titles (own profile only) */}
        {isOwnProfile && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="mt-8"
          >
            <div className="flex items-center gap-2 mb-4">
              <Crown className="w-5 h-5 text-neon-yellow" />
              <h2 className="text-xl font-display font-bold text-white">ยศของฉัน</h2>
            </div>
            <div className="p-4 bg-cyber-dark/30 border border-white/10 rounded-xl">
              <p className="text-white/60 text-sm mb-3">เลือกยศที่ปลดล็อกแล้วเพื่อแสดงบนโปรไฟล์</p>
              <div className="flex flex-wrap gap-2">
                {(() => {
                  const unlocked = getUnlockedTitleIds(profile)
                  const current = profile?.profile?.title || null
                  return TITLES.filter((t) => unlocked.includes(t.id)).map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={async () => {
                        if (current === t.id) return
                        try {
                          await updateProfile(studentDocId, {
                            profile: { ...(profile?.profile || {}), title: t.id },
                          })
                          setProfile((prev) => prev ? { ...prev, profile: { ...(prev.profile || {}), title: t.id } } : prev)
                        } catch (e) {
                          alert(e?.message || 'บันทึกไม่สำเร็จ')
                        }
                      }}
                      className={`px-4 py-2 rounded-lg font-mono text-sm border transition-all ${
                        current === t.id
                          ? 'bg-neon-yellow/20 border-neon-yellow text-neon-yellow'
                          : 'bg-white/5 border-white/20 text-white/80 hover:border-neon-yellow/50 hover:text-white'
                      }`}
                    >
                      {t.name}
                    </button>
                  ))
                })()}
              </div>
              {getUnlockedTitleIds(profile).length === 0 && (
                <p className="text-white/40 text-sm">ยังไม่มียศที่ปลดล็อก — ทำภารกิจหรือสะสมตัวละครเพื่อปลดล็อก</p>
              )}
            </div>
          </motion.div>
        )}

        {/* Showcase */}
        <div className="mt-8">
          <ProfileShowcase
            studentDocId={studentDocId}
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

        {/* Edit Profile Modal */}
        {showEditProfile && isOwnProfile && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80" onClick={() => setShowEditProfile(false)}>
            <div className="bg-cyber-dark border border-white/10 rounded-xl p-6 w-full max-w-sm shadow-xl" onClick={e => e.stopPropagation()}>
              <h3 className="text-lg font-bold text-white mb-4">แก้ไขโปรไฟล์</h3>
              <input
                type="text"
                value={editName || profile?.name || ''}
                onChange={e => setEditName(e.target.value)}
                placeholder="ชื่อ"
                className="w-full px-4 py-3 bg-slate-800 border border-white/10 rounded-lg text-white mb-4"
              />
              <div className="flex gap-2">
                <button
                  onClick={async () => {
                    try {
                      await updateProfile(studentDocId, { name: editName || profile?.name })
                      setProfile(prev => prev ? { ...prev, name: editName || profile?.name } : prev)
                      setShowEditProfile(false)
                    } catch (e) {
                      console.error(e)
                      alert(e?.message || 'บันทึกไม่สำเร็จ')
                    }
                  }}
                  className="flex-1 py-2 bg-neon-blue text-white rounded-lg font-bold"
                >
                  บันทึก
                </button>
                <button onClick={() => setShowEditProfile(false)} className="px-4 py-2 bg-white/10 text-white rounded-lg">
                  ยกเลิก
                </button>
              </div>
            </div>
          </div>
        )}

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
