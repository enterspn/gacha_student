import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { CyberCard, CyberButton } from '../ui/CyberComponents'
import RarityAnimation from './RarityAnimation'
import GachaThreeEffect from './GachaThreeEffect'
import { X } from 'lucide-react'

/**
 * Enhanced card reveal animation with rarity-based effects
 * @param {{ theme: string, result?: { char?: any, rarity?: number }, onClose?: () => void, buttonLabel?: string, cyberMode?: boolean, isNew?: boolean, allowSkip?: boolean }} props
 */
export default function CardReveal({
  theme,
  result,
  onClose,
  buttonLabel = 'ยืนยันการรับ',
  cyberMode = false,
  isNew = false,
  allowSkip = true
}) {
  const [phase, setPhase] = useState('animate') // animate | show
  const [showSkip, setShowSkip] = useState(false)
  const [nameRevealed, setNameRevealed] = useState(false)

  useEffect(() => {
    // Show skip button after 1 second
    const skipTimer = setTimeout(() => setShowSkip(true), 1000)

    // Auto-advance based on rarity
    const rarity = result?.rarity || result?.char?.rarity || 3
    const animDuration = rarity === 5 ? 4000 : rarity === 4 ? 2500 : 1500

    const t = setTimeout(() => {
      setPhase('show')
      // Typewriter effect for name
      setTimeout(() => setNameRevealed(true), 300)
    }, animDuration)

    return () => {
      clearTimeout(t)
      clearTimeout(skipTimer)
    }
  }, [theme, result])

  const handleSkip = () => {
    setPhase('show')
    setNameRevealed(true)
  }

  if (!result || !result.char) return null

  const { char } = result
  const rarity = result.rarity || char.rarity || 1

  // 5★ = ทอง (Gold), 4★ = ม่วง, 3★ = น้ำเงิน
  const rarityColors = {
    5: { text: 'text-amber-400', border: 'border-amber-500', drop: 'drop-shadow-[0_0_15px_rgba(251,191,36,0.9)]', glow: 'shadow-[0_0_30px_rgba(251,191,36,0.6)]' },
    4: { text: 'text-neon-purple', border: 'border-neon-purple', drop: 'drop-shadow-[0_0_10px_rgba(192,132,252,0.8)]', glow: '' },
    3: { text: 'text-neon-blue', border: 'border-neon-blue', drop: 'drop-shadow-[0_0_10px_rgba(0,243,255,0.8)]', glow: '' },
    1: { text: 'text-white', border: 'border-white', drop: 'drop-shadow-[0_0_5px_rgba(255,255,255,0.5)]', glow: '' }
  }
  const color = rarityColors[rarity] || rarityColors[1]

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 backdrop-blur-md p-4" data-cyber-mode={cyberMode} onClick={() => phase === 'show' && onClose && onClose()}>
      <div className="relative w-full max-w-sm" onClick={(e) => e.stopPropagation()}>
        {/* Skip Button */}
        {allowSkip && showSkip && phase === 'animate' && (
          <motion.button
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            onClick={handleSkip}
            className="absolute top-4 right-4 z-50 flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 border border-white/30 rounded font-mono text-white text-sm transition-all"
          >
            <X className="w-4 h-4" />
            ข้าม
          </motion.button>
        )}

        <AnimatePresence mode="wait">

          {phase === 'animate' && (
            <div className="relative w-full flex flex-col items-center justify-center min-h-[240px]">
              <GachaThreeEffect rarity={rarity} active={true} />
              <RarityAnimation rarity={rarity}>
                <motion.div
                  key="anim"
                  initial={{ scale: 0.5, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 1.5, opacity: 0 }}
                  transition={{ duration: 0.5 }}
                  className="flex flex-col items-center justify-center pointer-events-none relative z-10"
                >
                  <div className="w-32 h-32 relative">
                    <div className="absolute inset-0 border-4 border-t-neon-blue border-r-transparent border-b-neon-pink border-l-transparent rounded-full animate-spin" />
                    <div className="absolute inset-2 border-4 border-t-transparent border-r-neon-yellow border-b-transparent border-l-neon-purple rounded-full animate-[spin_1s_linear_infinite_reverse]" />
                    <div className="absolute inset-0 flex items-center justify-center font-mono text-xs text-white tracking-widest animate-pulse">
                      {rarity === 5 ? 'ระดับตำนาน!' : rarity === 4 ? 'ระดับหายาก!' : 'กำลังถอดรหัส...'}
                    </div>
                  </div>
                </motion.div>
              </RarityAnimation>
            </div>
          )}

          {phase === 'show' && (
            <motion.div
              key="card"
              initial={{ scale: 0.8, opacity: 0, rotateY: 90 }}
              animate={{ scale: 1, opacity: 1, rotateY: 0 }}
              transition={{ type: 'spring', damping: 15 }}
              className="relative"
            >
              {/* NEW Badge */}
              {isNew && (
                <motion.div
                  initial={{ scale: 0, rotate: -45 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ delay: 0.5, type: 'spring', damping: 10 }}
                  className="absolute -top-3 -right-3 z-20 bg-gradient-to-r from-neon-yellow to-neon-pink px-4 py-1 rounded-full border-2 border-white font-bold text-white text-sm shadow-lg"
                >
                  ใหม่!
                </motion.div>
              )}

              <CyberCard className={`p-0 overflow-hidden ${color.border} border-2 ${color.glow || ''} shadow-[0_0_50px_rgba(0,0,0,0.8)]`}>
                <div className="aspect-card relative bg-cyber-dark">
                  <img
                    src={char.imageUrl}
                    alt={char.name}
                    className="w-full h-full object-cover"
                    onError={(e) => { e.target.src = 'https://placehold.co/300x400/1e293b/94a3b8?text=' + encodeURIComponent(char.name) }}
                  />

                  {/* Overlay gradient */}
                  <div className="absolute inset-0 bg-gradient-to-t from-cyber-black via-transparent to-transparent opacity-80" />

                  {/* Rarity Stars */}
                  <div className="absolute top-4 right-4 flex flex-col items-end">
                    <div className={`text-2xl font-bold ${color.text} ${color.drop}`}>
                      {'★'.repeat(rarity)}
                    </div>
                    <div className="text-white/60 text-xs font-mono bg-black/50 px-2 py-0.5 rounded backdrop-blur-sm">
                      {theme === 'football' ? 'ฟุตบอล' : theme === 'anime' ? 'อนิเมะ' : theme === 'famous' ? 'คนดัง' : theme?.toUpperCase()}
                    </div>
                  </div>

                  {/* Name with Typewriter Effect */}
                  <div className="absolute bottom-0 left-0 right-0 p-6">
                    {nameRevealed ? (
                      <motion.h3
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className={`text-3xl font-display font-bold text-white mb-2 uppercase tracking-wide ${color.drop}`}
                      >
                        {char.name.split('').map((letter, i) => (
                          <motion.span
                            key={i}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: i * 0.05 }}
                          >
                            {letter}
                          </motion.span>
                        ))}
                      </motion.h3>
                    ) : (
                      <div className="h-10 mb-2" />
                    )}
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: nameRevealed ? '5rem' : 0 }}
                      transition={{ delay: 0.3 }}
                      className="h-1 bg-gradient-to-r from-neon-blue to-transparent mb-2"
                    />
                  </div>
                </div>

                <div className="p-4 bg-cyber-black/90 border-t border-white/10">
                  {/* Special Effect description by rarity */}
                  <p className="text-white/60 text-xs font-mono mb-3 px-1">
                    Special Effect: {char.specialEffect || (rarity === 5 ? 'ช่วยชีวิต (ขอยกเว้น/คำใบ้)' : rarity === 4 ? 'เลื่อนส่งงานได้ 1 วัน' : 'แลกของจากครูได้')}
                  </p>
                  <CyberButton
                    onClick={onClose}
                    variant="primary"
                    className="w-full justify-center"
                  >
                    {buttonLabel}
                  </CyberButton>
                </div>
              </CyberCard>
            </motion.div>
          )}

        </AnimatePresence>
      </div>
    </div>
  )
}
