import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useNavigate, Link } from 'react-router-dom'
import Navbar from '../components/layout/Navbar'
import CyberpunkLayout from '../components/layout/CyberpunkLayout'
import BannerCard from '../components/banner/BannerCard'
import { CyberCard, CyberButton } from '../components/ui/CyberComponents'
import SoloLevelingModal from '../components/ui/SoloLevelingModal'
import { getActiveBanners, getDailyGameStatus, getLatestActiveAnnouncement } from '../firebase/services'
import { useAuth } from '../contexts/AuthContext'
import { Gamepad2, Brain, Sparkles, Megaphone, X } from 'lucide-react'

const WELCOME_STORAGE_KEY = 'gacha_solo_welcome_shown'

export default function HomePage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [banners, setBanners] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [gameStatus, setGameStatus] = useState({})
  const [announcement, setAnnouncement] = useState(null)
  const [announcementDismissed, setAnnouncementDismissed] = useState(false)
  const [showWelcomePopup, setShowWelcomePopup] = useState(false)

  useEffect(() => {
    if (!user?.id) return
    const alreadyShown = localStorage.getItem(WELCOME_STORAGE_KEY)
    if (!alreadyShown) setShowWelcomePopup(true)
  }, [user?.id])

  const closeWelcome = () => {
    setShowWelcomePopup(false)
    localStorage.setItem(WELCOME_STORAGE_KEY, '1')
  }

  useEffect(() => {
    setLoading(true)
    setError(null)

    Promise.all([
      getActiveBanners(),
      user?.id ? getDailyGameStatus(user.id) : Promise.resolve({}),
      getLatestActiveAnnouncement()
    ])
      .then(([bannersData, gamesData, ann]) => {
        setBanners(bannersData)
        setGameStatus(gamesData)
        setAnnouncement(ann || null)
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))
  }, [user?.id])

  const limitedBanners = banners.filter((b) => b.type === 'limited')
  const standardBanners = banners.filter((b) => b.type !== 'limited')

  return (
    <CyberpunkLayout>
      <AnimatePresence>
        {showWelcomePopup && (
          <SoloLevelingModal
            isOpen={true}
            onClose={closeWelcome}
            title="SYSTEM NOTIFICATION"
            footer={
              <button
                type="button"
                onClick={closeWelcome}
                className="solo-panel-border px-8 py-3 font-bold text-slate-900 bg-gradient-to-r from-[#38bdf8] to-[#7dd3fc] rounded-lg hover:opacity-95 transition-opacity shadow-[0_0_20px_rgba(56,189,248,0.5)]"
              >
                เริ่มต้น
              </button>
            }
          >
            <p className="mb-4">
              ยินดีต้อนรับสู่ <span className="solo-highlight">Classroom Legends</span>.
            </p>
            <p className="mb-4">
              คุณได้รับสถานะ <span className="solo-highlight">Player</span> แล้ว — พร้อมเข้าสู่ระบบกาชาและสะสมตัวละครในห้องเรียนของคุณ.
            </p>
            <p className="text-white/70 text-sm mb-2">
              ใช้แต้มดาวเพื่อสุ่มการ์ดจากตู้กาชา • ทำเควสต์และมินิเกมเพื่อรับรางวัล • แลกและสะสมการ์ดในอัลบั้ม.
            </p>
            <p className="solo-highlight text-sm font-bold mt-4">
              กด &quot;เริ่มต้น&quot; เพื่อเข้าสู่หน้าหลัก
            </p>
          </SoloLevelingModal>
        )}
      </AnimatePresence>
      <Navbar />
      <main className="pt-16 md:pt-24 pb-24 md:pb-12 px-3 sm:px-4 max-w-6xl mx-auto w-full flex-1">
        {announcement && !announcementDismissed && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-start gap-3"
          >
            <Megaphone className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
            <div className="flex-1 min-w-0">
              <p className="font-bold text-amber-400">{announcement.title}</p>
              {announcement.body && <p className="text-white/80 text-sm mt-1">{announcement.body}</p>}
            </div>
            <button type="button" onClick={() => setAnnouncementDismissed(true)} className="p-1.5 text-white/50 hover:text-white rounded-lg shrink-0" aria-label="ปิด">
              <X className="w-5 h-5" />
            </button>
          </motion.div>
        )}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8 md:mb-16"
        >
          <h1
            className="text-3xl sm:text-4xl md:text-6xl lg:text-7xl font-display font-bold text-white mb-3 md:mb-4 tracking-tighter glitch"
            data-text="เลือกตู้กาชา"
          >
            เลือกตู้กาชา
          </h1>
          <p className="text-neon-blue font-mono text-xs sm:text-sm tracking-widest uppercase px-2">
            // เฉพาะผู้ที่มีสิทธิ์เข้าถึง // ใช้แต้มดาวเพื่อสุ่มตัวละคร
          </p>
          <Link
            to="/banners"
            className="inline-block mt-3 text-white/50 hover:text-neon-pink font-mono text-xs uppercase tracking-wider border border-white/20 hover:border-neon-pink/50 px-4 py-2 rounded-lg transition-colors"
          >
            หรือเลือกตู้ตามธีม (Football / Anime / Famous)
          </Link>
        </motion.div>

        {/* Loading state */}
        {loading && (
          <div className="grid gap-4 sm:gap-6 md:gap-8 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-[280px] bg-cyber-dark/60 border border-white/5 rounded animate-pulse"
              >
                <div className="p-6 flex flex-col justify-between h-full">
                  <div className="w-16 h-16 bg-white/5 rounded" />
                  <div>
                    <div className="h-8 w-40 bg-white/5 rounded mb-2" />
                    <div className="h-4 w-56 bg-white/5 rounded" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Error state */}
        {error && !loading && (
          <div className="text-center py-16">
            <p className="font-mono text-red-500 text-sm mb-4">ข้อผิดพลาด: {error}</p>
            {(error.includes('permission') || error.includes('Permission')) && (
              <p className="font-mono text-white/60 text-xs max-w-md mx-auto mb-4">
                หมายเหตุ: ต้อง deploy กฎ Firestore จากไฟล์ firestore.rules ไปที่ Firebase (Firebase Console → Firestore → กฎ → วางกฎจากไฟล์ แล้วกดเผยแพร่ หรือรัน firebase deploy --only firestore:rules)
              </p>
            )}
            <button
              onClick={() => window.location.reload()}
              className="font-mono text-neon-blue text-xs border border-neon-blue/30 px-4 py-2 hover:bg-neon-blue/10 transition-colors"
            >
              ลองใหม่อีกครั้ง
            </button>
          </div>
        )}

        {/* No banners */}
        {!loading && !error && banners.length === 0 && (
          <div className="text-center py-16">
            <p className="font-mono text-white/30 text-sm">ไม่พบตู้กาชาที่เปิดใช้งานในขณะนี้</p>
            <p className="font-mono text-white/15 text-xs mt-2">
              // ติดต่อครูผู้สอนเพื่อเปิดใช้งานตู้กาชา
            </p>
          </div>
        )}

        {/* Daily Games Section */}
        {!loading && Object.keys(gameStatus).length > 0 && (
          <section className="mb-12">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex items-center gap-3 mb-6"
            >
              <div className="w-1 h-6 bg-neon-pink rounded-full shadow-[0_0_8px_rgba(255,0,255,0.6)]" />
              <h2 className="font-mono text-sm text-neon-pink uppercase tracking-[0.3em]">
                มินิเกมรายวัน
              </h2>
              <div className="flex-1 h-px bg-gradient-to-r from-neon-pink/30 to-transparent" />
            </motion.div>

            <div className="grid gap-4 sm:gap-6 grid-cols-1 sm:grid-cols-2 md:grid-cols-3">
              {/* Spin Wheel */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
              >
                <CyberCard className="h-full hover:border-neon-blue/50 transition-all group cursor-pointer">
                  <div className="p-6 text-center">
                    <Gamepad2 className={`w-12 h-12 mx-auto mb-4 ${gameStatus.spinWheel?.played ? 'text-white/30' : 'text-neon-blue'}`} />
                    <h3 className="text-xl font-display font-bold text-white mb-2 uppercase">
                      วงล้อเสี่ยงโชค
                    </h3>
                    <p className="text-white/60 font-mono text-xs mb-4">
                      10-100 แต้ม หรือ 20 ✨
                    </p>
                    {gameStatus.spinWheel?.played ? (
                      <div className="text-green-400 font-mono text-sm">✓ เล่นแล้ววันนี้</div>
                    ) : (
                      <CyberButton
                        onClick={() => navigate('/games')}
                        variant="primary"
                        className="w-full justify-center text-sm"
                      >
                        เล่นเลย
                      </CyberButton>
                    )}
                  </div>
                </CyberCard>
              </motion.div>

              {/* Quiz Challenge */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                <CyberCard className="h-full hover:border-neon-green/50 transition-all group cursor-pointer">
                  <div className="p-6 text-center">
                    <Brain className={`w-12 h-12 mx-auto mb-4 ${gameStatus.quiz?.played ? 'text-white/30' : 'text-neon-green'}`} />
                    <h3 className="text-xl font-display font-bold text-white mb-2 uppercase">
                      ควิซท้าทาย
                    </h3>
                    <p className="text-white/60 font-mono text-xs mb-4">
                      สูงสุด 150 แต้ม
                    </p>
                    {gameStatus.quiz?.played ? (
                      <div className="text-green-400 font-mono text-sm">✓ เล่นแล้ววันนี้</div>
                    ) : (
                      <CyberButton
                        onClick={() => navigate('/games')}
                        variant="primary"
                        className="w-full justify-center text-sm"
                      >
                        เล่นเลย
                      </CyberButton>
                    )}
                  </div>
                </CyberCard>
              </motion.div>

              {/* Scratch Card */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
              >
                <CyberCard className="h-full hover:border-neon-pink/50 transition-all group cursor-pointer">
                  <div className="p-6 text-center">
                    <Sparkles className={`w-12 h-12 mx-auto mb-4 ${gameStatus.scratchCard?.played ? 'text-white/30' : 'text-neon-pink'}`} />
                    <h3 className="text-xl font-display font-bold text-white mb-2 uppercase">
                      บัตรขูดลุ้นโชค
                    </h3>
                    <p className="text-white/60 font-mono text-xs mb-4">
                      10-100 แต้ม
                    </p>
                    {gameStatus.scratchCard?.played ? (
                      <div className="text-green-400 font-mono text-sm">✓ เล่นแล้ววันนี้</div>
                    ) : (
                      <CyberButton
                        onClick={() => navigate('/games')}
                        variant="secondary"
                        className="w-full justify-center text-sm"
                      >
                        เล่นเลย
                      </CyberButton>
                    )}
                  </div>
                </CyberCard>
              </motion.div>
            </div>
          </section>
        )}

        {/* Limited Banners Section */}
        {!loading && limitedBanners.length > 0 && (
          <section className="mb-12">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex items-center gap-3 mb-6"
            >
              <div className="w-1 h-6 bg-red-500 rounded-full shadow-[0_0_8px_rgba(239,68,68,0.6)]" />
              <h2 className="font-mono text-sm text-red-400 uppercase tracking-[0.3em]">
                ตู้กาชาจำกัดเวลา
              </h2>
              <div className="flex-1 h-px bg-gradient-to-r from-red-500/30 to-transparent" />
            </motion.div>

            <div className="grid gap-4 sm:gap-6 md:gap-8 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
              {limitedBanners.map((banner, i) => (
                <BannerCard key={banner.id} banner={banner} index={i} />
              ))}
            </div>
          </section>
        )}

        {/* Standard Banners Section */}
        {!loading && standardBanners.length > 0 && (
          <section>
            {limitedBanners.length > 0 && (
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex items-center gap-3 mb-6"
              >
                <div className="w-1 h-6 bg-neon-blue rounded-full shadow-[0_0_8px_rgba(0,243,255,0.6)]" />
                <h2 className="font-mono text-sm text-neon-blue uppercase tracking-[0.3em]">
                  ตู้กาชาปกติ
                </h2>
                <div className="flex-1 h-px bg-gradient-to-r from-neon-blue/30 to-transparent" />
              </motion.div>
            )}

            <div className="grid gap-4 sm:gap-6 md:gap-8 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
              {standardBanners.map((banner, i) => (
                <BannerCard key={banner.id} banner={banner} index={i} />
              ))}
            </div>
          </section>
        )}
      </main>
    </CyberpunkLayout>
  )
}
