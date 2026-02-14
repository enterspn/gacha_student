import { useState, useEffect, useCallback } from 'react'
import { useParams, Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Star, Zap, Trophy } from 'lucide-react'
import Navbar from '../components/layout/Navbar'
import CyberpunkLayout from '../components/layout/CyberpunkLayout'
import { CyberCard, CyberButton } from '../components/ui/CyberComponents'
import CardReveal from '../components/gacha/CardReveal'
import PityProgressBar from '../components/gacha/PityProgressBar'
import AchievementNotification from '../components/achievement/AchievementNotification'
import { useGacha } from '../hooks/useGacha'
import { useAuth } from '../contexts/AuthContext'
import {
  getBannerById,
  getFeaturedCharacters,
  checkAndAwardAchievements,
  awardAchievement,
  getStudent
} from '../firebase/services'

/**
 * Fallback styles when banner has no style object (or for legacy themes)
 */
const THEME_STYLES = {
  football: {
    bg: 'from-green-900/20 to-black',
    accent: 'text-green-400',
    border: 'border-green-500',
    title: 'กองหน้าตัวเลือก',
    emoji: '⚽',
  },
  anime: {
    bg: 'from-purple-900/20 to-black',
    accent: 'text-purple-400',
    border: 'border-purple-500',
    title: 'จักรวาลอนิเมะ',
    emoji: '✨',
  },
  famous: {
    bg: 'from-amber-900/20 to-black',
    accent: 'text-amber-400',
    border: 'border-amber-500',
    title: 'หอเกียรติยศ',
    emoji: '🏆',
  },
}

