import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useAuth } from '../contexts/AuthContext'
import Navbar from '../components/layout/Navbar'
import { CyberCard } from '../components/ui/CyberComponents'
import CyberpunkLayout from '../components/layout/CyberpunkLayout'
import SpinWheel from '../components/minigames/SpinWheel'
import QuizChallenge from '../components/minigames/QuizChallenge'
import ScratchCard from '../components/minigames/ScratchCard'
import {
  getDailyGameStatus,
  recordGamePlay,
  getQuizQuestions,
  canPlayDailyGame
} from '../firebase/services'
import { Gamepad2, Brain, Sparkles, Clock, Trophy } from 'lucide-react'

export default function MiniGamesPage() {
  const { user, refreshUser } = useAuth()
  const [loading, setLoading] = useState(true)
  const [gameStatus, setGameStatus] = useState({})
  const [selectedGame, setSelectedGame] = useState(null)
  const [quizQuestions, setQuizQuestions] = useState([])
  const [totalEarnings, setTotalEarnings] = useState(0)

  const studentDocId = user?.id ?? user?.studentId

  useEffect(() => {
    if (studentDocId) {
      loadGameStatus()
    } else {
      setLoading(false)
    }
  }, [studentDocId])

  const loadGameStatus = async () => {
    if (!studentDocId) return
    try {
      setLoading(true)
      const status = await getDailyGameStatus(studentDocId)
      setGameStatus(status)

      // Calculate total earnings today
      const earnings = Object.values(status).reduce((sum, game) => {
        if (game.played && game.reward) {
          return sum + game.reward.value
        }
        return sum
      }, 0)
      setTotalEarnings(earnings)

      setLoading(false)
    } catch (error) {
      console.error('Error loading game status:', error)
      setLoading(false)
    }
  }

  const handleGameSelect = async (gameType) => {
    if (gameType === 'quiz') {
      // Load quiz questions
      try {
        const questions = await getQuizQuestions(null, 5)
        setQuizQuestions(questions)
      } catch (error) {
        console.error('Error loading quiz questions:', error)
      }
    }
    setSelectedGame(gameType)
  }

  const handleGameComplete = async (gameType, reward) => {
    if (!studentDocId) return
    try {
      await recordGamePlay(studentDocId, gameType, reward)
      await refreshUser()
      await loadGameStatus()
      setSelectedGame(null)
    } catch (error) {
      console.error('Error recording game play:', error)
      alert(error.message || 'ไม่สามารถบันทึกข้อมูลการเล่นเกมได้')
    }
  }

  const getTimeUntilMidnight = () => {
    const now = new Date()
    const midnight = new Date()
    midnight.setHours(24, 0, 0, 0)
    const diff = midnight - now
    const hours = Math.floor(diff / (1000 * 60 * 60))
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
    return `${hours} ชม. ${minutes} น.`
  }

  if (loading) {
    return (
      <CyberpunkLayout>
        <Navbar />
        <main className="pt-16 md:pt-24 flex items-center justify-center min-h-[60vh]">
          <div className="text-white font-mono">กำลังโหลดเกม...</div>
        </main>
      </CyberpunkLayout>
    )
  }

  // If a game is selected, show that game
  const BackBar = () => (
    <div className="sticky top-0 z-10 bg-cyber-black/95 backdrop-blur-md border-b border-white/10 safe-area-inset-top">
      <button
        onClick={() => setSelectedGame(null)}
        className="w-full flex items-center gap-3 px-4 py-4 min-h-[48px] text-white/80 hover:text-white hover:bg-white/5 transition-colors touch-manipulation"
      >
        <span className="text-2xl" aria-hidden>←</span>
        <span className="font-mono text-sm md:text-base">กลับสู่หน้าเกม</span>
      </button>
    </div>
  )

  if (selectedGame === 'spinWheel') {
    return (
      <CyberpunkLayout>
        <Navbar />
        <BackBar />
        <div className="max-w-2xl mx-auto py-4 px-4 pb-8 safe-area-inset-bottom pt-4">
          <SpinWheel
            canPlay={!gameStatus.spinWheel?.played}
            onSpin={(reward) => handleGameComplete('spinWheel', reward)}
          />
        </div>
      </CyberpunkLayout>
    )
  }

  if (selectedGame === 'quiz') {
    return (
      <CyberpunkLayout>
        <Navbar />
        <BackBar />
        <div className="max-w-2xl mx-auto py-4 px-4 pb-8 safe-area-inset-bottom pt-4">
          <QuizChallenge
            questions={quizQuestions}
            canPlay={!gameStatus.quiz?.played}
            onComplete={(reward) => handleGameComplete('quiz', reward)}
          />
        </div>
      </CyberpunkLayout>
    )
  }

  if (selectedGame === 'scratchCard') {
    return (
      <CyberpunkLayout>
        <Navbar />
        <BackBar />
        <div className="max-w-2xl mx-auto py-4 px-4 pb-8 safe-area-inset-bottom pt-4">
          <ScratchCard
            canPlay={!gameStatus.scratchCard?.played}
            onComplete={(reward) => handleGameComplete('scratchCard', reward)}
          />
        </div>
      </CyberpunkLayout>
    )
  }

  // Main games hub
  return (
    <CyberpunkLayout>
      <Navbar />
      <main className="pt-16 md:pt-24 pb-24 md:pb-12">
      <div className="max-w-6xl mx-auto py-6 sm:py-8 px-4">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8 md:mb-12"
        >
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-display font-bold text-transparent bg-clip-text bg-gradient-to-r from-neon-blue via-neon-pink to-neon-yellow mb-3 md:mb-4 uppercase tracking-wider">
            เกมรายวัน
          </h1>
          <p className="text-white/60 font-mono text-sm sm:text-lg">
            เล่นวันละครั้งเพื่อรับรางวัลสุดพิเศษ!
          </p>
        </motion.div>

        {/* Stats Bar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <CyberCard className="mb-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center">
                <div className="text-white/60 font-mono text-sm mb-1">รายได้วันนี้</div>
                <div className="text-3xl font-bold text-neon-yellow">
                  +{totalEarnings} แต้ม
                </div>
              </div>
              <div className="text-center">
                <div className="text-white/60 font-mono text-sm mb-1">เกมที่เล่นแล้ว</div>
                <div className="text-3xl font-bold text-neon-blue">
                  {Object.values(gameStatus).filter(g => g.played).length}/3
                </div>
              </div>
              <div className="text-center">
                <div className="text-white/60 font-mono text-sm mb-1">รีเซ็ตในอีก</div>
                <div className="text-3xl font-bold text-neon-pink flex items-center justify-center gap-2">
                  <Clock className="w-6 h-6" />
                  {getTimeUntilMidnight()}
                </div>
              </div>
            </div>
          </CyberCard>
        </motion.div>

        {/* Game Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Spin Wheel */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <CyberCard className="h-full hover:border-neon-blue/50 transition-all cursor-pointer group">
              <div className="text-center p-6">
                <motion.div
                  animate={{ rotate: gameStatus.spinWheel?.played ? 0 : 360 }}
                  transition={{ duration: 3, repeat: gameStatus.spinWheel?.played ? 0 : Infinity, ease: 'linear' }}
                  className="inline-block mb-4"
                >
                  <Gamepad2 className={`w-16 h-16 ${gameStatus.spinWheel?.played ? 'text-white/30' : 'text-neon-blue'}`} />
                </motion.div>

                <h3 className="text-2xl font-display font-bold text-white mb-2 uppercase">
                  วงล้อเสี่ยงโชค
                </h3>

                <p className="text-white/60 font-mono text-sm mb-4">
                  หมุนวงล้อเพื่อรับรางวัลแบบสุ่ม!
                </p>

                <div className="bg-cyber-black/50 border border-white/10 rounded p-3 mb-4">
                  <div className="text-xs text-white/60 mb-1">รางวัลที่เป็นไปได้</div>
                  <div className="text-sm text-neon-yellow font-mono">
                    10-100 แต้ม หรือ 20 ✨
                  </div>
                </div>

                {gameStatus.spinWheel?.played ? (
                  <div className="flex items-center justify-center gap-2 text-green-400 font-mono">
                    <Trophy className="w-5 h-5" />
                    <span>เล่นแล้ววันนี้ ✓</span>
                  </div>
                ) : (
                  <button
                    onClick={() => handleGameSelect('spinWheel')}
                    className="w-full min-h-touch py-3 sm:py-2 bg-neon-blue/10 border border-neon-blue text-neon-blue rounded font-mono uppercase tracking-wider hover:bg-neon-blue/20 transition-all group-hover:shadow-[0_0_15px_rgba(0,243,255,0.5)] touch-manipulation"
                  >
                    เล่นเลย
                  </button>
                )}
              </div>
            </CyberCard>
          </motion.div>

          {/* Quiz Challenge */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <CyberCard className="h-full hover:border-neon-green/50 transition-all cursor-pointer group">
              <div className="text-center p-6">
                <motion.div
                  animate={{ scale: gameStatus.quiz?.played ? 1 : [1, 1.1, 1] }}
                  transition={{ duration: 2, repeat: gameStatus.quiz?.played ? 0 : Infinity }}
                  className="inline-block mb-4"
                >
                  <Brain className={`w-16 h-16 ${gameStatus.quiz?.played ? 'text-white/30' : 'text-neon-green'}`} />
                </motion.div>

                <h3 className="text-2xl font-display font-bold text-white mb-2 uppercase">
                  ตอบคำถามท้าทาย
                </h3>

                <p className="text-white/60 font-mono text-sm mb-4">
                  ตอบคำถาม 5 ข้อเพื่อรับแต้ม!
                </p>

                <div className="bg-cyber-black/50 border border-white/10 rounded p-3 mb-4">
                  <div className="text-xs text-white/60 mb-1">รางวัลที่เป็นไปได้</div>
                  <div className="text-sm text-neon-yellow font-mono">
                    สูงสุด 150 แต้ม
                  </div>
                </div>

                {gameStatus.quiz?.played ? (
                  <div className="flex items-center justify-center gap-2 text-green-400 font-mono">
                    <Trophy className="w-5 h-5" />
                    <span>เล่นแล้ววันนี้ ✓</span>
                  </div>
                ) : (
                  <button
                    onClick={() => handleGameSelect('quiz')}
                    className="w-full min-h-touch py-3 sm:py-2 bg-green-500/10 border border-green-500 text-green-400 rounded font-mono uppercase tracking-wider hover:bg-green-500/20 transition-all group-hover:shadow-[0_0_15px_rgba(34,197,94,0.5)] touch-manipulation"
                  >
                    เล่นเลย
                  </button>
                )}
              </div>
            </CyberCard>
          </motion.div>

          {/* Scratch Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <CyberCard className="h-full hover:border-neon-pink/50 transition-all cursor-pointer group">
              <div className="text-center p-6">
                <motion.div
                  animate={{
                    scale: gameStatus.scratchCard?.played ? 1 : [1, 1.2, 1],
                    rotate: gameStatus.scratchCard?.played ? 0 : [0, 10, -10, 0]
                  }}
                  transition={{ duration: 2, repeat: gameStatus.scratchCard?.played ? 0 : Infinity }}
                  className="inline-block mb-4"
                >
                  <Sparkles className={`w-16 h-16 ${gameStatus.scratchCard?.played ? 'text-white/30' : 'text-neon-pink'}`} />
                </motion.div>

                <h3 className="text-2xl font-display font-bold text-white mb-2 uppercase">
                  บัตรขูดนำโชค
                </h3>

                <p className="text-white/60 font-mono text-sm mb-4">
                  ขูดบัตรเพื่อลุ้นรับรางวัล!
                </p>

                <div className="bg-cyber-black/50 border border-white/10 rounded p-3 mb-4">
                  <div className="text-xs text-white/60 mb-1">รางวัลที่เป็นไปได้</div>
                  <div className="text-sm text-neon-yellow font-mono">
                    10-100 แต้ม
                  </div>
                </div>

                {gameStatus.scratchCard?.played ? (
                  <div className="flex items-center justify-center gap-2 text-green-400 font-mono">
                    <Trophy className="w-5 h-5" />
                    <span>เล่นแล้ววันนี้ ✓</span>
                  </div>
                ) : (
                  <button
                    onClick={() => handleGameSelect('scratchCard')}
                    className="w-full min-h-touch py-3 sm:py-2 bg-neon-pink/10 border border-neon-pink text-neon-pink rounded font-mono uppercase tracking-wider hover:bg-neon-pink/20 transition-all group-hover:shadow-[0_0_15px_rgba(255,0,255,0.5)] touch-manipulation"
                  >
                    เล่นเลย
                  </button>
                )}
              </div>
            </CyberCard>
          </motion.div>
        </div>

        {/* Info Section */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-8"
        >
          <CyberCard>
            <h3 className="text-xl font-display font-bold text-neon-blue mb-4 uppercase">
              วิธีการเล่น
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-white/80 font-mono text-sm">
              <div>
                <div className="text-neon-blue font-bold mb-2">1. เล่นทุกวัน</div>
                <div>สามารถเล่นได้เกมละหนึ่งครั้งต่อวันเท่านั้น รีเซ็ตตอนเที่ยงคืน</div>
              </div>
              <div>
                <div className="text-neon-pink font-bold mb-2">2. รับรางวัล</div>
                <div>รับแต้มและเศษดาวเพื่อใช้ในระบบกาชาและร้านค้า</div>
              </div>
              <div>
                <div className="text-neon-yellow font-bold mb-2">3. กลับมาใหม่</div>
                <div>กลับมาเล่นใหม่ในวันพรุ่งนี้เพื่อรับรางวัลเพิ่ม!</div>
              </div>
            </div>
          </CyberCard>
        </motion.div>
      </div>
      </main>
    </CyberpunkLayout>
  )
}
