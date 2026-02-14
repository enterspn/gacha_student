import { TrendingUp, TrendingDown } from 'lucide-react'

/**
 * Format timestamp to relative time
 * @param {string|Date} timestamp - ISO timestamp or Date object
 * @returns {string} Relative time string
 */
const formatRelativeTime = (timestamp) => {
  const now = new Date()
  const date = new Date(timestamp)
  const diffMs = now - date
  const diffSec = Math.floor(diffMs / 1000)
  const diffMin = Math.floor(diffSec / 60)
  const diffHour = Math.floor(diffMin / 60)
  const diffDay = Math.floor(diffHour / 24)

  if (diffSec < 60) return 'เมื่อครู่'
  if (diffMin < 60) return `${diffMin} นาทีที่แล้ว`
  if (diffHour < 24) return `${diffHour} ชั่วโมงที่แล้ว`
  if (diffDay === 1) return 'เมื่อวาน'
  if (diffDay < 7) return `${diffDay} วันที่แล้ว`

  // Format as date for older entries
  return date.toLocaleDateString('th-TH', {
    month: 'short',
    day: 'numeric',
    year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined
  })
}

/**
 * BehaviorLogEntry - Single behavior log entry display component
 * @param {Object} props
 * @param {Object} props.entry - { id, categoryName, type, points, reason, teacherId, timestamp }
 */
const BehaviorLogEntry = ({ entry }) => {
  const isPositive = entry.type === 'positive'
  const pointsColor = isPositive ? 'text-emerald-500' : 'text-red-500'
  const bgColor = isPositive ? 'bg-emerald-500/10' : 'bg-red-500/10'
  const Icon = isPositive ? TrendingUp : TrendingDown

  return (
    <div className="flex items-center gap-4 py-3 border-b border-white/5 hover:bg-white/5 transition-colors">
      {/* Left: Icon */}
      <div className={`flex-shrink-0 w-10 h-10 rounded-full ${bgColor} flex items-center justify-center`}>
        <Icon className={`w-5 h-5 ${pointsColor}`} />
      </div>

      {/* Center: Details */}
      <div className="flex-1 min-w-0">
        <div className="font-bold text-white text-sm">
          {entry.categoryName}
        </div>
        {entry.reason && (
          <div className="text-xs text-white/60 mt-0.5 truncate">
            {entry.reason}
          </div>
        )}
        <div className="text-[10px] text-white/30 mt-1 uppercase tracking-wider">
          {formatRelativeTime(entry.timestamp)}
        </div>
      </div>

      {/* Right: Points */}
      <div className={`flex-shrink-0 font-mono font-bold text-lg ${pointsColor}`}>
        {isPositive ? '+' : ''}{entry.points}
      </div>
    </div>
  )
}

export default BehaviorLogEntry
