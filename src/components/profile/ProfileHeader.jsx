import { motion } from 'framer-motion'
import { Flame, Calendar, Settings, Crown } from 'lucide-react'
import { getTitleById } from '../../constants/titles'

export default function ProfileHeader({
  student,
  stats,
  isOwnProfile = false,
  onEditProfile,
  className = ''
}) {
  const formatDate = (dateString) => {
    if (!dateString) return 'ไม่ทราบ'
    const date = new Date(dateString)
    return date.toLocaleDateString('th-TH', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  const getDaysSinceJoin = () => {
    if (!student?.createdAt) return 0
    const joinDate = new Date(student.createdAt)
    const now = new Date()
    const diffTime = Math.abs(now - joinDate)
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24))
  }

  return (
    <div className={`bg-cyber-dark/50 border border-white/10 rounded-lg overflow-hidden ${className}`}>
      {/* Banner Background */}
      <div className="h-32 bg-gradient-to-r from-neon-blue/20 via-neon-purple/20 to-neon-pink/20 relative">
        <div className="absolute inset-0 bg-[url('/images/pattern.png')] opacity-10" />
      </div>

      {/* Content */}
      <div className="px-6 pb-6">
        <div className="flex flex-col md:flex-row gap-6 -mt-16">
          {/* Avatar */}
          <div className="flex-shrink-0">
            <motion.div
              whileHover={{ scale: 1.05 }}
              className="relative"
            >
              <div className="w-32 h-32 rounded-full border-4 border-cyber-black overflow-hidden bg-cyber-dark">
                {student?.profile?.avatarCharId ? (
                  <img
                    src={`/images/${student.profile.avatarCharId}.png`}
                    alt={student?.name}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.target.src = 'https://placehold.co/128x128/1e293b/94a3b8?text=' + student?.name?.charAt(0)
                    }}
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-4xl bg-gradient-to-br from-neon-blue to-neon-purple">
                    {student?.name?.charAt(0) || '?'}
                  </div>
                )}
              </div>

              {/* Online Status */}
              <div className="absolute bottom-2 right-2 w-4 h-4 bg-green-500 rounded-full border-2 border-cyber-black" />
            </motion.div>
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0 pt-4 md:pt-16">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h1 className="text-3xl font-display font-bold text-white flex items-center gap-3">
                  {student?.name || 'ไม่ระบุชื่อ'}
                  {(getTitleById(student?.profile?.title)?.name || student?.profile?.title) && (
                    <span className="text-sm px-2 py-1 bg-neon-yellow/20 border border-neon-yellow text-neon-yellow rounded font-mono">
                      <Crown className="w-4 h-4 inline mr-1" />
                      {getTitleById(student?.profile?.title)?.name || student?.profile?.title}
                    </span>
                  )}
                </h1>
                <p className="text-white/50 font-mono text-sm mt-1">
                  รหัสนักเรียน: {student?.studentId || student?.id || 'ไม่มี'}
                </p>
              </div>

              {/* Actions */}
              {isOwnProfile && (
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={onEditProfile}
                  className="flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white/60 hover:text-white hover:bg-white/10 transition-colors"
                >
                  <Settings className="w-4 h-4" />
                  แก้ไขโปรไฟล์
                </motion.button>
              )}
            </div>

            {/* Stats Row */}
            <div className="flex flex-wrap items-center gap-6 mt-4">
              {/* Streak */}
              <div className="flex items-center gap-2 px-3 py-1.5 bg-orange-500/10 border border-orange-500/30 rounded-lg">
                <Flame className="w-4 h-4 text-orange-500" />
                <span className="text-orange-400 font-bold">{stats?.loginStreak || 0}</span>
                <span className="text-white/40 text-sm">วันต่อเนื่อง</span>
              </div>

              {/* Join Date */}
              <div className="flex items-center gap-2 text-white/40">
                <Calendar className="w-4 h-4" />
                <span className="text-sm">
                  เข้าร่วมเมื่อ {formatDate(student?.createdAt)} ({getDaysSinceJoin()} วันที่แล้ว)
                </span>
              </div>

              {/* Classroom */}
              {student?.classroom && (
                <div className="px-3 py-1 bg-neon-blue/10 border border-neon-blue/30 rounded-lg">
                  <span className="text-neon-blue text-sm font-mono">{student.classroom}</span>
                </div>
              )}
            </div>

            {/* Bio */}
            {student?.profile?.bio && (
              <p className="mt-4 text-white/60 max-w-2xl">
                {student.profile.bio}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