export default function GachaPage() {
  const { bannerId } = useParams()
  const { user } = useAuth()

  // Banner data from Firestore
  const [bannerData, setBannerData] = useState(null)
  const [bannerLoading, setBannerLoading] = useState(true)
  const [bannerError, setBannerError] = useState(null)
  const [featuredChars, setFeaturedChars] = useState([])

  // Achievement notifications
  const [achievementNotifications, setAchievementNotifications] = useState([])
  const [showAchievements, setShowAchievements] = useState(false)

  // Fetch banner document
  useEffect(() => {
    if (!bannerId) return
    setBannerLoading(true)
    setBannerError(null)
    getBannerById(bannerId)
      .then((data) => {
        if (!data) {
          setBannerError('ไม่พบข้อมูลตู้กาชา')
          return
        }
        setBannerData(data)
        if (data.featuredCharacterIds?.length > 0) {
          return getFeaturedCharacters(data.featuredCharacterIds).then(setFeaturedChars)
        }
      })
      .catch((e) => setBannerError(e.message))
      .finally(() => setBannerLoading(false))
  }, [bannerId])

  // Derive theme from banner data
  const theme = bannerData?.theme ?? 'football'

  // Build style from banner.style + fallback
  const fallback = THEME_STYLES[theme] ?? THEME_STYLES.football
  const bannerStyle = bannerData?.style ?? {}
  const style = {
    bg: bannerStyle.bgGradient ?? fallback.bg,
    accent: bannerStyle.accentColor ?? fallback.accent,
    border: bannerStyle.borderColor ?? fallback.border,
    title: bannerData?.name ?? fallback.title,
    emoji: bannerStyle.emoji ?? fallback.emoji,
  }

  // Gacha hook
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
  } = useGacha(theme, { bannerId, bannerData })

  const [revealIndex, setRevealIndex] = useState(0)
  const [showRevealModal, setShowRevealModal] = useState(false)
  const showReveal = showRevealModal && lastResults && lastResults.length > 0
  const currentResult = showReveal ? lastResults[revealIndex] : null
  const hasMultiple = lastResults && lastResults.length > 1

  // Check achievements after pull
  const checkAchievementsAfterPull = useCallback(async (newItems) => {
    if (!user?.id) return

    try {
      const student = await getStudent(user.studentId)
      if (!student) return

      // Check for newly earned achievements
      const newlyEarned = await checkAndAwardAchievements(
        { ...student, id: student.id },
        newItems
      )

      if (newlyEarned.length > 0) {
        // Award each achievement
        for (const achievement of newlyEarned) {
          await awardAchievement(student.id, achievement.id)
        }

        // Show notifications
        setAchievementNotifications(
          newlyEarned.map((a) => ({ id: a.id, achievement: a }))
        )
        setShowAchievements(true)
      }
    } catch (err) {
      console.error('Error checking achievements:', err)
    }
  }, [user])

  const handleCloseReveal = () => {
    if (hasMultiple && revealIndex < lastResults.length - 1) {
      setRevealIndex((i) => i + 1)
    } else {
      setRevealIndex(0)
      setShowRevealModal(false)

      // Check achievements after all cards are revealed
      if (lastResults?.length > 0) {
        checkAchievementsAfterPull(lastResults)
      }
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

  const handleCloseAchievement = (id) => {
    setAchievementNotifications((prev) => prev.filter((n) => n.id !== id))
    if (achievementNotifications.length <= 1) {
      setShowAchievements(false)
    }
  }

  // Loading state
  if (bannerLoading) {
    return (
      <CyberpunkLayout>
        <Navbar />
        <main className="pt-16 md:pt-24 pb-24 md:pb-12 px-3 sm:px-4 max-w-4xl mx-auto flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <div className="w-12 h-12 border-2 border-neon-blue border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="font-mono text-white/40 text-xs tracking-widest">กำลังโหลดข้อมูลตู้กาชา...</p>
          </div>
        </main>
      </CyberpunkLayout>
    )
  }

  // Error state
  if (bannerError) {
    return (
      <CyberpunkLayout>
        <Navbar />
        <main className="pt-16 md:pt-24 pb-24 md:pb-12 px-3 sm:px-4 max-w-4xl mx-auto flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <p className="font-mono text-red-500 text-sm mb-4">ข้อผิดพลาด: {bannerError}</p>
            <Link
              to="/"
              className="font-mono text-neon-blue text-xs border border-neon-blue/30 px-4 py-2 hover:bg-neon-blue/10 transition-colors"
            >
              กลับไปหน้าเลือกตู้กาชา
            </Link>
          </div>
        </main>
      </CyberpunkLayout>
    )
  }

  return (
    <CyberpunkLayout>
      <Navbar />

      {/* Dynamic Background Fog */}
      <div className={`fixed inset-0 bg-gradient-to-t ${style.bg} opacity-50 pointer-events-none`} />

      <main className="pt-16 md:pt-24 pb-24 md:pb-12 px-3 sm:px-4 max-w-4xl mx-auto relative z-10">
        {/* Top bar */}
        <div className="flex justify-between items-center mb-6">
          <Link
            to="/"
            className="flex items-center gap-2 text-white/40 hover:text-neon-blue transition-all font-mono text-xs uppercase tracking-[0.3em] group"
          >
            <span className="text-lg group-hover:-translate-x-1 transition-transform">{'<'}</span>
            <span className="border-b border-transparent group-hover:border-neon-blue">เลือกตู้กาชา</span>
          </Link>

          <div className="flex items-center gap-4">
            {user?.studentId === 'T001' && (
              <Link
                to="/teacher/dashboard"
                className="px-3 py-1 bg-amber-500/10 text-amber-500 border border-amber-500/30 rounded font-mono text-[10px] uppercase tracking-widest hover:bg-amber-500 hover:text-slate-900 transition-all"
              >
                แผงควบคุมครู
              </Link>
            )}
          </div>
        </div>

        {/* Pity Progress Bar */}
        <div className="mb-8 max-w-md mx-auto">
          <PityProgressBar pity={pityCounter} />
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="grid md:grid-cols-2 gap-8 items-start"
        >
          {/* Banner Display */}
          <div className="space-y-4">
            <CyberCard
              className={`min-h-[400px] flex flex-col justify-center items-center text-center relative overflow-hidden group ${style.border}`}
            >
              <div className={`absolute inset-0 bg-gradient-to-br ${style.bg} opacity-20`} />
              <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-10" />

              {/* Emoji */}
              <div className="text-7xl mb-4 z-10 filter drop-shadow-lg">
                {style.emoji}
              </div>

              <h1
                className={`text-4xl md:text-5xl font-display font-bold mb-2 uppercase tracking-tighter z-10 ${style.accent} drop-shadow-[0_0_10px_rgba(0,0,0,0.8)]`}
              >
                {style.title}
              </h1>

              {bannerData?.description && (
                <p className="font-mono text-white/40 text-xs tracking-widest z-10 mb-4 px-4">
                  {bannerData.description}
                </p>
              )}

              <div className="w-24 h-1 bg-white/20 mb-6 z-10" />

              <div className="font-mono text-white/60 text-xs tracking-[0.2em] animate-pulse z-10">
                {pulling ? 'กำลังดำเนินการ...' : 'ระบบพร้อมใช้งาน'}
              </div>

              {/* Animated circles */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 border border-white/5 rounded-full animate-[spin_10s_linear_infinite]" />
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 border border-white/5 rounded-full animate-[spin_15s_linear_infinite_reverse]" />
            </CyberCard>

            {/* Featured Characters */}
            {featuredChars.length > 0 && (
              <div className="bg-black/40 border border-white/5 p-4 backdrop-blur-sm">
                <div className="flex items-center gap-2 mb-3">
                  <Zap className="w-4 h-4 text-neon-yellow" />
                  <span className="font-mono text-[10px] text-neon-yellow uppercase tracking-[0.2em]">
                    ตัวละครที่เพิ่มโอกาสดรอป
                  </span>
                  {bannerData?.rateUpPercent && (
                    <span className="ml-auto font-mono text-[10px] text-white/30">
                      เพิ่มโอกาสขึ้น {bannerData.rateUpPercent}%
                    </span>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {featuredChars.map((char) => (
                    <div
                      key={char.id}
                      className="flex items-center gap-3 bg-white/5 rounded p-2 border border-neon-yellow/10"
                    >
                      <div className="w-10 h-10 rounded bg-black/40 overflow-hidden flex-shrink-0 border border-white/10">
                        {char.imageUrl ? (
                          <img
                            src={char.imageUrl}
                            alt={char.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-white/20">
                            <Star className="w-4 h-4" />
                          </div>
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="font-bold text-xs text-white truncate">{char.name}</p>
                        <div className="flex items-center gap-0.5">
                          {[...Array(char.rarity ?? 3)].map((_, i) => (
                            <Star
                              key={i}
                              className="w-2.5 h-2.5 text-amber-400 fill-amber-400/40"
                            />
                          ))}
                        </div>
                      </div>
                      <span className="ml-auto px-1.5 py-0.5 bg-neon-yellow/20 text-neon-yellow text-[8px] font-mono font-bold rounded border border-neon-yellow/30 flex-shrink-0">
                        เพิ่ม!
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Controls */}
          <div className="space-y-6">
            <div className="bg-black/40 p-6 border-l-2 border-white/20 backdrop-blur-sm">
              <h3 className="font-mono text-neon-blue uppercase text-sm mb-2">บันทึกการทำงาน</h3>
              <div className="h-32 overflow-y-auto font-mono text-xs text-white/50 space-y-1 custom-scrollbar">
                <p className="font-mono text-white/50">&gt; เริ่มระบบ...</p>
                <p className="font-mono text-white/50">&gt; เชื่อมต่อฐานข้อมูล {theme}...</p>
                <p className="font-mono text-white/50">&gt; ตู้กาชา: {bannerData?.name ?? theme}...</p>
                <p className="font-mono text-white/50">&gt; ยืนยันตัวตนสำเร็จ: มีแต้มสะสม {points} แต้ม...</p>
                <p className="font-mono text-white/50">&gt; จำนวนการันตี: {pityCounter}/90...</p>
                {featuredChars.length > 0 && (
                  <p className="text-neon-yellow font-mono">&gt; เพิ่มโอกาสดรอป: {featuredChars.map((c) => c.name).join(', ')}</p>
                )}
                {pulling && <p className="text-neon-yellow font-mono">&gt; กำลังเริ่มสุ่มตัวละคร...</p>}
                {error && <p className="text-red-500 font-mono">&gt; ข้อผิดพลาด: {error}</p>}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4">
              <CyberButton
                onClick={handleSummonOne}
                disabled={!canSummonOne || pulling}
                className="w-full flex justify-between items-center py-4"
              >
                <span>สุ่ม 1 ครั้ง</span>
                <span className="font-mono opacity-70">[{costSingle} แต้ม]</span>
              </CyberButton>

              <CyberButton
                onClick={handleSummonTen}
                disabled={!canSummonTen || pulling}
                variant="secondary"
                className="w-full flex justify-between items-center py-4"
              >
                <span>สุ่ม 10 ครั้ง</span>
                <span className="font-mono opacity-70">[{costTen} แต้ม]</span>
              </CyberButton>
            </div>

            {/* Banner type badge */}
            {bannerData?.type === 'limited' && (
              <div className="text-center font-mono text-[10px] text-red-400/60 tracking-widest">
                ⚠ ตู้กาชาจำกัดเวลา — เปิดให้สุ่มอีกเพียงชั่วคราวเท่านั้น
              </div>
            )}
          </div>
        </motion.div>
      </main>

      {/* Card Reveal Modal */}
      <AnimatePresence>
        {showReveal && currentResult && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-xl">
            <CardReveal
              theme={theme}
              result={currentResult}
              onClose={handleCloseReveal}
              buttonLabel={
                hasMultiple && revealIndex < lastResults.length - 1
                  ? 'ใบถัดไป'
                  : 'ปิดเทอร์มินัล'
              }
              cyberMode={true}
            />
          </div>
        )}
      </AnimatePresence>

      {/* Achievement Notifications */}
      <AnimatePresence>
        {showAchievements && achievementNotifications.map((notification) => (
          <AchievementNotification
            key={notification.id}
            achievement={notification.achievement}
            onClose={() => handleCloseAchievement(notification.id)}
            onClick={() => {
              window.location.href = '/quests'
            }}
            position="top-right"
          />
        ))}
      </AnimatePresence>
    </CyberpunkLayout>
  )
}
