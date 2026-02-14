import { useState, useEffect } from 'react'
import { useNavigate, Navigate, Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Flame, Star, Gift, Check, X } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import CyberpunkLayout from '../components/layout/CyberpunkLayout'
import { CyberCard, CyberInput, CyberButton } from '../components/ui/CyberComponents'
import { updateLoginStreak, getDailyLoginInfo, generateDailyQuestsForStudent } from '../firebase/services'

const DAILY_REWARDS = [
  { day: 1, type: 'points', value: 100, icon: '★' },
  { day: 2, type: 'stardust', value: 25, icon: '✨' },
  { day: 3, type: 'points', value: 150, icon: '★' },
  { day: 4, type: 'stardust', value: 50, icon: '✨' },
  { day: 5, type: 'points', value: 200, icon: '★' },
  { day: 6, type: 'mystery', value: 100, icon: '🎁' },
  { day: 7, type: 'ticket', value: 1, item: '4★ Ticket', icon: '🎫' },
]

function DailyRewardModal({ reward, streak, onClose }) {
  const formatReward = () => {
    if (reward.type === 'points') {
      return `+${reward.value} แต้ม`
    } else if (reward.type === 'stardust') {
      return `+${reward.value} เศษดาว`
    } else if (reward.type === 'ticket') {
      return `+ตั๋วการันตี 4★`
    } else if (reward.type === 'mystery') {
      return `+${reward.value} กล่องสุ่ม`
    }
    return ''
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="relative bg-cyber-dark border border-neon-yellow/50 rounded-xl p-8 max-w-sm w-full mx-4"
      >
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1 rounded-full bg-white/10 hover:bg-white/20 transition-colors"
        >
          <X className="w-5 h-5 text-white/60" />
        </button>

        {/* Header */}
        <div className="text-center mb-6">
          <div className="flex items-center justify-center gap-2 mb-2">
            <Flame className="w-6 h-6 text-orange-500 fill-orange-500" />
            <span className="text-orange-500 font-mono uppercase tracking-wider">ครั้งที่ {streak}</span>
          </div>
          <h2 className="text-2xl font-bold text-white uppercase tracking-wider">
            โบนัสล็อกอินรายวัน!
          </h2>
        </div>

        {/* Reward */}
        <div className="flex flex-col items-center gap-4 mb-6">
          <motion.div
            animate={{
              scale: [1, 1.2, 1],
              rotate: [0, 5, -5, 0]
            }}
            transition={{ duration: 2, repeat: Infinity }}
            className="w-24 h-24 rounded-xl bg-gradient-to-br from-neon-yellow/30 to-amber-600/30 border border-neon-yellow/50 flex items-center justify-center text-5xl"
          >
            {reward.icon}
          </motion.div>
          <div className="text-center">
            <p className="text-neon-yellow font-mono text-xl font-bold">{formatReward()}</p>
            <p className="text-white/40 text-sm mt-1">รับเข้าบัญชีของคุณเรียบร้อย!</p>
          </div>
        </div>

        {/* Claim button */}
        <CyberButton
          onClick={onClose}
          variant="primary"
          className="w-full"
        >
          <Check className="w-4 h-4 mr-2" />
          รับรางวัล
        </CyberButton>

        {/* Confetti effect */}
        {[...Array(12)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-3 h-3 rounded-full"
            style={{
              background: ['#ffd700', '#00f3ff', '#ff00ff'][i % 3],
              left: '50%',
              top: '50%'
            }}
            initial={{
              x: 0,
              y: 0,
              opacity: 1
            }}
            animate={{
              x: (Math.random() - 0.5) * 400,
              y: (Math.random() - 0.5) * 400,
              opacity: 0
            }}
            transition={{
              duration: 1 + Math.random(),
              delay: 0.2,
              ease: 'easeOut'
            }}
          />
        ))}
      </motion.div>
    </motion.div>
  )
}

