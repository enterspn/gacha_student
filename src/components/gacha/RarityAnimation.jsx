import { motion, AnimatePresence } from 'framer-motion'
import { useState, useEffect } from 'react'
import { ConfettiEffect, SparkleEffect, LightningEffect, StarsEffect } from './ParticleEffect'

/**
 * RarityAnimation - Rarity-specific animation wrapper
 * @param {object} props
 * @param {number} props.rarity - 3, 4, or 5 star
 * @param {React.ReactNode} props.children - Content to wrap
 * @param {function} props.onComplete - Callback when animation completes
 */
export default function RarityAnimation({ rarity, children, onComplete }) {
  const [phase, setPhase] = useState('intro') // intro | main | complete
  const [showParticles, setShowParticles] = useState(false)

  useEffect(() => {
    const timeline = async () => {
      // Phase 1: Intro animation
      await delay(500)
      
      // Phase 2: Main animation based on rarity
      setPhase('main')
      setShowParticles(true)
      
      if (rarity === 5) {
        await delay(3000) // Longer for 5-star
      } else if (rarity === 4) {
        await delay(2000)
      } else {
        await delay(1000)
      }
      
      // Phase 3: Complete
      setPhase('complete')
      setShowParticles(false)
      
      if (onComplete) {
        await delay(500)
        onComplete()
      }
    }

    timeline()
  }, [rarity])

  const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms))

  // 3-Star: Simple blue glow
  if (rarity === 3) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ 
          opacity: 1, 
          scale: 1,
          boxShadow: [
            '0 0 20px rgba(0, 243, 255, 0.3)',
            '0 0 40px rgba(0, 243, 255, 0.6)',
            '0 0 20px rgba(0, 243, 255, 0.3)'
          ]
        }}
        transition={{ 
          duration: 1,
          boxShadow: { duration: 2, repeat: Infinity }
        }}
        className="relative"
      >
        {showParticles && <SparkleEffect />}
        {children}
      </motion.div>
    )
  }

  // 4-Star: Purple lightning + particle burst
  if (rarity === 4) {
    return (
      <div className="relative">
        <AnimatePresence>
          {phase === 'intro' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-10"
            >
              <motion.div
                animate={{
                  opacity: [0, 1, 0],
                  scale: [0.8, 1.2, 1]
                }}
                transition={{ duration: 0.5 }}
                className="absolute inset-0 bg-purple-500/20 blur-xl"
              />
            </motion.div>
          )}
        </AnimatePresence>

        <motion.div
          initial={{ opacity: 0, scale: 0.5, rotateY: -90 }}
          animate={{ 
            opacity: 1, 
            scale: 1,
            rotateY: 0,
            boxShadow: [
              '0 0 30px rgba(192, 132, 252, 0.4)',
              '0 0 60px rgba(192, 132, 252, 0.8)',
              '0 0 30px rgba(192, 132, 252, 0.4)'
            ]
          }}
          transition={{ 
            duration: 1,
            boxShadow: { duration: 1.5, repeat: Infinity }
          }}
          className="relative"
        >
          {showParticles && <LightningEffect />}
          
          {/* Lightning bolts */}
          {phase === 'main' && (
            <>
              <motion.div
                initial={{ opacity: 0, pathLength: 0 }}
                animate={{ opacity: [0, 1, 0], pathLength: 1 }}
                transition={{ duration: 0.3, repeat: 3, repeatDelay: 0.2 }}
                className="absolute -top-10 left-1/2 -translate-x-1/2 text-6xl text-purple-400"
              >
                ⚡
              </motion.div>
              <motion.div
                initial={{ opacity: 0, pathLength: 0 }}
                animate={{ opacity: [0, 1, 0], pathLength: 1 }}
                transition={{ duration: 0.3, delay: 0.15, repeat: 3, repeatDelay: 0.2 }}
                className="absolute -bottom-10 left-1/2 -translate-x-1/2 text-6xl text-purple-400"
              >
                ⚡
              </motion.div>
            </>
          )}
          
          {children}
        </motion.div>
      </div>
    )
  }

  // 5-Star: EPIC animation sequence
  if (rarity === 5) {
    return (
      <div className="relative">
        {/* Screen darken */}
        <AnimatePresence>
          {phase === 'intro' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/80 z-40"
            />
          )}
        </AnimatePresence>

        {/* Golden shooting stars */}
        <AnimatePresence>
          {phase === 'main' && (
            <>
              {[...Array(5)].map((_, i) => (
                <motion.div
                  key={i}
                  initial={{ 
                    x: -100, 
                    y: Math.random() * 200 - 100,
                    opacity: 0 
                  }}
                  animate={{ 
                    x: window.innerWidth + 100,
                    y: Math.random() * 200 - 100,
                    opacity: [0, 1, 1, 0]
                  }}
                  transition={{ 
                    duration: 1,
                    delay: i * 0.2,
                    ease: 'easeInOut'
                  }}
                  className="fixed top-1/2 left-0 z-50 pointer-events-none"
                >
                  <div className="text-6xl text-yellow-400">⭐</div>
                </motion.div>
              ))}
            </>
          )}
        </AnimatePresence>

        {/* Main card with effects */}
        <motion.div
          initial={{ opacity: 0, scale: 0, rotateY: -180 }}
          animate={{ 
            opacity: phase === 'intro' ? 0 : 1,
            scale: phase === 'intro' ? 0 : 1,
            rotateY: 0,
            boxShadow: [
              '0 0 40px rgba(250, 204, 21, 0.5)',
              '0 0 80px rgba(250, 204, 21, 1)',
              '0 0 40px rgba(250, 204, 21, 0.5)'
            ]
          }}
          transition={{ 
            duration: 1.5,
            delay: 0.5,
            boxShadow: { duration: 2, repeat: Infinity }
          }}
          className="relative z-50"
        >
          {/* Golden glow */}
          <motion.div
            animate={{
              scale: [1, 1.2, 1],
              opacity: [0.3, 0.6, 0.3]
            }}
            transition={{ duration: 2, repeat: Infinity }}
            className="absolute inset-0 bg-yellow-400/30 blur-3xl -z-10"
          />

          {/* Lightning cracks */}
          {phase === 'main' && (
            <>
              {[...Array(8)].map((_, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, scale: 0 }}
                  animate={{ 
                    opacity: [0, 1, 0],
                    scale: [0, 1, 1.5],
                    rotate: (360 / 8) * i
                  }}
                  transition={{ 
                    duration: 0.5,
                    delay: 1 + (i * 0.1),
                    repeat: 2,
                    repeatDelay: 0.3
                  }}
                  className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-4xl text-yellow-400"
                  style={{ transformOrigin: 'center' }}
                >
                  ⚡
                </motion.div>
              ))}
            </>
          )}

          {/* Confetti */}
          {showParticles && <ConfettiEffect />}
          {showParticles && <StarsEffect />}

          {children}

          {/* Character name typewriter effect (handled by CardReveal) */}
        </motion.div>
      </div>
    )
  }

  // Default fallback
  return <div>{children}</div>
}
