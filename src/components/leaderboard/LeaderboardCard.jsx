import { motion } from 'framer-motion'
import { Crown, Medal } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'

export default function LeaderboardCard({ entry, type, isCurrentUser = false }) {
  const navigate = useNavigate()
  const { user } = useAuth()

  const isOwnProfile = isCurrentUser || entry.studentId === user?.id

  const getRankIcon = (rank) => {
    if (rank === 1) return <Crown className="w-6 h-6 text-yellow-400" />
    if (rank === 2) return <Medal className="w-6 h-6 text-gray-300" />
    if (rank === 3) return <Medal className="w-6 h-6 text-amber-600" />
    return <span className="text-lg font-bold">{rank}</span>
  }

  const getTypeLabel = (type) => {
    switch (type) {
      case 'points': return 'แต้ม'
      case 'collection': return 'สะสม'
      case 'rarity': return 'หายาก'
      case 'pull': return 'สุ่ม'
      case 'streak': return 'วัน'
      default: return ''
    }
  }

  const getTypeValue = (entry, type) => {
    switch (type) {
      case 'points': return `${entry.value.toLocaleString()} แต้ม`
      case 'collection': return `${entry.value} / 42`
      case 'rarity': return `คะแนน: ${entry.value}`
      case 'pull': return `${entry.value} ครั้ง`
      case 'streak': return `${entry.value} วัน`
      default: return entry.value
    }
  }

  const handleClick = () => {
    navigate(`/profile/${entry.studentId}`)
  }

  const getBorderClass = (rank, isOwn) => {
    if (isOwn) return 'border-neon-blue shadow-[0_0_15px_rgba(0,243,255,0.5)]'
    if (rank === 1) return 'border-yellow-400/50 shadow-[0_0_15px_rgba(250,204,21,0.5)]'
    if (rank === 2) return 'border-gray-300/50 shadow-[0_0_15px_rgba(203,213,225,0.5)]'
    if (rank === 3) return 'border-amber-600/50 shadow-[0_0_15px_rgba(217,119,6,0.5)]'
    return 'border-white/10'
  }

  const getBgClass = (rank, isOwn) => {
    if (isOwn) return 'bg-neon-blue/10'
    if (rank === 1) return 'bg-yellow-400/5'
    if (rank === 2) return 'bg-gray-300/5'
    if (rank === 3) return 'bg-amber-600/5'
    return 'bg-cyber-dark/50'
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.02 }}
      onClick={handleClick}
      className={`
        relative flex items-center gap-4 p-4 rounded-lg border-2 cursor-pointer
        transition-all duration-300         ${getBorderClass(entry.rank, isOwnProfile)}
        ${getBgClass(entry.rank, isOwnProfile)}
        ${isOwnProfile ? 'ring-2 ring-neon-blue/30' : ''}
      `}
    >
      {/* Rank Display */}
      <div className="flex-shrink-0 w-12 h-12 flex items-center justify-center">
        {entry.rank <= 3 ? (
          <div className="relative">
            {getRankIcon(entry.rank)}
            {entry.rank === 1 && (
              <div className="absolute -top-1 -right-1 w-3 h-3 bg-yellow-400 rounded-full animate-pulse" />
            )}
          </div>
        ) : (
          <div className="text-white/40 font-mono">#{entry.rank}</div>
        )}
      </div>

      {/* Avatar */}
      <div className="flex-shrink-0">
        <div className="w-14 h-14 rounded-full bg-cyber-black border-2 border-white/20 overflow-hidden">
          {entry.avatar ? (
            <img
              src={`/images/${entry.avatar}.png`}
              alt={entry.name}
              className="w-full h-full object-cover"
              onError={(e) => {
                e.target.src = 'https://placehold.co/56x56/1e293b/94a3b8?text=' + entry.name?.charAt(0)
              }}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-2xl bg-gradient-to-br from-neon-blue to-neon-purple">
              {entry.name?.charAt(0) || '?'}
            </div>
          )}
        </div>
      </div>

      {/* Name and Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <h3 className={`font-display font-bold truncate ${isOwnProfile ? 'text-neon-blue' : 'text-white'}`}>
            {entry.name || 'ไม่ระบุชื่อ'}
          </h3>
          {isOwnProfile && (
            <span className="px-2 py-0.5 text-xs font-mono bg-neon-blue/20 text-neon-blue rounded">
              คุณ
            </span>
          )}
        </div>
        {entry.classroom && (
          <p className="text-white/40 text-sm font-mono">{entry.classroom}</p>
        )}
      </div>

      {/* Value */}
      <div className="flex-shrink-0 text-right">
        <div className={`font-mono font-bold ${entry.rank <= 3 ? 'text-yellow-400' : 'text-white'}`}>
          {getTypeValue(entry, type)}
        </div>
        <div className="text-white/40 text-xs font-mono uppercase">
          {getTypeLabel(type)}
        </div>
      </div>

      {/* Rank Indicator */}
      {entry.rank <= 3 && (
        <div className={`
          absolute -right-1 -top-1 w-3 h-3 rounded-full
          ${entry.rank === 1 ? 'bg-yellow-400' : ''}
          ${entry.rank === 2 ? 'bg-gray-300' : ''}
          ${entry.rank === 3 ? 'bg-amber-600' : ''}
        `} />
      )}
    </motion.div>
  )
}
