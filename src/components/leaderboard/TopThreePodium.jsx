import { motion } from 'framer-motion'
import { Crown, Medal } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

export default function TopThreePodium({ podium, type, onHover }) {
  const navigate = useNavigate()

  const getTypeLabel = (type) => {
    switch (type) {
      case 'points': return 'แต้ม'
      case 'collection': return 'สะสม'
      case 'rarity': return 'หายาก'
      case 'pull': return 'สุ่ม'
      case 'streak': return 'วัน'
      default: return ''
    }
  }

  const handleClick = (studentId) => {
    navigate(`/profile/${studentId}`)
  }

  const PodiumPosition = ({ position, entry, index }) => {
    const height = position === 1 ? 'h-48' : position === 2 ? 'h-36' : 'h-28'
    const isGold = position === 1
    const isSilver = position === 2
    const isBronze = position === 3

    return (
      <motion.div
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: index * 0.2 }}
        className="flex flex-col items-center"
        onMouseEnter={() => onHover?.(entry)}
        onMouseLeave={() => onHover?.(null)}
      >
        {/* Avatar Container */}
        <div className="relative mb-4">
          <motion.div
            whileHover={{ scale: 1.1 }}
            onClick={() => entry && handleClick(entry.studentId)}
            className={`
              cursor-pointer relative
              ${isGold ? 'w-24 h-24' : isSilver ? 'w-20 h-20' : 'w-16 h-16'}
            `}
          >
            <div className={`
              w-full h-full rounded-full border-4 overflow-hidden
              ${isGold ? 'border-yellow-400 shadow-[0_0_30px_rgba(250,204,21,0.6)]' : ''}
              ${isSilver ? 'border-gray-300 shadow-[0_0_25px_rgba(203,213,225,0.5)]' : ''}
              ${isBronze ? 'border-amber-600 shadow-[0_0_20px_rgba(217,119,6,0.5)]' : ''}
            `}>
              {entry?.avatar ? (
                <img
                  src={`/images/${entry.avatar}.png`}
                  alt={entry?.name}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.target.src = 'https://placehold.co/96x96/1e293b/94a3b8?text=' + entry?.name?.charAt(0)
                  }}
                />
              ) : (
                <div className={`
                  w-full h-full flex items-center justify-center text-2xl font-bold
                  ${isGold ? 'bg-gradient-to-br from-yellow-400 to-amber-600' : ''}
                  ${isSilver ? 'bg-gradient-to-br from-gray-300 to-gray-500' : ''}
                  ${isBronze ? 'bg-gradient-to-br from-amber-600 to-amber-800' : ''}
                `}>
                  {entry?.name?.charAt(0) || '?'}
                </div>
              )}
            </div>

            {/* Medal/Crown */}
            <div className="absolute -top-3 left-1/2 -translate-x-1/2">
              {isGold ? (
                <Crown className="w-8 h-8 text-yellow-400 animate-bounce" />
              ) : (
                <Medal className={`w-8 h-8 ${isSilver ? 'text-gray-300' : 'text-amber-600'}`} />
              )}
            </div>

            {/* Rank Badge */}
            <div className={`
              absolute -bottom-2 left-1/2 -translate-x-1/2
              px-2 py-1 rounded text-xs font-bold
              ${isGold ? 'bg-yellow-400 text-black' : ''}
              ${isSilver ? 'bg-gray-300 text-black' : ''}
              ${isBronze ? 'bg-amber-600 text-white' : ''}
            `}>
              #{position}
            </div>
          </motion.div>
        </div>

        {/* Name */}
        <div className="text-center mb-2">
          <h4 className={`font-display font-bold truncate ${isGold ? 'text-yellow-400 text-lg' : 'text-white'}`}>
            {entry?.name || 'รอยืนยัน'}
          </h4>
        </div>

        {/* Value */}
        <div className={`
          px-4 py-2 rounded-lg font-mono font-bold text-center
          ${isGold ? 'bg-yellow-400/20 text-yellow-400' : ''}
          ${isSilver ? 'bg-gray-300/20 text-gray-300' : ''}
          ${isBronze ? 'bg-amber-600/20 text-amber-600' : ''}
        `}>
          <div className="text-lg">{entry?.value?.toLocaleString() || 0}</div>
          <div className="text-xs uppercase opacity-70">{getTypeLabel(type)}</div>
        </div>

        {/* Podium Base */}
        <div className={`
          mt-4 w-24 md:w-32 rounded-t-lg ${height}
          flex items-end justify-center pb-2
          ${isGold ? 'bg-gradient-to-t from-yellow-600/50 to-yellow-400/30' : ''}
          ${isSilver ? 'bg-gradient-to-t from-gray-500/50 to-gray-300/30' : ''}
          ${isBronze ? 'bg-gradient-to-t from-amber-700/50 to-amber-600/30' : ''}
        `}>
          <span className="text-white/60 font-mono text-sm">{position}</span>
        </div>
      </motion.div>
    )
  }

  return (
    <div className="flex items-end justify-center gap-4 md:gap-8 py-8">
      {/* Silver (2nd position - left of gold) */}
      {podium[1] && (
        <div className="order-1">
          <PodiumPosition position={2} entry={podium[1]} index={1} />
        </div>
      )}

      {/* Gold (1st position - center, tallest) */}
      {podium[0] && (
        <div className="order-2 -mt-8">
          <PodiumPosition position={1} entry={podium[0]} index={0} />
        </div>
      )}

      {/* Bronze (3rd position - right of gold) */}
      {podium[2] && (
        <div className="order-3">
          <PodiumPosition position={3} entry={podium[2]} index={2} />
        </div>
      )}

      {/* Empty slots */}
      {!podium[0] && (
        <div className="order-2">
          <div className="w-24 h-48 flex items-center justify-center border-2 border-dashed border-white/20 rounded-lg">
            <span className="text-white/40">#1</span>
          </div>
        </div>
      )}
      {!podium[1] && (
        <div className="order-1">
          <div className="w-20 h-36 flex items-center justify-center border-2 border-dashed border-white/20 rounded-lg">
            <span className="text-white/40">#2</span>
          </div>
        </div>
      )}
      {!podium[2] && (
        <div className="order-3">
          <div className="w-16 h-28 flex items-center justify-center border-2 border-dashed border-white/20 rounded-lg">
            <span className="text-white/40">#3</span>
          </div>
        </div>
      )}
    </div>
  )
}
