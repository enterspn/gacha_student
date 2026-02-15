import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import Navbar from '../components/layout/Navbar'
import CyberpunkLayout from '../components/layout/CyberpunkLayout'
import { getCharactersByTheme } from '../firebase/services'

const THEMES = [
  {
    id: 'football',
    label: 'Football',
    sublabel: 'กองหน้าตัวเลือก',
    emoji: '⚽',
    glow: 'shadow-[0_0_40px_rgba(34,197,94,0.5)]',
    hoverGlow: 'group-hover:shadow-[0_0_60px_rgba(34,197,94,0.8)]',
    border: 'border-green-500/50',
    hoverBorder: 'group-hover:border-green-400',
    bg: 'from-green-900/40 to-black',
    accent: 'text-green-400',
  },
  {
    id: 'anime',
    label: 'Anime',
    sublabel: 'จักรวาลอนิเมะ',
    emoji: '✨',
    glow: 'shadow-[0_0_40px_rgba(168,85,247,0.5)]',
    hoverGlow: 'group-hover:shadow-[0_0_60px_rgba(168,85,247,0.8)]',
    border: 'border-purple-500/50',
    hoverBorder: 'group-hover:border-purple-400',
    bg: 'from-purple-900/40 to-black',
    accent: 'text-purple-400',
  },
  {
    id: 'famous',
    label: 'Famous People',
    sublabel: 'หอเกียรติยศ',
    emoji: '🏆',
    glow: 'shadow-[0_0_40px_rgba(234,179,8,0.5)]',
    hoverGlow: 'group-hover:shadow-[0_0_60px_rgba(234,179,8,0.8)]',
    border: 'border-amber-500/50',
    hoverBorder: 'group-hover:border-amber-400',
    bg: 'from-amber-900/40 to-black',
    accent: 'text-amber-400',
  },
]

export default function BannerSelectionPage() {
  const navigate = useNavigate()
  const [counts, setCounts] = useState({ football: 0, anime: 0, famous: 0 })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      getCharactersByTheme('football'),
      getCharactersByTheme('anime'),
      getCharactersByTheme('famous'),
    ])
      .then(([f, a, fa]) => {
        setCounts({ football: f.length, anime: a.length, famous: fa.length })
      })
      .finally(() => setLoading(false))
  }, [])

  return (
    <CyberpunkLayout>
      <Navbar />
      <main className="pt-16 md:pt-24 pb-24 md:pb-12 px-3 sm:px-4 min-h-screen">
        <div className="max-w-4xl mx-auto">
          <motion.header
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-10 md:mb-14"
          >
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-display font-bold text-white mb-2 tracking-tight">
              เลือกตู้กาชา
            </h1>
            <p className="font-mono text-white/50 text-sm tracking-widest uppercase">
              เลือกธีมแล้วเริ่มสุ่ม
            </p>
          </motion.header>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
            {THEMES.map((theme, index) => (
              <motion.div
                key={theme.id}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="group"
              >
                <button
                  type="button"
                  onClick={() => navigate(`/gacha/theme/${theme.id}`)}
                  className={`w-full text-left rounded-2xl border-2 ${theme.border} ${theme.hoverBorder} bg-gradient-to-b ${theme.bg} p-6 md:p-8 transition-all duration-300 transform hover:scale-[1.02] hover:-translate-y-1 ${theme.glow} ${theme.hoverGlow} shadow-xl min-h-[280px] flex flex-col justify-between`}
                >
                  <div>
                    <span className="text-6xl md:text-7xl block mb-4 transition-transform duration-300 group-hover:scale-110">
                      {theme.emoji}
                    </span>
                    <h2 className={`text-2xl md:text-3xl font-display font-bold uppercase tracking-wide ${theme.accent}`}>
                      {theme.label}
                    </h2>
                    <p className="text-white/60 text-sm mt-1 font-mono">{theme.sublabel}</p>
                  </div>
                  <div className="mt-6 pt-4 border-t border-white/10">
                    {loading ? (
                      <span className="text-white/40 font-mono text-sm">กำลังโหลด...</span>
                    ) : (
                      <span className="text-white/70 font-mono text-sm">
                        {counts[theme.id] ?? 0} Characters Available
                      </span>
                    )}
                  </div>
                  <div className="mt-4 flex items-center gap-2 text-white/50 group-hover:text-white transition-colors font-mono text-xs uppercase tracking-wider">
                    <span>เข้าสุ่ม</span>
                    <span className="group-hover:translate-x-1 transition-transform">→</span>
                  </div>
                </button>
              </motion.div>
            ))}
          </div>
        </div>
      </main>
    </CyberpunkLayout>
  )
}
