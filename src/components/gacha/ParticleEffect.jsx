import { motion } from 'framer-motion'
import { useEffect, useState } from 'react'

/**
 * ParticleEffect - Reusable particle/confetti effect component
 * @param {object} props
 * @param {string} props.preset - 'confetti' | 'sparkle' | 'lightning' | 'stars'
 * @param {number} props.count - Number of particles (default: 50)
 * @param {Array<string>} props.colors - Array of color classes
 * @param {number} props.duration - Animation duration in seconds (default: 2)
 * @param {function} props.onComplete - Callback when animation completes
 */
export default function ParticleEffect({ 
  preset = 'confetti', 
  count = 50, 
  colors = ['bg-neon-blue', 'bg-neon-pink', 'bg-neon-yellow', 'bg-neon-purple'],
  duration = 2,
  onComplete
}) {
  const [particles, setParticles] = useState([])

  useEffect(() => {
    // Generate particles
    const newParticles = Array.from({ length: count }, (_, i) => ({
      id: i,
      color: colors[Math.floor(Math.random() * colors.length)],
      ...getParticleConfig(preset, i, count)
    }))
    setParticles(newParticles)

    // Auto cleanup
    const timer = setTimeout(() => {
      if (onComplete) onComplete()
    }, duration * 1000)

    return () => clearTimeout(timer)
  }, [preset, count, duration])

  const getParticleConfig = (preset, index, total) => {
    const angle = (index / total) * Math.PI * 2

    switch (preset) {
      case 'confetti':
        return {
          x: Math.cos(angle) * (200 + Math.random() * 200),
          y: -200 - Math.random() * 300,
          rotate: Math.random() * 720 - 360,
          scale: 0.5 + Math.random() * 0.5,
          shape: Math.random() > 0.5 ? 'square' : 'circle'
        }

      case 'sparkle':
        return {
          x: Math.cos(angle) * (100 + Math.random() * 150),
          y: Math.sin(angle) * (100 + Math.random() * 150),
          rotate: Math.random() * 360,
          scale: 0.3 + Math.random() * 0.7,
          shape: 'star'
        }

      case 'lightning':
        return {
          x: Math.random() * 400 - 200,
          y: Math.random() * 400 - 200,
          rotate: Math.random() * 360,
          scale: 0.5 + Math.random() * 1,
          shape: 'bolt'
        }

      case 'stars':
        return {
          x: Math.cos(angle) * (150 + Math.random() * 250),
          y: Math.sin(angle) * (150 + Math.random() * 250),
          rotate: Math.random() * 360,
          scale: 0.4 + Math.random() * 0.8,
          shape: 'star'
        }

      default:
        return {
          x: Math.cos(angle) * 200,
          y: Math.sin(angle) * 200,
          rotate: 0,
          scale: 1,
          shape: 'circle'
        }
    }
  }

  const renderShape = (particle) => {
    const baseClass = `absolute ${particle.color}`

    switch (particle.shape) {
      case 'square':
        return <div className={`${baseClass} w-3 h-3`} />

      case 'circle':
        return <div className={`${baseClass} w-3 h-3 rounded-full`} />

      case 'star':
        return (
          <div className={`${baseClass} text-2xl`}>
            ★
          </div>
        )

      case 'bolt':
        return (
          <div className={`${baseClass} text-xl`}>
            ⚡
          </div>
        )

      default:
        return <div className={`${baseClass} w-2 h-2 rounded-full`} />
    }
  }

  return (
    <div className="fixed inset-0 pointer-events-none z-50 flex items-center justify-center overflow-hidden">
      {particles.map((particle) => (
        <motion.div
          key={particle.id}
          className="absolute"
          initial={{ 
            x: 0, 
            y: 0, 
            opacity: 1, 
            scale: 0,
            rotate: 0
          }}
          animate={{ 
            x: particle.x, 
            y: particle.y, 
            opacity: 0,
            scale: particle.scale,
            rotate: particle.rotate
          }}
          transition={{ 
            duration: duration,
            ease: preset === 'confetti' ? 'easeOut' : 'easeInOut',
            delay: Math.random() * 0.2
          }}
        >
          {renderShape(particle)}
        </motion.div>
      ))}
    </div>
  )
}

/**
 * Confetti preset - Celebration effect
 */
export function ConfettiEffect({ onComplete }) {
  return (
    <ParticleEffect
      preset="confetti"
      count={60}
      colors={['bg-neon-blue', 'bg-neon-pink', 'bg-neon-yellow', 'bg-neon-purple', 'bg-white']}
      duration={2.5}
      onComplete={onComplete}
    />
  )
}

/**
 * Sparkle preset - Magical effect
 */
export function SparkleEffect({ onComplete }) {
  return (
    <ParticleEffect
      preset="sparkle"
      count={40}
      colors={['bg-neon-yellow', 'bg-white', 'bg-neon-blue']}
      duration={1.5}
      onComplete={onComplete}
    />
  )
}

/**
 * Lightning preset - Electric effect
 */
export function LightningEffect({ onComplete }) {
  return (
    <ParticleEffect
      preset="lightning"
      count={30}
      colors={['bg-neon-purple', 'bg-neon-pink', 'bg-white']}
      duration={1}
      onComplete={onComplete}
    />
  )
}

/**
 * Stars preset - Shooting stars effect
 */
export function StarsEffect({ onComplete }) {
  return (
    <ParticleEffect
      preset="stars"
      count={50}
      colors={['bg-neon-yellow', 'bg-white']}
      duration={2}
      onComplete={onComplete}
    />
  )
}
