import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Gift, Check, Lock, Sparkles } from 'lucide-react'
import { getSetProgress, claimSetBonus } from '../../firebase/services'
import { CyberButton } from '../ui/CyberComponents'

export default function SetBonusCard({ set, studentId }) {
  const [progress, setProgress] = useState(null)
  const [loading, setLoading] = useState(true)
  const [claiming, setClaiming] = useState(false)

  useEffect(() => {
    const loadProgress = async () => {
      try {
        const prog = await getSetProgress(studentId, set.id)
        setProgress(prog)
      } catch (error) {
        console.error('Error loading set progress:', error)
      } finally {
        setLoading(false)
      }
    }
    loadProgress()
  }, [studentId, set.id])

  const handleClaim = async () => {
    if (!progress?.canClaim) return

    setClaiming(true)
    try {
      await claimSetBonus(studentId, set.id)
      setProgress(prev => ({ ...prev, claimedBonus: true, canClaim: false }))
    } catch (error) {
      console.error('Error claiming bonus:', error)
    } finally {
      setClaiming(false)
    }
  }

  if (loading) {
    return (
      <div className="bg-cyber-dark/50 border border-white/10 rounded-lg p-4 animate-pulse">
        <div className="h-6 bg-white/10 rounded w-1/2 mb-2" />
        <div className="h-4 bg-white/10 rounded w-3/4 mb-4" />
        <div className="h-2 bg-white/10 rounded w-full" />
      </div>
    )
  }

  const bonusTypeIcon = () => {
    switch (set.bonus.type) {
      case 'stardust': return '✨'
      case 'points': return '⭐'
      case 'title': return '👑'
      default: return '🎁'
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className={`
        relative bg-cyber-dark/50 border rounded-lg p-4 transition-all
        ${progress?.isCompleted
          ? 'border-neon-blue/50 shadow-[0_0_15px_rgba(0,243,255,0.2)]'
          : 'border-white/10'
        }
      `}
    >
      {/* Set Header */}
      <div className="flex items-start justify-between mb-3">
        <div>
          <h3 className="font-display font-bold text-white">{set.name}</h3>
          <p className="text-white/40 text-sm">{set.description}</p>
        </div>
        {progress?.isCompleted && (
          <div className="px-2 py-1 bg-neon-blue/20 border border-neon-blue text-neon-blue rounded text-xs font-mono">
            สำเร็จแล้ว
          </div>
        )}
      </div>

      {/* Progress Bar */}
      <div className="mb-4">
        <div className="flex justify-between text-xs text-white/40 mb-1">
          <span>ความคืบหน้า</span>
          <span>{progress?.collected?.length || 0} / {set.characters.length}</span>
        </div>
        <div className="h-2 bg-cyber-black rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${progress?.progress || 0}%` }}
            transition={{ duration: 0.5 }}
            className={`h-full rounded-full ${progress?.isCompleted
                ? 'bg-gradient-to-r from-neon-blue to-neon-purple'
                : 'bg-white/20'
              }`}
          />
        </div>
      </div>

      {/* Bonus Reward */}
      <div className={`
        p-3 rounded-lg mb-4 flex items-center justify-between
        ${progress?.claimedBonus
          ? 'bg-green-500/10 border border-green-500/30'
          : progress?.isCompleted
            ? 'bg-neon-yellow/10 border border-neon-yellow/30'
            : 'bg-white/5 border border-white/10'
        }
      `}>
        <div className="flex items-center gap-3">
          <div className={`
            w-10 h-10 rounded-full flex items-center justify-center text-xl
            ${progress?.claimedBonus ? 'bg-green-500/20' : 'bg-white/10'}
          `}>
            {progress?.claimedBonus ? <Check className="w-5 h-5 text-green-400" /> : bonusTypeIcon()}
          </div>
          <div>
            <p className="text-white font-bold text-sm">รางวัลโบนัส</p>
            <p className="text-white/60 text-xs">{set.bonus.description}</p>
          </div>
        </div>

        {progress?.canClaim && !progress?.claimedBonus && (
          <CyberButton
            onClick={handleClaim}
            disabled={claiming}
            variant="primary"
            className="text-xs px-3 py-1"
          >
            {claiming ? '...' : 'กดรับ'}
          </CyberButton>
        )}

        {progress?.claimedBonus && (
          <div className="flex items-center gap-1 text-green-400 text-xs font-mono">
            <Check className="w-4 h-4" />
            รับแล้ว
          </div>
        )}

        {!progress?.isCompleted && !progress?.claimedBonus && (
          <div className="flex items-center gap-1 text-white/30 text-xs">
            <Lock className="w-4 h-4" />
            ล็อคอยู่
          </div>
        )}
      </div>

      {/* Character Preview (show first 5) */}
      <div className="flex items-center gap-1">
        {set.characters.slice(0, 5).map((charId, index) => {
          const isCollected = progress?.collected?.includes(charId)
          return (
            <div
              key={charId}
              className={`
                w-8 h-8 rounded border flex items-center justify-center text-xs
                ${isCollected
                  ? 'bg-neon-blue/20 border-neon-blue text-neon-blue'
                  : 'bg-white/5 border-white/10 text-white/20'
                }
              `}
            >
              {isCollected ? '✓' : index + 1}
            </div>
          )
        })}
        {set.characters.length > 5 && (
          <span className="text-white/30 text-xs ml-2">อีก {set.characters.length - 5} ตัว</span>
        )}
      </div>

      {/* Completion Effect */}
      {progress?.isCompleted && !progress?.claimedBonus && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="absolute inset-0 pointer-events-none rounded-lg overflow-hidden"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-neon-blue/5 to-neon-purple/5 animate-pulse" />
        </motion.div>
      )}
    </motion.div>
  )
}
