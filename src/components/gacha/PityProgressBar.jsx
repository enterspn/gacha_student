import { motion } from 'framer-motion'
import { PITY_MAX, SOFT_PITY_START } from '../../utils/gachaEngine'

/**
 * PityProgressBar — visual pity counter display for the gacha page.
 *
 * Color zones:
 *   0-74  → blue (neon-blue)
 *   75-89 → purple (neon-purple)
 *   90    → gold/yellow (neon-yellow, guaranteed)
 *
 * @param {{ pity: number }} props
 */
export default function PityProgressBar({ pity = 0 }) {
  const percent = Math.min((pity / PITY_MAX) * 100, 100)
  const softPercent = (SOFT_PITY_START / PITY_MAX) * 100

  // Determine color zone
  const isGuaranteed = pity >= PITY_MAX
  const isSoftPity = pity >= SOFT_PITY_START && !isGuaranteed
  const isNormal = !isSoftPity && !isGuaranteed

  // Bar color classes
  const barColor = isGuaranteed
    ? 'from-yellow-400 to-amber-500'
    : isSoftPity
      ? 'from-purple-500 to-pink-500'
      : 'from-cyan-400 to-blue-500'

  // Glow intensity increases with pity
  const glowOpacity = Math.min(0.2 + (pity / PITY_MAX) * 0.8, 1)
  const glowColor = isGuaranteed
    ? `rgba(234,179,8,${glowOpacity})`
    : isSoftPity
      ? `rgba(189,0,255,${glowOpacity})`
      : `rgba(0,243,255,${glowOpacity * 0.5})`

  const labelColor = isGuaranteed
    ? 'text-neon-yellow'
    : isSoftPity
      ? 'text-purple-400'
      : 'text-neon-blue'

  return (
    <div className="w-full select-none">
      {/* Header */}
      <div className="flex items-center justify-between mb-1.5">
        <span className="font-mono text-[10px] text-white/40 uppercase tracking-[0.2em]">
          ติดตามการการันตี
        </span>
        <span className={`font-mono text-sm font-bold ${labelColor}`}>
          {pity} <span className="text-white/30">/</span> {PITY_MAX}
        </span>
      </div>

      {/* Progress bar container */}
      <div className="relative h-3 bg-white/5 rounded-full overflow-hidden border border-white/10">
        {/* Filled bar */}
        <motion.div
          className={`absolute inset-y-0 left-0 bg-gradient-to-r ${barColor} rounded-full`}
          initial={{ width: 0 }}
          animate={{ width: `${percent}%` }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          style={{
            boxShadow: `0 0 12px ${glowColor}, 0 0 4px ${glowColor}`,
          }}
        />

        {/* Soft pity marker */}
        <div
          className="absolute top-0 bottom-0 w-px bg-purple-400/60"
          style={{ left: `${softPercent}%` }}
        >
          <div className="absolute -top-0.5 left-1/2 -translate-x-1/2 w-1.5 h-1.5 bg-purple-400 rounded-full" />
        </div>

        {/* Hard pity marker (at 100%) */}
        <div className="absolute top-0 bottom-0 right-0 w-px bg-yellow-400/60">
          <div className="absolute -top-0.5 left-1/2 -translate-x-1/2 w-1.5 h-1.5 bg-yellow-400 rounded-full" />
        </div>
      </div>

      {/* Labels below */}
      <div className="relative mt-1 h-4">
        <span
          className="absolute text-[9px] font-mono text-purple-400/60 -translate-x-1/2"
          style={{ left: `${softPercent}%` }}
        >
          {SOFT_PITY_START}
        </span>
        <span className="absolute right-0 text-[9px] font-mono text-yellow-400/60">
          {PITY_MAX}
        </span>
      </div>

      {/* Zone label */}
      <div className="text-center mt-0.5">
        {isGuaranteed && (
          <span className="font-mono text-[10px] text-neon-yellow tracking-widest animate-pulse">
            ★ การันตีระดับ 5 ดาว ★
          </span>
        )}
        {isSoftPity && (
          <span className="font-mono text-[10px] text-purple-400/80 tracking-widest">
            ซอฟต์พิตี้ — เพิ่มอัตราระดับ 5 ดาว
          </span>
        )}
        {isNormal && pity > 0 && (
          <span className="font-mono text-[10px] text-white/20 tracking-widest">
            เหลืออีก {SOFT_PITY_START - pity} ครั้งจะถึงซอฟต์พิตี้
          </span>
        )}
      </div>
    </div>
  )
}
