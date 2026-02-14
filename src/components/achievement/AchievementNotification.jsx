import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Sparkles, Trophy, Star, X } from 'lucide-react'

const TIER_CONFIG = {
  bronze: { color: '#cd7f32', glow: 'shadow-[0_0_20px_rgba(205,127,50,0.5)]' },
  silver: { color: '#c0c0c0', glow: 'shadow-[0_0_20px_rgba(192,192,192,0.5)]' },
  gold: { color: '#ffd700', glow: 'shadow-[0_0_25px_rgba(255,215,0,0.6)]' },
  platinum: { color: '#e5e4e2', glow: 'shadow-[0_0_30px_rgba(229,228,226,0.7)]' },
}

const REWARD_ICONS = {
  points: '★',
  stardust: '✨',
  item: '🎁',
  title: '👑',
}

export default function AchievementNotification({
  achievement,
  onClose,
  onClick,
  position = 'top-right'
}) {
  const [isVisible, setIsVisible] = useState(true)
  const [isHovered, setIsHovered] = useState(false)

  const tier = achievement?.tier?.toLowerCase() || 'bronze'
  const config = TIER_CONFIG[tier] || TIER_CONFIG.bronze

  // Auto-dismiss after 5 seconds
  useEffect(() => {
    const timer = setTimeout(() => {
      if (isVisible) {
        handleClose()
      }
    }, 5000)

    return () => clearTimeout(timer)
  }, [isVisible])

  const handleClose = () => {
    setIsVisible(false)
    setTimeout(() => onClose?.(), 300)
  }

  const handleClick = () => {
    onClick?.(achievement)
  }

  // Position styles
  const positionStyles = {
    'top-right': 'top-4 right-4',
    'top-left': 'top-4 left-4',
    'bottom-right': 'bottom-4 right-4',
    'bottom-left': 'bottom-4 left-4',
  }

  const formatReward = () => {
    if (achievement?.rewardType === 'points') {
      return `+${achievement.rewardValue} แต้ม`
    } else if (achievement?.rewardType === 'stardust') {
      return `+${achievement.rewardValue} เศษดาว`
    } else if (achievement?.rewardType === 'item') {
      return `+${achievement.rewardItem || 'ไอเทม'}`
    }
    return ''
  }

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{
            opacity: 0,
            x: position.includes('right') ? 100 : -100,
            y: position.includes('top') ? -100 : 100
          }}
          animate={{
            opacity: 1,
            x: 0,
            y: 0,
            scale: isHovered ? 1.02 : 1
          }}
          exit={{
            opacity: 0,
            x: position.includes('right') ? 100 : -100,
            y: position.includes('top') ? -100 : 100
          }}
          transition={{
            type: 'spring',
            stiffness: 300,
            damping: 25,
            opacity: { duration: 0.2 }
          }}
          className={`
            fixed ${positionStyles[position]} z-50
            max-w-sm w-full
          `}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
        >
          <motion.div
            onClick={handleClick}
            className={`
              relative overflow-hidden rounded-xl cursor-pointer
              bg-gradient-to-br from-cyber-dark to-black
              border-2 ${isHovered ? 'border-white/30' : ''}
              ${config.glow}
              backdrop-blur-xl
            `}
            style={{ borderColor: config.color }}
          >
            {/* Animated background shimmer */}
            <motion.div
              className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent"
              animate={{
                x: ['-100%', '100%']
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                ease: 'linear',
                repeatDelay: 1
              }}
              style={{ width: '200%' }}
            />

            {/* Close button */}
            <button
              onClick={(e) => { e.stopPropagation(); handleClose(); }}
              className="absolute top-2 right-2 z-20 p-1 rounded-full bg-black/40 hover:bg-black/60 transition-colors"
            >
              <X className="w-4 h-4 text-white/60" />
            </button>

            <div className="relative z-10 p-4">
              {/* Header with icon and tier badge */}
              <div className="flex items-center gap-3 mb-3">
                <div
                  className="relative flex-shrink-0 w-14 h-14 rounded-xl flex items-center justify-center text-2xl"
                  style={{
                    background: `linear-gradient(135deg, ${config.color}40, ${config.color}20)`,
                    border: `1px solid ${config.color}60`
                  }}
                >
                  <span>{achievement?.icon || '🏆'}</span>
                  <Sparkles
                    className="absolute -top-1 -right-1 w-4 h-4"
                    style={{ color: config.color }}
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <Trophy className="w-4 h-4 text-neon-yellow" />
                    <span className="text-neon-yellow text-xs font-mono uppercase tracking-wider">
                      ปลดล็อกความสำเร็จแล้ว
                    </span>
                  </div>
                  <h3 className="font-bold text-white text-lg leading-tight truncate">
                    {achievement?.name}
                  </h3>
                </div>
              </div>

              {/* Description */}
              <p className="text-white/60 text-sm mb-3 line-clamp-2">
                {achievement?.description}
              </p>

              {/* Tier badge and reward */}
              <div className="flex items-center justify-between">
                <span
                  className="px-3 py-1 text-xs font-bold uppercase tracking-wider rounded-full"
                  style={{
                    background: config.color,
                    color: tier === 'silver' || tier === 'platinum' ? '#1a1a1a' : 'white'
                  }}
                >
                  {tier}
                </span>
                <div className="flex items-center gap-2 text-neon-yellow font-mono text-sm">
                  <Star className="w-4 h-4 fill-neon-yellow" />
                  <span>{formatReward()}</span>
                </div>
              </div>
            </div>

            {/* Confetti particles (simplified CSS dots) */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden">
              {[...Array(6)].map((_, i) => (
                <motion.div
                  key={i}
                  className="absolute w-2 h-2 rounded-full"
                  style={{ background: config.color }}
                  initial={{
                    x: '50%',
                    y: '50%',
                    opacity: 1
                  }}
                  animate={{
                    x: `${30 + Math.random() * 40}%`,
                    y: `${-10 + Math.random() * 20}%`,
                    opacity: 0
                  }}
                  transition={{
                    duration: 0.8 + Math.random() * 0.4,
                    delay: Math.random() * 0.2,
                    ease: 'easeOut'
                  }}
                />
              ))}
            </div>
          </motion.div>

          {/* Progress bar indicator */}
          <div className="mt-2 h-1 bg-white/10 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: '100%' }}
              animate={{ width: '0%' }}
              transition={{ duration: 5, ease: 'linear' }}
              className="h-full rounded-full"
              style={{ background: config.color }}
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

// Container for multiple notifications
export function AchievementNotificationContainer({ notifications = [], onClose, onViewAll }) {
  // Stack notifications vertically from the chosen position
  return (
    <div className="fixed top-4 right-4 z-50 flex flex-col gap-3 pointer-events-none">
      <AnimatePresence mode="popLayout">
        {notifications.map((notification, index) => (
          <motion.div
            key={notification.id || notification.achievement.id}
            initial={{ opacity: 0, x: 100, scale: 0.9 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 100, scale: 0.9 }}
            transition={{ delay: index * 0.1 }}
            className="pointer-events-auto"
            style={{ marginTop: index * 10 }}
          >
            <AchievementNotification
              achievement={notification.achievement}
              onClose={() => onClose?.(notification.id || notification.achievement.id)}
              onClick={onViewAll}
              position="top-right"
            />
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}
