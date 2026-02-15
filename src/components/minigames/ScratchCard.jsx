import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { CyberCard, CyberButton } from '../ui/CyberComponents'
import { Sparkles, Trophy, Star } from 'lucide-react'

const PRIZES = [
  { symbol: '⭐', value: 10, label: '10 แต้ม', rarity: 'ทั่วไป', color: 'text-blue-400' },
  { symbol: '💎', value: 30, label: '30 แต้ม', rarity: 'พิเศษ', color: 'text-purple-400' },
  { symbol: '👑', value: 50, label: '50 แต้ม', rarity: 'หายาก', color: 'text-cyan-400' },
  { symbol: '🏆', value: 100, label: '100 แต้ม', rarity: 'ตำนาน', color: 'text-yellow-400' }
]

/**
 * ScratchCard - Daily scratch card mini-game
 * @param {object} props
 * @param {function} props.onComplete - Callback when scratch completes with reward
 * @param {boolean} props.canPlay - Whether player can play today
 */
export default function ScratchCard({ onComplete, canPlay = true }) {
  const canvasRef = useRef(null)
  const [isScratching, setIsScratching] = useState(false)
  const [scratchProgress, setScratchProgress] = useState(0)
  const [revealed, setRevealed] = useState(false)
  const [prize, setPrize] = useState(null)
  const [grid, setGrid] = useState([])
  const [showResult, setShowResult] = useState(false)

  // Generate scratch card grid (no canvas init here — done after layout)
  useEffect(() => {
    if (canPlay && grid.length === 0) {
      generateGridOnly()
    }
  }, [canPlay])

  const generateGridOnly = () => {
    // Determine winning prize (weighted random)
    const weights = [50, 30, 15, 5] // common, uncommon, rare, legendary
    const totalWeight = weights.reduce((a, b) => a + b, 0)
    let random = Math.random() * totalWeight

    let winningPrize = PRIZES[0]
    for (let i = 0; i < PRIZES.length; i++) {
      random -= weights[i]
      if (random <= 0) {
        winningPrize = PRIZES[i]
        break
      }
    }

    // Create 3x3 grid with at least 3 matching symbols
    const newGrid = []
    const positions = [0, 1, 2, 3, 4, 5, 6, 7, 8]

    // Place 3 winning symbols randomly
    const winningPositions = []
    for (let i = 0; i < 3; i++) {
      const randomIndex = Math.floor(Math.random() * positions.length)
      winningPositions.push(positions[randomIndex])
      positions.splice(randomIndex, 1)
    }

    // Fill grid
    for (let i = 0; i < 9; i++) {
      if (winningPositions.includes(i)) {
        newGrid.push(winningPrize)
      } else {
        // Random other symbol
        const otherPrizes = PRIZES.filter(p => p.symbol !== winningPrize.symbol)
        newGrid.push(otherPrizes[Math.floor(Math.random() * otherPrizes.length)])
      }
    }

    setGrid(newGrid)
    setPrize(winningPrize)
  }

  // Init canvas after grid is rendered so container has correct size
  useEffect(() => {
    if (grid.length === 0) return
    const canvas = canvasRef.current
    if (!canvas) return
    const tick = requestAnimationFrame(() => {
      initCanvas()
    })
    return () => cancelAnimationFrame(tick)
  }, [grid.length])

  // Prevent page scroll while scratching on touch devices (requires passive: false)
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || revealed) return
    const prevent = (e) => e.preventDefault()
    canvas.addEventListener('touchmove', prevent, { passive: false })
    return () => canvas.removeEventListener('touchmove', prevent)
  }, [revealed])

  const initCanvas = () => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    const rect = canvas.getBoundingClientRect()
    const w = Math.max(rect.width, 280)
    const h = Math.max(rect.height, 280)

    canvas.width = w * 2
    canvas.height = h * 2
    ctx.scale(2, 2)

    const gradient = ctx.createLinearGradient(0, 0, w, h)
    gradient.addColorStop(0, '#4a5568')
    gradient.addColorStop(0.5, '#718096')
    gradient.addColorStop(1, '#4a5568')
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, w, h)

    ctx.fillStyle = 'rgba(255, 255, 255, 0.1)'
    for (let i = 0; i < 100; i++) {
      ctx.fillRect(Math.random() * w, Math.random() * h, 2, 2)
    }
    ctx.fillStyle = 'rgba(255, 255, 255, 0.3)'
    ctx.font = 'bold 24px monospace'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText('ขูดตรงนี้', w / 2, h / 2)
  }

  const SCRATCH_RADIUS = 56 // larger for touch; in display pixels (ctx is scaled 2x)

  const scratch = (e) => {
    if (!isScratching || revealed) return
    if (e.cancelable && e.type === 'touchmove') e.preventDefault()

    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    const rect = canvas.getBoundingClientRect()
    const clientX = e.clientX ?? e.touches?.[0]?.clientX
    const clientY = e.clientY ?? e.touches?.[0]?.clientY
    if (clientX == null || clientY == null) return

    const x = clientX - rect.left
    const y = clientY - rect.top

    ctx.globalCompositeOperation = 'destination-out'
    ctx.beginPath()
    ctx.arc(x, y, SCRATCH_RADIUS, 0, Math.PI * 2)
    ctx.fill()

    // Calculate scratch progress
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
    const pixels = imageData.data
    let transparent = 0

    for (let i = 3; i < pixels.length; i += 4) {
      if (pixels[i] === 0) transparent++
    }

    const progress = (transparent / (pixels.length / 4)) * 100
    setScratchProgress(progress)

    if (progress > 60 && !revealed) {
      setRevealed(true)
      setTimeout(() => {
        setShowResult(true)
        if (onComplete) {
          onComplete({ type: 'points', value: prize.value })
        }
      }, 500)
    }
  }

  const handleMouseDown = () => setIsScratching(true)
  const handleMouseUp = () => setIsScratching(false)

  const handleClose = () => {
    setShowResult(false)
  }

  if (!canPlay) {
    return (
      <CyberCard className="p-8 text-center">
        <Sparkles className="w-16 h-16 text-white/30 mx-auto mb-4" />
        <h3 className="text-2xl font-display font-bold text-white/60 mb-2">
          วันนี้คุณใช้บัตรขูดแล้ว
        </h3>
        <p className="text-white/40 font-mono">กลับมารับบัตรใบใหม่ได้ในวันพรุ่งนี้!</p>
      </CyberCard>
    )
  }

  return (
    <div className="relative">
      <CyberCard className="p-8">
        <div className="text-center mb-6">
          <h2 className="text-3xl font-display font-bold text-neon-pink mb-2 uppercase tracking-wider">
            บัตรขูดนำโชค
          </h2>
          <p className="text-white/60 font-mono text-sm">
            ขูดบัตรเพื่อลุ้นรางวัล! จับคู่สัญลักษณ์ให้ครบ 3 เพื่อชนะ!
          </p>
        </div>

        {/* Scratch Card — fixed aspect so overlay matches grid after layout */}
        <div className="relative w-full max-w-md mx-auto mb-6 aspect-square min-h-[280px]">
          {/* Grid Background */}
          <div className="absolute inset-0 grid grid-cols-3 gap-2 p-4 bg-cyber-black border-2 border-neon-pink rounded-lg">
            {grid.map((item, index) => (
              <div
                key={index}
                className="aspect-square bg-gradient-to-br from-cyber-dark to-cyber-black border border-white/10 rounded flex items-center justify-center"
              >
                <span className={`text-5xl ${item.color}`}>
                  {item.symbol}
                </span>
              </div>
            ))}
          </div>

          {/* Scratch Canvas Overlay */}
          {!revealed && (
            <canvas
              ref={canvasRef}
              className="absolute inset-0 cursor-pointer touch-none"
              style={{ width: '100%', height: '100%' }}
              onMouseDown={handleMouseDown}
              onMouseUp={handleMouseUp}
              onMouseMove={scratch}
              onMouseLeave={handleMouseUp}
              onTouchStart={handleMouseDown}
              onTouchEnd={handleMouseUp}
              onTouchMove={(e) => { e.preventDefault(); scratch(e) }}
            />
          )}
        </div>

        {/* Progress */}
        {!revealed && (
          <div className="text-center">
            <div className="text-white/60 font-mono text-sm mb-2">
              ความคืบหน้าการขูด: {Math.round(scratchProgress)}%
            </div>
            <div className="w-full max-w-md mx-auto h-2 bg-cyber-dark rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-gradient-to-r from-neon-pink to-neon-purple"
                initial={{ width: 0 }}
                animate={{ width: `${scratchProgress}%` }}
                transition={{ duration: 0.1 }}
              />
            </div>
          </div>
        )}

        {revealed && !showResult && (
          <div className="text-center">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="text-neon-pink font-mono text-xl"
            >
              กำลังเปิดเผยรางวัล...
            </motion.div>
          </div>
        )}
      </CyberCard>

      {/* Result Modal */}
      <AnimatePresence>
        {showResult && prize && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm"
            onClick={handleClose}
          >
            <motion.div
              initial={{ scale: 0.5, opacity: 0, rotateY: -180 }}
              animate={{ scale: 1, opacity: 1, rotateY: 0 }}
              exit={{ scale: 0.5, opacity: 0 }}
              transition={{ type: 'spring', damping: 15 }}
              className="relative"
              onClick={(e) => e.stopPropagation()}
            >
              <CyberCard className="p-8 max-w-md">
                <div className="text-center">
                  <motion.div
                    animate={{
                      scale: [1, 1.2, 1],
                      rotate: [0, 10, -10, 0]
                    }}
                    transition={{ duration: 0.5, repeat: Infinity, repeatDelay: 1 }}
                    className="text-8xl mb-4"
                  >
                    {prize.symbol}
                  </motion.div>

                  <h3 className="text-3xl font-display font-bold text-neon-pink mb-2 uppercase">
                    คุณได้รับรางวัล!
                  </h3>

                  <div className="text-sm text-white/60 font-mono mb-4 uppercase">
                    {prize.rarity}
                  </div>

                  <div className="text-6xl font-bold text-neon-yellow mb-6">
                    +{prize.value} แต้ม
                  </div>

                  <div className="bg-cyber-black/50 border border-neon-pink/30 rounded p-4 mb-6">
                    <div className="text-white/80 font-mono text-sm">
                      พบสัญลักษณ์ {prize.symbol} ทั้งหมด 3 อัน!
                    </div>
                  </div>

                  <CyberButton
                    onClick={handleClose}
                    variant="secondary"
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
