import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { CyberCard, CyberButton } from '../ui/CyberComponents'
import { Sparkles, Trophy } from 'lucide-react'

const SEGMENTS = [
  { id: 1, reward: { type: 'points', value: 10 }, label: '10 แต้ม', color: 'from-blue-500 to-blue-600', weight: 3 },
  { id: 2, reward: { type: 'points', value: 25 }, label: '25 แต้ม', color: 'from-purple-500 to-purple-600', weight: 2 },
  { id: 3, reward: { type: 'points', value: 10 }, label: '10 แต้ม', color: 'from-blue-500 to-blue-600', weight: 3 },
  { id: 4, reward: { type: 'stardust', value: 20 }, label: '20 ✨', color: 'from-pink-500 to-pink-600', weight: 2 },
  { id: 5, reward: { type: 'points', value: 10 }, label: '10 แต้ม', color: 'from-blue-500 to-blue-600', weight: 3 },
  { id: 6, reward: { type: 'points', value: 50 }, label: '50 แต้ม', color: 'from-cyan-500 to-cyan-600', weight: 1 },
  { id: 7, reward: { type: 'points', value: 25 }, label: '25 แต้ม', color: 'from-purple-500 to-purple-600', weight: 2 },
  { id: 8, reward: { type: 'points', value: 100 }, label: '100 แต้ม!', color: 'from-yellow-500 to-yellow-600', weight: 0.5 }
]

/**
 * SpinWheel - Daily spin wheel mini-game
 * @param {object} props
 * @param {function} props.onSpin - Callback when spin completes with reward
 * @param {boolean} props.canPlay - Whether player can play today
 */
export default function SpinWheel({ onSpin, canPlay = true }) {
  const [spinning, setSpinning] = useState(false)
  const [rotation, setRotation] = useState(0)
  const [result, setResult] = useState(null)
  const [showResult, setShowResult] = useState(false)

  const selectRandomSegment = () => {
    // Weighted random selection
    const totalWeight = SEGMENTS.reduce((sum, seg) => sum + seg.weight, 0)
    let random = Math.random() * totalWeight

    for (const segment of SEGMENTS) {
      random -= segment.weight
      if (random <= 0) {
        return segment
      }
    }

    return SEGMENTS[0] // Fallback
  }

  const handleSpin = () => {
    if (!canPlay || spinning) return

    setSpinning(true)
    setShowResult(false)

    // Select winning segment
    const winner = selectRandomSegment()
    const segmentAngle = 360 / SEGMENTS.length
    const winnerIndex = SEGMENTS.findIndex(s => s.id === winner.id)

    // Calculate rotation to land on winner (add multiple full rotations for effect)
    const spins = 5 + Math.random() * 2 // 5-7 full rotations
    const targetRotation = (spins * 360) + (winnerIndex * segmentAngle) + (segmentAngle / 2)

    setRotation(targetRotation)

    // Show result after animation
    setTimeout(() => {
      setResult(winner)
      setShowResult(true)
      setSpinning(false)
      if (onSpin) {
        onSpin(winner.reward)
      }
    }, 4000)
  }

  const handleClose = () => {
    setShowResult(false)
    setResult(null)
  }

  return (
    <div className="relative">
      <CyberCard className="p-8">
        <div className="text-center mb-6">
          <h2 className="text-3xl font-display font-bold text-neon-blue mb-2 uppercase tracking-wider">
            วงล้อเสี่ยงโชค
          </h2>
          <p className="text-white/60 font-mono text-sm">
            {canPlay ? 'หมุนวงล้อวันละครั้งเพื่อรับรางวัล!' : 'กลับมาใหม่พรุ่งนี้!'}
          </p>
        </div>

        {/* Wheel Container */}
        <div className="relative w-80 h-80 mx-auto mb-8">
          {/* Pointer */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-2 z-20">
            <motion.div
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ duration: 0.5, repeat: Infinity }}
              className="w-0 h-0 border-l-[20px] border-l-transparent border-r-[20px] border-r-transparent border-t-[30px] border-t-neon-yellow drop-shadow-[0_0_10px_rgba(250,204,21,0.8)]"
            />
          </div>

          {/* Wheel */}
          <motion.div
            className="relative w-full h-full rounded-full overflow-hidden border-4 border-neon-blue shadow-[0_0_30px_rgba(0,243,255,0.5)]"
            animate={{ rotate: rotation }}
            transition={{ duration: 4, ease: [0.25, 0.1, 0.25, 1] }}
          >
            {SEGMENTS.map((segment, index) => {
              const angle = (360 / SEGMENTS.length) * index
              return (
                <div
                  key={segment.id}
                  className={`absolute w-full h-full`}
                  style={{
                    transform: `rotate(${angle}deg)`,
                    transformOrigin: 'center'
                  }}
                >
                  <div
                    className={`absolute top-0 left-1/2 w-1/2 h-1/2 origin-bottom-left bg-gradient-to-br ${segment.color} border-r border-white/20`}
                    style={{
                      clipPath: `polygon(0 0, 100% 0, 100% 100%)`
                    }}
                  >
                    <div
                      className="absolute top-8 right-4 text-white font-bold text-sm transform -rotate-45"
                      style={{ textShadow: '0 2px 4px rgba(0,0,0,0.5)' }}
                    >
                      {segment.label}
                    </div>
                  </div>
                </div>
              )
            })}

            {/* Center Circle */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-16 h-16 rounded-full bg-cyber-black border-4 border-neon-yellow flex items-center justify-center shadow-[0_0_20px_rgba(250,204,21,0.6)]">
              <Sparkles className="w-8 h-8 text-neon-yellow" />
            </div>
          </motion.div>
        </div>

        {/* Spin Button */}
        <div className="text-center">
          <CyberButton
            onClick={handleSpin}
            disabled={!canPlay || spinning}
            variant="primary"
            className="text-2xl px-12 py-4 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {spinning ? 'กำลังหมุน...' : canPlay ? 'หมุนเลย!' : 'เล่นแล้ววันนี้'}
          </CyberButton>
        </div>
      </CyberCard>

      {/* Result Modal */}
      <AnimatePresence>
        {showResult && result && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm"
            onClick={handleClose}
          >
            <motion.div
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.5, opacity: 0 }}
              transition={{ type: 'spring', damping: 15 }}
              className="relative"
              onClick={(e) => e.stopPropagation()}
            >
              <CyberCard className="p-8 max-w-md">
                <div className="text-center">
                  <motion.div
                    animate={{ rotate: [0, 360] }}
                    transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                    className="inline-block mb-4"
                  >
                    <Trophy className="w-20 h-20 text-neon-yellow" />
                  </motion.div>

                  <h3 className="text-3xl font-display font-bold text-neon-yellow mb-4 uppercase">
                    คุณได้รับรางวัล!
                  </h3>

                  <div className="text-6xl font-bold text-white mb-6">
                    {result.reward.type === 'points' ? (
                      <span className="text-neon-blue">+{result.reward.value} แต้ม</span>
                    ) : (
                      <span className="text-neon-purple">+{result.reward.value} ✨</span>
                    )}
                  </div>

                  <CyberButton
                    onClick={handleClose}
                    variant="primary"
                    className="w-full justify-center"
                  >
                    รับรางวัล
                  </CyberButton>
                </div>
              </CyberCard>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
