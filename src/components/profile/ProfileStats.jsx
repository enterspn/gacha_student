import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import {
  Trophy, Star, Sparkles, Flame,
  BookOpen, Target, TrendingUp, Zap
} from 'lucide-react'

export default function ProfileStats({
  stats,
  ranks,
  isOwnProfile = false,
  onStatClick,
  className = ''
}) {
  const statCards = [
    {
      icon: Trophy,
      label: 'แต้ม',
      value: stats?.totalPointsEarned?.toLocaleString() || '0',
      subValue: 'ทั้งหมดที่ได้รับ',
      color: 'neon-yellow',
      link: '/leaderboard?type=points',
      rank: ranks?.points?.rank,
    },
    {
      icon: Sparkles,
      label: 'เศษดาว',
      value: stats?.stardust?.toLocaleString() || '0',
      subValue: 'ที่มีอยู่',
      color: 'neon-purple',
      link: null,
    },
    {
      icon: Flame,
      label: 'จำนวนที่สุ่ม',
      value: stats?.totalPulls?.toLocaleString() || '0',
      subValue: 'ครั้ง',
      color: 'orange',
      link: '/leaderboard?type=pull',
    },
    {
      icon: Star,
      label: 'ตัวละคร 5★',
      value: stats?.rarityCounts?.[5] || '0',
      subValue: 'ระดับตำนาน',
      color: 'yellow',
      link: '/leaderboard?type=rarity',
    },
    {
      icon: BookOpen,
      label: 'ของสะสม',
      value: `${stats?.totalCharacters || 0}/42`,
      subValue: `${stats?.totalCharacters ? Math.round(stats.totalCharacters / 42 * 100) : 0}%`,
      color: 'neon-blue',
      link: '/album',
    },
    {
      icon: TrendingUp,
      label: 'คะแนนความหายาก',
      value: stats?.rarityScore?.toLocaleString() || '0',
      subValue: 'คะแนน',
      color: 'neon-pink',
      link: '/leaderboard?type=rarity',
    },
  ]

  const colorClasses = {
    'neon-yellow': 'text-neon-yellow border-neon-yellow/30 bg-neon-yellow/10',
    'neon-purple': 'text-neon-purple border-neon-purple/30 bg-neon-purple/10',
    'orange': 'text-orange-400 border-orange-400/30 bg-orange-400/10',
    'yellow': 'text-yellow-400 border-yellow-400/30 bg-yellow-400/10',
    'neon-blue': 'text-neon-blue border-neon-blue/30 bg-neon-blue/10',
    'neon-pink': 'text-neon-pink border-neon-pink/30 bg-neon-pink/10',
  }

  return (
    <div className={className}>
      <div className="flex items-center gap-2 mb-4">
        <Target className="w-5 h-5 text-neon-blue" />
        <h2 className="text-xl font-display font-bold text-white">สถิติ</h2>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {statCards.map((stat, index) => {
          const Icon = stat.icon
          const isClickable = stat.link && !isOwnProfile
          const Component = isClickable ? Link : 'div'

          return (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Component
                to={stat.link || '#'}
                className={`
                  relative block p-4 rounded-lg border transition-all
                  ${colorClasses[stat.color]}
                  ${isClickable ? 'hover:scale-105 hover:shadow-lg cursor-pointer' : ''}
                `}
                onClick={() => onStatClick?.(stat)}
              >
                {/* Icon */}
                <div className="flex items-center justify-between mb-2">
                  <Icon className="w-5 h-5" />
                  {stat.rank && (
                    <span className="text-xs font-mono opacity-60">
                      #{stat.rank}
                    </span>
                  )}
                </div>

                {/* Value */}
                <div className="text-2xl font-bold font-mono mb-1">
                  {stat.value}
                </div>

                {/* Label */}
                <div className="text-xs font-mono opacity-60">
                  {stat.label}
                </div>

                {/* Sub Value */}
                <div className="text-[10px] font-mono opacity-40 mt-1">
                  {stat.subValue}
                </div>

                {/* Hover Effect */}
                {isClickable && (
                  <div className="absolute inset-0 rounded-lg bg-white/5 opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center">
                    <span className="text-xs font-mono">ดูอันดับ</span>
                  </div>
                )}
              </Component>
            </motion.div>
          )
        })}
      </div>

      {/* Detailed Stats */}
      <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Rarity Breakdown */}
        <div className="p-4 bg-cyber-dark/30 border border-white/10 rounded-lg">
          <h3 className="text-white font-bold mb-3 flex items-center gap-2">
            <Zap className="w-4 h-4 text-neon-yellow" />
            สัดส่วนความหายาก
          </h3>
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-yellow-400 text-sm">★★★★★</span>
              <span className="text-white/60 text-sm">{stats?.rarityCounts?.[5] || 0}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-purple-400 text-sm">★★★★</span>
              <span className="text-white/60 text-sm">{stats?.rarityCounts?.[4] || 0}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-blue-400 text-sm">★★★</span>
              <span className="text-white/60 text-sm">{stats?.rarityCounts?.[3] || 0}</span>
            </div>
          </div>
        </div>

        {/* Theme Breakdown */}
        <div className="p-4 bg-cyber-dark/30 border border-white/10 rounded-lg">
          <h3 className="text-white font-bold mb-3 flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-neon-blue" />
            สัดส่วนธีม
          </h3>
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-green-400 text-sm">⚽ ฟุตบอล</span>
              <span className="text-white/60 text-sm">{stats?.themeCounts?.football || 0}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-purple-400 text-sm">🎌 อนิเมะ</span>
              <span className="text-white/60 text-sm">{stats?.themeCounts?.anime || 0}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-yellow-400 text-sm">🏛️ บุคคลสำคัญ</span>
              <span className="text-white/60 text-sm">{stats?.themeCounts?.famous || 0}</span>
            </div>
          </div>
        </div>

        {/* Streak Info */}
        <div className="p-4 bg-cyber-dark/30 border border-white/10 rounded-lg">
          <h3 className="text-white font-bold mb-3 flex items-center gap-2">
            <Flame className="w-4 h-4 text-orange-500" />
            บันทึกการเช็คชื่อ
          </h3>
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-white/60 text-sm">ต่อเนื่องปัจจุบัน</span>
              <span className="text-orange-400 font-bold">{stats?.loginStreak || 0} วัน</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-white/60 text-sm">ต่อเนื่องนานที่สุด</span>
              <span className="text-neon-yellow font-bold">{stats?.longestStreak || 0} วัน</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-white/60 text-sm">ตัวซ้ำ</span>
              <span className="text-white/60 text-sm">{stats?.totalDuplicates || 0}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
