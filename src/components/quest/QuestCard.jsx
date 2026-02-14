import { motion } from 'framer-motion'
import { Check, Star, Clock, Gift, AlertCircle } from 'lucide-react'

const QUEST_TYPE_CONFIG = {
  daily: {
    bg: 'from-blue-900/30 to-cyan-900/20',
    border: 'border-neon-blue',
    badge: 'bg-neon-blue/20 text-neon-blue',
    icon: '📅',
    label: 'รายวัน',
  },
  weekly: {
    bg: 'from-purple-900/30 to-pink-900/20',
    border: 'border-neon-purple',
    badge: 'bg-neon-purple/20 text-neon-purple',
    icon: '📆',
    label: 'รายสัปดาห์',
  },
  onetime: {
    bg: 'from-amber-900/30 to-yellow-900/20',
    border: 'border-neon-yellow',
    badge: 'bg-neon-yellow/20 text-neon-yellow',
    icon: '⭐',
    label: 'ครั้งเดียว',
  },
}

const REWARD_ICONS = {
  points: '★',
  stardust: '✨',
  ticket: '🎫',
  item: '🎁',
}

export default function QuestCard({
  quest,
  progress = null,
  onClaim,
  isExpired = false,
  className = ''
}) {
  const typeConfig = QUEST_TYPE_CONFIG[quest.type] || QUEST_TYPE_CONFIG.daily

  const currentValue = progress?.currentValue ?? 0
  const targetValue = quest.requirementValue?.count ?? quest.targetValue ?? 100
  const isCompleted = progress?.isCompleted || currentValue >= targetValue
  const isClaimed = progress?.claimedAt != null
  const canClaim = isCompleted && !isClaimed && !isExpired
  const isAutoClaimed = quest.isClaimable && isCompleted

  const progressPercent = Math.min(100, (currentValue / targetValue) * 100)

  const formatReward = () => {
    if (quest.rewardType === 'points') {
      return `+${quest.rewardValue} แต้ม`
    } else if (quest.rewardType === 'stardust') {
      return `+${quest.rewardValue} เศษดาว`
    } else if (quest.rewardType === 'ticket') {
      return `+${quest.rewardItem || 'ตั๋วสุ่ม'}`
    } else if (quest.rewardType === 'item') {
      return `+${quest.rewardItem || 'ไอเทม'}`
    }
    return ''
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.02 }}
      className={`
        relative overflow-hidden rounded-lg
        bg-gradient-to-br ${typeConfig.bg}
        border ${isExpired ? 'border-red-500/30 opacity-60' : typeConfig.border}
        ${className}
        transition-all duration-300
      `}
    >
      {/* Expired overlay */}
      {isExpired && (
        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-10">
          <div className="flex items-center gap-2 text-red-400 font-mono text-sm uppercase tracking-wider">
            <AlertCircle className="w-4 h-4" />
            หมดเวลา
          </div>
        </div>
      )}

      <div className="p-4">
        {/* Header */}
        <div className="flex items-start gap-3 mb-3">
          {/* Quest icon */}
          <div className={`
            flex-shrink-0 w-10 h-10 rounded-lg
            flex items-center justify-center text-xl
            ${isExpired ? 'bg-white/5' : 'bg-white/10'}
          `}>
            <span>{quest.icon || typeConfig.icon}</span>
          </div>

          {/* Title and type badge */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <h3 className={`font-bold text-sm uppercase truncate ${isExpired ? 'text-white/60' : 'text-white'}`}>
                {quest.name}
              </h3>
            </div>
            <p className={`text-xs line-clamp-2 ${isExpired ? 'text-white/30' : 'text-white/50'}`}>
              {quest.description}
            </p>
          </div>

          {/* Type badge */}
          <span className={`
            px-2 py-1 text-[10px] font-bold uppercase tracking-wider rounded
            ${typeConfig.badge}
          `}>
            {typeConfig.label}
          </span>
        </div>

        {/* Progress bar */}
        <div className="mb-3">
          <div className="flex items-center justify-between text-[10px] mb-1">
            <span className={`uppercase tracking-wider ${isExpired ? 'text-white/30' : 'text-white/40'}`}>
              ความคืบหน้า
            </span>
            <span className={`font-mono ${isExpired ? 'text-white/40' : 'text-white/60'}`}>
              {currentValue}/{targetValue}
            </span>
          </div>
          <div className="h-2 bg-white/10 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${progressPercent}%` }}
              transition={{ duration: 0.5, ease: 'easeOut' }}
              className={`
                h-full rounded-full
                ${isCompleted ? 'bg-neon-green' : 'bg-neon-blue'}
              `}
            />
          </div>
        </div>

        {/* Footer: Reward and Claim status */}
        <div className="flex items-center justify-between">
          {/* Reward */}
          <div className={`
            flex items-center gap-2 text-sm font-mono
            ${isExpired ? 'text-white/30' : 'text-neon-yellow'}
          `}>
            <Gift className={`w-4 h-4 ${isExpired ? '' : 'fill-neon-yellow'}`} />
            <span>{formatReward()}</span>
          </div>

          {/* Claim status */}
          {isAutoClaimed ? (
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-neon-green/20 text-neon-green text-xs font-mono uppercase tracking-wider">
              <Check className="w-3.5 h-3.5" />
              รับรางวัลอัตโนมัติ
            </div>
          ) : isClaimed ? (
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-white/60 text-xs font-mono uppercase tracking-wider">
              <Check className="w-3.5 h-3.5" />
              รับรางวัลแล้ว
            </div>
          ) : canClaim ? (
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => onClaim?.(quest)}
              className={`
                flex items-center gap-1.5 px-4 py-1.5 rounded-full
                bg-gradient-to-r from-neon-yellow to-amber-500
                text-black text-xs font-bold uppercase tracking-wider
                hover:shadow-[0_0_15px_rgba(255,215,0,0.5)] transition-shadow
              `}
            >
              <Star className="w-3.5 h-3.5 fill-black" />
              กดรับรางวัล
            </motion.button>
          ) : (
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 text-white/30 text-xs font-mono uppercase tracking-wider">
              <Clock className="w-3.5 h-3.5" />
              รอดำเนินการ
            </div>
          )}
        </div>
      </div>

      {/* Completed glow effect */}
      {isCompleted && !isClaimed && !isExpired && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="absolute inset-0 pointer-events-none border-2 border-neon-green/50 rounded-lg"
        />
      )}
    </motion.div>
  )
}

// Quest Card Skeleton for loading state
export function QuestCardSkeleton() {
  return (
    <div className="bg-cyber-dark/60 border border-white/10 rounded-lg p-4 animate-pulse">
      <div className="flex items-start gap-3 mb-3">
        <div className="w-10 h-10 bg-white/10 rounded-lg" />
        <div className="flex-1">
          <div className="h-4 bg-white/10 rounded w-3/4 mb-2" />
          <div className="h-3 bg-white/10 rounded w-full" />
        </div>
        <div className="w-14 h-5 bg-white/10 rounded" />
      </div>
      <div className="h-2 bg-white/10 rounded-full mb-3" />
      <div className="flex justify-between">
        <div className="h-4 bg-white/10 rounded w-24" />
        <div className="h-6 bg-white/10 rounded w-20" />
      </div>
    </div>
  )
}
