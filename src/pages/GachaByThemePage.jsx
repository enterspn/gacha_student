import { useState, useCallback } from 'react'
import { useParams, Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import Navbar from '../components/layout/Navbar'
import CyberpunkLayout from '../components/layout/CyberpunkLayout'
import { CyberCard, CyberButton } from '../components/ui/CyberComponents'
import CardReveal from '../components/gacha/CardReveal'
import PityProgressBar from '../components/gacha/PityProgressBar'
import { useGacha } from '../hooks/useGacha'
import { useAuth } from '../contexts/AuthContext'
import { checkAndAwardAchievements, awardAchievement, getStudent } from '../firebase/services'
import AchievementNotification from '../components/achievement/AchievementNotification'

const THEME_STYLES = {
  football: { bg: 'from-green-900/20 to-black', accent: 'text-green-400', border: 'border-green-500', title: 'กองหน้าตัวเลือก', emoji: '⚽' },
  anime: { bg: 'from-purple-900/20 to-black', accent: 'text-purple-400', border: 'border-purple-500', title: 'จักรวาลอนิเมะ', emoji: '✨' },
  famous: { bg: 'from-amber-900/20 to-black', accent: 'text-amber-400', border: 'border-amber-500', title: 'หอเกียรติยศ', emoji: '🏆' },
}

export default function GachaByThemePage() {
  const { theme: themeParam } = useParams()
  const theme = themeParam === 'football' || themeParam === 'anime' || themeParam === 'famous' ? themeParam : 'football'
  const { user } = useAuth()

  const {
    points,
    pulling,
    error,
    lastResults,
    summonOne,
    summonTen,
    canSummonOne,
    canSummonTen,
    costSingle,
    costTen,
    pityCounter,
  } = useGacha(theme)

  const [revealIndex, setRevealIndex] = useState(0)
  const [showRevealModal, setShowRevealModal] = useState(false)
  const showReveal = showRevealModal && lastResults?.length > 0
  const currentResult = showReveal ? lastResults[revealIndex] : null
  const hasMultiple = lastResults && lastResults.length > 1

  const style = THEME_STYLES[theme] ?? THEME_STYLES.football

  const checkAchievementsAfterPull = useCallback(async (newItems) => {
    if (!user?.id) return
    try {
      const student = await getStudent(user.studentId)
      if (!student) return
      const newlyEarned = await checkAndAwardAchievements({ ...student, id: student.id }, newItems)
      if (newlyEarned.length > 0) {
        for (const a of newlyEarned) await awardAchievement(student.id, a.id)
        setAchievementNotifications(newlyEarned.map((a) => ({ id: a.id, achievement: a })))
        setShowAchievements(true)
      }
    } catch (e) { console.error(e) }
  }, [user])

  const [achievementNotifications, setAchievementNotifications] = useState([])
  const [showAchievements, setShowAchievements] = useState(false)

  const handleCloseReveal = () => {
    if (hasMultiple && revealIndex < lastResults.length - 1) {
      setRevealIndex((i) => i + 1)
    } else {
      setRevealIndex(0)
      setShowRevealModal(false)
      if (lastResults?.length > 0) checkAchievementsAfterPull(lastResults)
    }
  }

  const handleSummonOne = async () => {
    setRevealIndex(0)
    const res = await summonOne()
    if (res?.length) setShowRevealModal(true)
  }

  const handleSummonTen = async () => {
    setRevealIndex(0)
    const res = await summonTen()
    if (res?.length) setShowRevealModal(true)
  }

  return (
    <CyberpunkLayout>
      <Navbar />
      <div className={`fixed inset-0 bg-gradient-to-t ${style.bg} opacity-50 pointer-events-none`} />
      <main className="pt-16 md:pt-24 pb-24 md:pb-12 px-3 sm:px-4 max-w-4xl mx-auto relative z-10">
        <div className="flex justify-between items-center mb-6">
          <Link to="/banners" className="flex items-center gap-2 text-white/40 hover:text-neon-blue transition-all font-mono text-xs uppercase tracking-[0.3em] group">
            <span className="text-lg group-hover:-translate-x-1 transition-transform">{'<'}</span>
            <span className="border-b border-transparent group-hover:border-neon-blue">เลือกตู้กาชา</span>
          </Link>
        </div>

        <div className="mb-8 max-w-md mx-auto">
          <PityProgressBar pity={pityCounter} />
        </div>

        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="grid md:grid-cols-2 gap-8 items-start">
          <div className="space-y-4">
            <CyberCard className={`min-h-[400px] flex flex-col justify-center items-center text-center relative overflow-hidden group ${style.border}`}>
              <div className={`absolute inset-0 bg-gradient-to-br ${style.bg} opacity-20`} />
              <div className="text-7xl mb-4 z-10">{style.emoji}</div>
              <h1 className={`text-4xl md:text-5xl font-display font-bold mb-2 uppercase tracking-tighter z-10 ${style.accent}`}>{style.title}</h1>
              <div className="w-24 h-1 bg-white/20 mb-6 z-10" />
              <p className="font-mono text-white/60 text-xs z-10">{pulling ? 'กำลังดำเนินการ...' : 'ระบบพร้อมใช้งาน'}</p>
            </CyberCard>
          </div>

          <div className="space-y-6">
            <div className="bg-black/40 p-6 border-l-2 border-white/20 backdrop-blur-sm">
              <h3 className="font-mono text-neon-blue uppercase text-sm mb-2">บันทึกการทำงาน</h3>
              <div className="h-32 overflow-y-auto font-mono text-xs text-white/50 space-y-1">
                <p>&gt; ตู้กาชา: {style.title}...</p>
                <p>&gt; ยืนยันตัวตนสำเร็จ: มีแต้มสะสม {points} แต้ม...</p>
                <p>&gt; จำนวนการันตี: {pityCounter}/90...</p>
                {pulling && <p className="text-neon-yellow">&gt; กำลังเริ่มสุ่มตัวละคร...</p>}
                {error && <p className="text-red-500">&gt; ข้อผิดพลาด: {error}</p>}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4">
              <CyberButton onClick={handleSummonOne} disabled={!canSummonOne || pulling} className="w-full flex justify-between items-center py-4">
                <span>สุ่ม 1 ครั้ง</span>
                <span className="font-mono opacity-70">[{costSingle} แต้ม]</span>
              </CyberButton>
              <CyberButton onClick={handleSummonTen} disabled={!canSummonTen || pulling} variant="secondary" className="w-full flex justify-between items-center py-4">
                <span>สุ่ม 10 ครั้ง</span>
                <span className="font-mono opacity-70">[{costTen} แต้ม]</span>
              </CyberButton>
            </div>
          </div>
        </motion.div>
      </main>

      <AnimatePresence>
        {showReveal && currentResult && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-xl">
            <CardReveal
              theme={theme}
              result={currentResult}
              onClose={handleCloseReveal}
              buttonLabel={hasMultiple && revealIndex < lastResults.length - 1 ? 'ใบถัดไป' : 'ปิดเทอร์มินัล'}
              cyberMode
            />
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showAchievements && achievementNotifications.map((n) => (
          <AchievementNotification key={n.id} achievement={n.achievement} onClose={() => setAchievementNotifications((p) => p.filter((x) => x.id !== n.id))} position="top-right" />
        ))}
      </AnimatePresence>
    </CyberpunkLayout>
  )
}
