import { useState, useEffect } from 'react'
import { useNavigate, Navigate, Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Check } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import CyberpunkLayout from '../components/layout/CyberpunkLayout'
import { CyberCard, CyberInput, CyberButton } from '../components/ui/CyberComponents'
import SoloLevelingModal from '../components/ui/SoloLevelingModal'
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
    if (reward.type === 'points') return `+${reward.value} แต้ม`
    if (reward.type === 'stardust') return `+${reward.value} เศษดาว`
    if (reward.type === 'ticket') return `+ตั๋วการันตี 4★`
    if (reward.type === 'mystery') return `+${reward.value} กล่องสุ่ม`
    return ''
  }

  return (
    <SoloLevelingModal isOpen={true} onClose={onClose} title="NOTIFICATION" footer={
      <button
        onClick={onClose}
        className="px-6 py-3 bg-[#38bdf8]/20 text-[#7dd3fc] border border-[#38bdf8]/50 rounded-lg font-bold uppercase tracking-wider hover:bg-[#38bdf8]/30 hover:shadow-[0_0_20px_rgba(56,189,248,0.4)] transition-all"
      >
        <Check className="w-4 h-4 inline-block mr-2" />
        รับรางวัล
      </button>
    }>
      <p className="text-white/80 mb-4">
        You have acquired the qualifications to be a <span className="solo-highlight">Player</span>. Will you accept?
      </p>
      <p className="text-[#7dd3fc] font-mono text-sm uppercase tracking-wider mb-2">ครั้งที่ {streak} — โบนัสล็อกอินรายวัน</p>
      <motion.div
        animate={{ scale: [1, 1.1, 1] }}
        transition={{ duration: 2, repeat: Infinity }}
        className="inline-block w-20 h-20 rounded-xl bg-[#38bdf8]/20 border border-[#38bdf8]/50 flex items-center justify-center text-4xl mb-2"
      >
        {reward.icon}
      </motion.div>
      <p className="solo-highlight text-lg font-bold">{formatReward()}</p>
      <p className="text-white/50 text-sm mt-1">รับเข้าบัญชีของคุณเรียบร้อย!</p>
    </SoloLevelingModal>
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

          <CyberCard soloGlow className="w-full shadow-[0_0_30px_rgba(0,0,0,0.5)] border-[#38bdf8]/30">
            <div className="text-center mb-8">
              <h1 className="text-4xl font-display font-bold text-white mb-2 glitch" data-text="CLASSROOM LEGENDS">
                CLASSROOM LEGENDS
              </h1>
              <p className="text-white/60 font-mono text-sm tracking-widest">ระบบเข้าสู่ระบบ // V.2.0.77</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <CyberInput
                label="รหัสประจำตัว"
                placeholder="รหัสประจำตัว"
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
                autoFocus
                disabled={loading}
              />

              <CyberInput
                label="รหัสผ่าน"
                type="password"
                placeholder="รหัสผ่าน (วันเดือนปีเกิด หรือตามที่ครูกำหนด)"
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
                <p className="text-white/40 font-mono text-[10px]">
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
