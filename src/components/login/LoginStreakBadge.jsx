import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Flame, Check, Star } from 'lucide-react'
import { getDailyLoginInfo } from '../../firebase/services'

export default function LoginStreakBadge({ 
  studentDocId, 
  onClick,
  compact = false 
}) {
  const [loginInfo, setLoginInfo] = useState(null)
  const [loading, setLoading] = useState(true)

  // Fetch login info
  useEffect(() => {
    if (!studentDocId) return

    const fetchLoginInfo = async () => {
      try {
        setLoading(true)
        const info = await getDailyLoginInfo(studentDocId)
        setLoginInfo(info)
      } catch (err) {
        console.error('Error fetching login info:', err)
      } finally {
        setLoading(false)
      }
    }

    fetchLoginInfo()
  }, [studentDocId])

  if (loading) {
    return compact ? (
      <div className="w-8 h-6 bg-white/10 rounded animate-pulse" />
    ) : (
      <div className="flex items-center gap-2 px-3 py-1.5 bg-white/10 rounded animate-pulse">
        <Flame className="w-4 h-4 text-orange-500" />
        <span className="text-sm font-mono text-white/60">...</span>
      </div>
    )
  }

  const streak = loginInfo?.current || 0
  const todayClaimed = loginInfo?.lastLoginDate === new Date().toISOString().split('T')[0]
  const canClaim = loginInfo?.canClaim

  if (compact) {
    return (
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        onClick={onClick}
        className={`
          relative flex items-center justify-center
          w-10 h-10 rounded-full
          ${streak > 0 
            ? 'bg-gradient-to-br from-orange-500/20 to-red-500/20 border border-orange-500/40' 
            : 'bg-white/10 border border-white/20'
          }
          hover:bg-orange-500/30 transition-colors
        `}
      >
        <Flame 
          className={`w-5 h-5 ${streak > 0 ? 'text-orange-500 fill-orange-500' : 'text-white/40'}`} 
        />
        <span className="absolute -bottom-1 -right-1 px-1.5 py-0.5 bg-black rounded text-[10px] font-bold font-mono text-white">
          {streak}
        </span>
        
        {/* Claimed indicator */}
        {todayClaimed && (
          <div className="absolute -top-1 -right-1 w-3 h-3 bg-neon-green rounded-full border border-black">
            <Check className="w-2 h-2 text-white" strokeWidth={3} />
          </div>
        )}
      </motion.button>
    )
  }

  return (
    <motion.button
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      onClick={onClick}
      className={`
        flex items-center gap-2 px-3 py-1.5 rounded-full
        ${streak > 0 
          ? 'bg-gradient-to-r from-orange-500/20 to-red-500/20 border border-orange-500/40' 
          : 'bg-white/10 border border-white/20'
        }
        hover:from-orange-500/30 hover:to-red-500/30 transition-all
      `}
    >
      {/* Flame icon */}
      <div className="relative">
        <Flame 
          className={`w-4 h-4 ${streak > 0 ? 'text-orange-500 fill-orange-500' : 'text-white/40'}`} 
        />
        {streak > 7 && (
          <motion.div
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ duration: 1, repeat: Infinity }}
            className="absolute -top-1 -right-1"
          >
            <Star className="w-3 h-3 text-neon-yellow fill-neon-yellow" />
          </motion.div>
        )}
      </div>

      {/* Streak number */}
      <span className={`font-mono font-bold ${streak > 0 ? 'text-orange-400' : 'text-white/40'}`}>
        {streak}
      </span>

      {/* Claimed indicator */}
      {todayClaimed ? (
        <div className="w-2 h-2 bg-neon-green rounded-full" />
      ) : canClaim ? (
        <div className="w-2 h-2 bg-neon-yellow rounded-full animate-pulse" />
      ) : null}
    </motion.button>
  )
}

// Quest notification badge for navbar
export function QuestNotificationBadge({ count = 0 }) {
  if (count <= 0) return null

  return (
    <motion.div
      initial={{ scale: 0 }}
      animate={{ scale: 1 }}
      exit={{ scale: 0 }}
      className="relative"
    >
      <div className="absolute -top-1 -right-1 w-4 h-4 bg-neon-blue rounded-full flex items-center justify-center border border-black">
        <span className="text-[8px] font-bold text-black">
          {count > 9 ? '9+' : count}
        </span>
      </div>
    </motion.div>
  )
}
