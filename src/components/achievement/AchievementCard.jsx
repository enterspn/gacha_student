import { motion } from 'framer-motion'
import { Lock, Star, Sparkles } from 'lucide-react'

const TIER_COLORS = {
  bronze: {
    bg: 'from-orange-900/40 to-amber-900/20',
    border: 'border-[#cd7f32]',
    glow: 'shadow-[0_0_15px_rgba(205,127,50,0.3)]',
    badge: 'bg-[#cd7f32] text-black',
    text: 'text-[#cd7f32]',
    progress: 'bg-[#cd7f32]',
  },
  silver: {
    bg: 'from-gray-800/40 to-gray-700/20',
    border: 'border-[#c0c0c0]',
    glow: 'shadow-[0_0_15px_rgba(192,192,192,0.3)]',
    badge: 'bg-[#c0c0c0] text-black',
    text: 'text-[#c0c0c0]',
    progress: 'bg-[#c0c0c0]',
  },
  gold: {
    bg: 'from-yellow-900/40 to-amber-800/20',
    border: 'border-[#ffd700]',
    glow: 'shadow-[0_0_20px_rgba(255,215,0,0.4)]',
    badge: 'bg-[#ffd700] text-black',
    text: 'text-[#ffd700]',
    progress: 'bg-[#ffd700]',
  },
  platinum: {
    bg: 'from-cyan-900/40 to-slate-800/20',
    border: 'border-[#e5e4e2]',
    glow: 'shadow-[0_0_25px_rgba(229,228,226,0.5)]',
    badge: 'bg-gradient-to-r from-[#e5e4e2] to-[#a8d8d8] text-black',
    text: 'text-[#e5e4e2]',
    progress: 'bg-gradient-to-r from-[#e5e4e2] to-[#a8d8d8]',
  },
}

export default function AchievementCard({
  achievement,
  progress = null,
  earned = false,
  onClick,
  className = ''
}) {
  const tier = achievement.tier?.toLowerCase() || 'bronze'
  const colors = TIER_COLORS[tier] || TIER_COLORS.bronze

  const currentProgress = progress?.current ?? 0
  const targetProgress = progress?.target ?? achievement.requirementValue?.count ?? 100
  const progressPercent = Math.min(100, (currentProgress / targetProgress) * 100)

  const formatReward = () => {
    if (achievement.rewardType === 'points') {
      return `+${achievement.rewardValue} แต้ม`
    } else if (achievement.rewardType === 'stardust') {
      return `+${achievement.rewardValue} เศษดาว`
    } else if (achievement.rewardType === 'item') {
      return `+${achievement.rewardItem || 'ไอเทม'}`
    } else if (achievement.rewardType === 'title') {
      return `+${achievement.rewardTitle || 'ฉายา'}`
    }
    return ''
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={!earned ? { scale: 1.02 } : { scale: 1.03 }}
      onClick={onClick}
      className={`
        relative overflow-hidden rounded-lg cursor-pointer
        bg-gradient-to-br ${colors.bg}
        border ${earned ? colors.border : 'border-white/10'}
        ${earned ? colors.glow : ''}
        ${className}
        ${earned ? '' : 'opacity-60 grayscale-[0.3]'}
        transition-all duration-300
      `}
    >
      {/* Corner accents */}
      {earned && (
        <>
          <div className={`absolute top-0 left-0 w-3 h-3 border-t-2 border-l-2 ${colors.border}`} />
          <div className={`absolute top-0 right-0 w-3 h-3 border-t-2 border-r-2 ${colors.border}`} />
          <div className={`absolute bottom-0 left-0 w-3 h-3 border-b-2 border-l-2 ${colors.border}`} />
          <div className={`absolute bottom-0 right-0 w-3 h-3 border-b-2 border-r-2 ${colors.border}`} />
        </>
      )}

      <div className="p-4">
        {/* Header */}
        <div className="flex items-start gap-3 mb-3">
          {/* Icon */}
          <div className={`
            relative flex-shrink-0 w-12 h-12 rounded-lg
            flex items-center justify-center text-2xl
            ${earned ? 'bg-white/10' : 'bg-white/5'}
          `}>
            {earned ? (
              <span>{achievement.icon || '🏆'}</span>
            ) : (
              <Lock className="w-5 h-5 text-white/30" />
            )}

            {/* Glow effect for earned achievements */}
            {earned && (
              <div className={`
                absolute inset-0 rounded-lg
                bg-gradient-to-br ${colors.bg}
                opacity-50 blur-xl
              `} />
            )}
          </div>

          {/* Title and badge */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <h3 className={`font-bold text-sm uppercase truncate ${earned ? 'text-white' : 'text-white/60'}`}>
                {achievement.name}
              </h3>
              {earned ? (
                <span className={`
                  px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded
                  ${colors.badge}
                `}>
                  {tier === 'bronze' ? 'ทองแดง' : tier === 'silver' ? 'เงิน' : tier === 'gold' ? 'ทอง' : tier === 'platinum' ? 'แพลทินัม' : tier}
                </span>
              ) : (
                <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded bg-white/10 text-white/40">
                  🔒 {tier === 'bronze' ? 'ทองแดง' : tier === 'silver' ? 'เงิน' : tier === 'gold' ? 'ทอง' : tier === 'platinum' ? 'แพลทินัม' : tier}
                </span>
              )}
            </div>
            <p className="text-xs text-white/50 line-clamp-2">
              {achievement.description}
            </p>
          </div>
        </div>

        {/* Progress bar (for multi-tier or in-progress achievements) */}
        {!earned && progressPercent > 0 && (
          <div className="mb-3">
            <div className="flex items-center justify-between text-[10px] mb-1">
              <span className="text-white/40 uppercase tracking-wider">ความคืบหน้า</span>
              <span className="text-white/60 font-mono">{currentProgress}/{targetProgress}</span>
            </div>
            <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${progressPercent}%` }}
                transition={{ duration: 0.5, ease: 'easeOut' }}
                className={`h-full ${colors.progress} rounded-full`}
              />
            </div>
          </div>
        )}

        {/* Earned date (for earned achievements) */}
        {earned && progress?.earnedAt && (
          <div className="flex items-center gap-2 mb-2 text-[10px] text-white/40">
            <Sparkles className="w-3 h-3" />
            <span>
              ปลดล็อกเมื่อ {new Date(progress.earnedAt).toLocaleDateString('th-TH', {
                month: 'short',
                day: 'numeric',
                year: 'numeric'
              })}
            </span>
          </div>
        )}

        {/* Reward */}
        <div className={`
          flex items-center gap-2 text-xs font-mono
          ${earned ? 'text-neon-yellow' : 'text-white/30'}
        `}>
          <Star className={`w-3 h-3 ${earned ? 'fill-neon-yellow' : ''}`} />
          <span>{formatReward()}</span>
        </div>
      </div>

      {/* Earned glow effect */}
      {earned && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className={`
            absolute inset-0 pointer-events-none
            bg-gradient-to-r from-transparent via-${colors.border.replace('border-', '')}/10 to-transparent
            animate-[shimmer_2s_infinite]
          `}
        />
      )}
    </motion.div>
  )
}
