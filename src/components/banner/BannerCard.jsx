import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Clock, Star, Zap } from 'lucide-react'
import { CyberCard } from '../ui/CyberComponents'

/**
 * Default style fallbacks keyed by theme
 */
const DEFAULT_STYLES = {
  football: {
    bgGradient: 'from-green-900/80 to-green-500/20',
    borderColor: 'border-green-500',
    glowEffect: 'shadow-[0_0_20px_rgba(34,197,94,0.4)]',
    accentColor: 'text-green-400',
    emoji: '⚽',
  },
  anime: {
    bgGradient: 'from-purple-900/80 to-purple-500/20',
    borderColor: 'border-purple-500',
    glowEffect: 'shadow-[0_0_20px_rgba(168,85,247,0.4)]',
    accentColor: 'text-purple-400',
    emoji: '✨',
  },
  famous: {
    bgGradient: 'from-amber-900/80 to-amber-500/20',
    borderColor: 'border-amber-500',
    glowEffect: 'shadow-[0_0_20px_rgba(234,179,8,0.4)]',
    accentColor: 'text-amber-400',
    emoji: '🏆',
  },
  custom: {
    bgGradient: 'from-cyan-900/80 to-cyan-500/20',
    borderColor: 'border-cyan-500',
    glowEffect: 'shadow-[0_0_20px_rgba(0,243,255,0.4)]',
    accentColor: 'text-cyan-400',
    emoji: '🎴',
  },
}

/**
 * Countdown hook — returns { days, hours, minutes, seconds, expired }
 */
function useCountdown(endDate) {
  const [timeLeft, setTimeLeft] = useState(() => calcTimeLeft(endDate))

  useEffect(() => {
    if (!endDate) return
    const id = setInterval(() => {
      setTimeLeft(calcTimeLeft(endDate))
    }, 1000)
    return () => clearInterval(id)
  }, [endDate])

  return timeLeft
}

function calcTimeLeft(endDate) {
  if (!endDate) return { days: 0, hours: 0, minutes: 0, seconds: 0, expired: true }
  const diff = new Date(endDate).getTime() - Date.now()
  if (diff <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0, expired: true }
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
    expired: false,
  }
}

/**
 * BannerCard — displays a single banner on the home page.
 *
 * @param {{ banner: object, index: number }} props
 *   banner shape: { id, name, description, type, theme, style, endDate, featuredCharacterIds, ... }
 */
export default function BannerCard({ banner, index = 0 }) {
  const s = { ...(DEFAULT_STYLES[banner.theme] ?? DEFAULT_STYLES.custom), ...banner.style }
  const isLimited = banner.type === 'limited'
  const hasFeatured = banner.featuredCharacterIds?.length > 0
  const countdown = useCountdown(isLimited ? banner.endDate : null)

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: 0.1 + index * 0.08 }}
    >
      <Link to={`/gacha/${banner.id}`} className="group block h-full">
        <CyberCard
          className={`h-full transition-all duration-300 transform group-hover:-translate-y-2 group-hover:scale-105 ${s.glowEffect} border-opacity-50 group-hover:border-opacity-100 ${s.borderColor} overflow-hidden`}
        >
          {/* Background image (optional): 400×280 or 800×560 recommended — see docs/banner-image-spec.md */}
          {banner.imageUrl && (
            <div className="absolute inset-0 z-0">
              <img
                src={banner.imageUrl}
                alt=""
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-black/40 group-hover:bg-black/25 transition-colors" />
            </div>
          )}
          {/* Background gradient (when no image, or as tint) */}
          <div
            className={`absolute inset-0 bg-gradient-to-br ${s.bgGradient} ${banner.imageUrl ? 'opacity-30' : 'opacity-20'} group-hover:opacity-40 transition-opacity`}
          />

          <div className="relative z-10 flex flex-col h-full min-h-[260px] justify-between">
            {/* Top row: emoji + badges */}
            <div className="flex justify-between items-start">
              <div className="text-6xl filter drop-shadow-lg group-hover:scale-110 transition-transform duration-300">
                {s.emoji}
              </div>

              <div className="flex flex-col items-end gap-2">
                {/* Rate-up badge */}
                {hasFeatured && (
                  <span className="flex items-center gap-1 px-2 py-0.5 bg-neon-yellow/20 text-neon-yellow border border-neon-yellow/40 rounded text-[10px] font-mono font-bold tracking-wider uppercase animate-pulse">
                    <Zap className="w-3 h-3" />
                    เพิ่มโอกาส!
                  </span>
                )}

                {/* Limited badge */}
                {isLimited && (
                  <span className="flex items-center gap-1 px-2 py-0.5 bg-red-500/20 text-red-400 border border-red-500/40 rounded text-[10px] font-mono font-bold tracking-wider uppercase">
                    <Clock className="w-3 h-3" />
                    จำกัดเวลา
                  </span>
                )}

                {/* Arrow */}
                <div className="w-10 h-10 border-2 border-white/10 rounded-full flex items-center justify-center group-hover:border-white/40 transition-colors">
                  <span className="text-xl">➔</span>
                </div>
              </div>
            </div>

            {/* Bottom: name, description, countdown */}
            <div>
              <h2
                className={`text-3xl font-display font-bold mb-1 uppercase tracking-wide ${s.accentColor} drop-shadow-[0_0_8px_rgba(0,0,0,0.8)]`}
              >
                {banner.name}
              </h2>

              {banner.description && (
                <p className="font-mono text-white/50 text-xs tracking-widest bg-black/40 inline-block px-2 py-1 rounded mb-3">
                  {banner.description}
                </p>
              )}

              {/* Countdown timer for limited banners */}
              {isLimited && !countdown.expired && (
                <div className="mt-2 space-y-1">
                  {countdown.days >= 1 && (
                    <p className="font-mono text-red-300 text-xs">
                      เหลืออีก <span className="font-bold text-red-400">{countdown.days}</span> วัน
                    </p>
                  )}
                  <div className="flex items-center gap-2">
                    <Clock className="w-3.5 h-3.5 text-red-400" />
                    <div className="flex gap-1 font-mono text-[11px]">
                      {countdown.days > 0 && (
                        <span className="bg-red-500/20 text-red-300 px-1.5 py-0.5 rounded border border-red-500/30">
                          {countdown.days}ว
                        </span>
                      )}
                    <span className="bg-red-500/20 text-red-300 px-1.5 py-0.5 rounded border border-red-500/30">
                      {String(countdown.hours).padStart(2, '0')}ชม.
                    </span>
                    <span className="bg-red-500/20 text-red-300 px-1.5 py-0.5 rounded border border-red-500/30">
                      {String(countdown.minutes).padStart(2, '0')}น.
                    </span>
                    <span className="bg-red-500/20 text-red-300 px-1.5 py-0.5 rounded border border-red-500/30">
                      {String(countdown.seconds).padStart(2, '0')}วิ.
                    </span>
                  </div>
                  </div>
                </div>
              )}

              {isLimited && countdown.expired && (
                <div className="mt-2 font-mono text-[11px] text-red-500/60">
                  สิ้นสุดระยะเวลา
                </div>
              )}
            </div>
          </div>
        </CyberCard>
      </Link>
    </motion.div>
  )
}
