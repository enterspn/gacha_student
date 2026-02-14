import { useState } from 'react'
import { Filter, Clock, Globe, Trophy } from 'lucide-react'

export default function LeaderboardFilters({
  filters,
  onFilterChange,
  className = ''
}) {
  const [isExpanded, setIsExpanded] = useState(false)

  const typeOptions = [
    { value: 'points', label: 'แต้ม', icon: '⭐' },
    { value: 'collection', label: 'ของสะสม', icon: '📚' },
    { value: 'rarity', label: 'ความหายาก', icon: '💎' },
    { value: 'pull', label: 'จำนวนที่สุ่ม', icon: '🎰' },
    { value: 'streak', label: 'เช็คชื่อต่อเนื่อง', icon: '🔥' },
  ]

  const timeOptions = [
    { value: 'all', label: 'ทั้งหมด' },
    { value: 'month', label: 'เดือนนี้' },
    { value: 'week', label: 'สัปดาห์นี้' },
    { value: 'today', label: 'วันนี้' },
  ]

  const scopeOptions = [
    { value: 'school', label: 'ทั้งโรงเรียน' },
    { value: 'classroom', label: 'ในห้องเรียน' },
  ]

  const getActiveCount = () => {
    let count = 0
    if (filters.type !== 'points') count++
    if (filters.timeFilter !== 'all') count++
    if (filters.scope !== 'school') count++
    return count
  }

  return (
    <div className={`bg-cyber-dark/50 border border-white/10 rounded-lg p-4 ${className}`}>
      {/* Main Filter Row */}
      <div className="flex flex-wrap items-center gap-4">
        {/* Type Filter */}
        <div className="flex items-center gap-2">
          <Trophy className="w-4 h-4 text-neon-blue" />
          <span className="text-white/60 text-sm font-mono">ประเภท:</span>
          <div className="flex gap-1">
            {typeOptions.map((option) => (
              <button
                key={option.value}
                onClick={() => onFilterChange({ ...filters, type: option.value })}
                className={`
                  px-3 py-1.5 rounded text-sm font-mono transition-all
                  ${filters.type === option.value
                    ? 'bg-neon-blue/20 border border-neon-blue text-neon-blue shadow-[0_0_10px_rgba(0,243,255,0.3)]'
                    : 'bg-transparent border border-white/10 text-white/60 hover:border-white/30'
                  }
                `}
              >
                {option.icon} {option.label}
              </button>
            ))}
          </div>
        </div>

        {/* Expand Toggle */}
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="flex items-center gap-2 px-3 py-1.5 rounded border border-white/10 text-white/60 hover:text-white transition-colors"
        >
          <Filter className="w-4 h-4" />
          <span className="text-sm font-mono">ตัวกรอง</span>
          {getActiveCount() > 0 && (
            <span className="px-1.5 py-0.5 text-xs bg-neon-pink/20 border border-neon-pink text-neon-pink rounded">
              {getActiveCount()}
            </span>
          )}
        </button>

        {/* Active Filters Display */}
        {getActiveCount() > 0 && (
          <div className="flex items-center gap-2">
            <span className="text-white/40 text-sm font-mono">ที่ใช้งานอยู่:</span>
            {filters.timeFilter !== 'all' && (
              <span className="px-2 py-0.5 text-xs bg-neon-purple/20 border border-neon-purple text-neon-purple rounded flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {timeOptions.find(t => t.value === filters.timeFilter)?.label}
                <button
                  onClick={() => onFilterChange({ ...filters, timeFilter: 'all' })}
                  className="ml-1 hover:text-white"
                >
                  ×
                </button>
              </span>
            )}
            {filters.scope !== 'school' && (
              <span className="px-2 py-0.5 text-xs bg-neon-yellow/20 border border-neon-yellow text-neon-yellow rounded flex items-center gap-1">
                <Globe className="w-3 h-3" />
                {scopeOptions.find(s => s.value === filters.scope)?.label}
                <button
                  onClick={() => onFilterChange({ ...filters, scope: 'school' })}
                  className="ml-1 hover:text-white"
                >
                  ×
                </button>
              </span>
            )}
          </div>
        )}
      </div>

      {/* Expanded Filters */}
      {isExpanded && (
        <div className="mt-4 pt-4 border-t border-white/10 grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Time Filter */}
          <div className="flex items-center gap-3">
            <Clock className="w-4 h-4 text-neon-purple" />
            <span className="text-white/60 text-sm font-mono">เวลา:</span>
            <div className="flex flex-wrap gap-1">
              {timeOptions.map((option) => (
                <button
                  key={option.value}
                  onClick={() => onFilterChange({ ...filters, timeFilter: option.value })}
                  className={`
                    px-3 py-1 rounded text-sm font-mono transition-all
                    ${filters.timeFilter === option.value
                      ? 'bg-neon-purple/20 border border-neon-purple text-neon-purple shadow-[0_0_10px_rgba(168,85,247,0.3)]'
                      : 'bg-transparent border border-white/10 text-white/60 hover:border-white/30'
                    }
                  `}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          {/* Scope Filter */}
          <div className="flex items-center gap-3">
            <Globe className="w-4 h-4 text-neon-yellow" />
            <span className="text-white/60 text-sm font-mono">ขอบเขต:</span>
            <div className="flex flex-wrap gap-1">
              {scopeOptions.map((option) => (
                <button
                  key={option.value}
                  onClick={() => onFilterChange({ ...filters, scope: option.value })}
                  className={`
                    px-3 py-1 rounded text-sm font-mono transition-all
                    ${filters.scope === option.value
                      ? 'bg-neon-yellow/20 border border-neon-yellow text-neon-yellow shadow-[0_0_10px_rgba(250,204,21,0.3)]'
                      : 'bg-transparent border border-white/10 text-white/60 hover:border-white/30'
                    }
                  `}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Quick Stats */}
      <div className="mt-4 pt-4 border-t border-white/10 flex items-center justify-between">
        <div className="flex items-center gap-4 text-sm">
          <span className="text-white/40">
            แสดง: <span className="text-white">{typeOptions.find(o => o.value === filters.type)?.label}</span> •{' '}
            <span className="text-white">{timeOptions.find(t => t.value === filters.timeFilter)?.label}</span> •{' '}
            <span className="text-white">{scopeOptions.find(s => s.value === filters.scope)?.label}</span>
          </span>
        </div>
        <button
          onClick={() => onFilterChange({ type: 'points', timeFilter: 'all', scope: 'school' })}
          className="text-xs text-white/40 hover:text-white font-mono uppercase"
        >
          รีเซ็ตทั้งหมด
        </button>
      </div>
    </div>
  )
}