export default function LoginPage() {
  const [studentId, setStudentId] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [showRewardModal, setShowRewardModal] = useState(false)
  const [dailyReward, setDailyReward] = useState(null)
  const [streak, setStreak] = useState(0)
  const { user, login } = useAuth()
  const navigate = useNavigate()

  if (user) return <Navigate to="/" replace />

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    const id = studentId.trim()
    const pwd = password.trim()

    if (!id || !pwd) {
      setError('กรุณากรอกข้อมูลให้ครบทุกช่อง')
      return
    }

    setLoading(true)

    try {
      const result = await login(id, pwd)

      if (result.ok) {
        // Process daily login after successful auth
        await processDailyLogin(id)
        navigate('/', { replace: true })
      } else {
        setError(result.message || 'รหัสนักเรียนหรือรหัสผ่านไม่ถูกต้อง')
      }
    } catch (err) {
      console.error('Login error:', err)
      setError('ไม่สามารถเข้าสู่ระบบได้ - กรุณาลองใหม่อีกครั้ง')
    } finally {
      setLoading(false)
    }
  }

  const processDailyLogin = async (studentId) => {
    try {
      // Get student document
      const { getStudent } = await import('../firebase/services')
      const student = await getStudent(studentId)

      if (!student) return

      // Update login streak
      const streakResult = await updateLoginStreak(student.id)

      if (streakResult.isNewLogin && streakResult.reward) {
        // Get reward details
        const dayIndex = (streakResult.streak.current - 1) % 7
        const reward = DAILY_REWARDS[dayIndex]

        setDailyReward(reward)
        setStreak(streakResult.streak.current)
        setShowRewardModal(true)
      }

      // Generate daily quests if new login
      if (streakResult.isNewLogin) {
        await generateDailyQuestsForStudent(student.id)
      }
    } catch (err) {
      console.error('Error processing daily login:', err)
    }
  }

  return (
    <CyberpunkLayout>
      <div className="min-h-screen flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-md relative"
        >
          {/* Decorative glowing orb behind */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-neon-purple/20 rounded-full blur-[80px] pointer-events-none" />

          <CyberCard className="w-full shadow-[0_0_30px_rgba(0,0,0,0.5)] border-neon-purple/30">
            <div className="text-center mb-8">
              <h1 className="text-4xl font-display font-bold text-white mb-2 glitch" data-text="CLASSROOM LEGENDS">
                CLASSROOM LEGENDS
              </h1>
              <p className="text-white/60 font-mono text-sm tracking-widest">ระบบเข้าสู่ระบบ // V.2.0.77</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <CyberInput
                label="รหัสนักเรียน"
                placeholder="2026..."
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
                autoFocus
                disabled={loading}
              />

              <CyberInput
                label="รหัสผ่าน"
                type="password"
                placeholder="******"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={loading}
              />

              {error && (
                <motion.div
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="text-red-500 font-mono text-xs border border-red-500/30 bg-red-500/5 p-2"
                >
                  กำลังตรวจสอบ... ข้อผิดพลาด: {error}
                </motion.div>
              )}

              <CyberButton
                type="submit"
                variant="primary"
                className="w-full py-4 text-lg"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2" />
                    กำลังเชื่อมต่อ...
                  </>
                ) : (
                  'เชื่อมต่อเข้าระบบ'
                )}
              </CyberButton>

              <div className="text-center mt-4">
                <p className="text-white/50 font-mono text-[10px]">
                  บัญชีสร้างโดยครูเท่านั้น — ไม่มีบัญชีให้ติดต่อครู
                </p>
              </div>
            </form>
          </CyberCard>
        </motion.div>
      </div>

      {/* Daily Reward Modal */}
      <AnimatePresence>
        {showRewardModal && dailyReward && (
          <DailyRewardModal
            reward={dailyReward}
            streak={streak}
            onClose={() => setShowRewardModal(false)}
          />
        )}
      </AnimatePresence>
    </CyberpunkLayout>
  )
}
