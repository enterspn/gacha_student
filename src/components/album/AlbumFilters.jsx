import { useState } from 'react'
import { Search, Grid, Layout, Calendar, Heart } from 'lucide-react'

export default function AlbumFilters({
  view,
  onViewChange,
  filters,
  onFilterChange,
  searchQuery,
  onSearchChange,
  showWishlistOnly,
  onWishlistToggle,
  className = ''
}) {
  const themeOptions = [
    { value: 'all', label: 'ทั้งหมด', color: 'text-white' },
    { value: 'football', label: 'ฟุตบอล', color: 'text-green-400' },
    { value: 'anime', label: 'อนิเมะ', color: 'text-purple-400' },
    { value: 'famous', label: 'บุคคลสำคัญ', color: 'text-yellow-400' },
  ]

  const rarityOptions = [
    { value: 'all', label: 'ทั้งหมด' },
    { value: '5', label: '★★★★★', className: 'text-yellow-400' },
    { value: '4', label: '★★★★', className: 'text-purple-400' },
    { value: '3', label: '★★★', className: 'text-blue-400' },
  ]

  const viewOptions = [
    { value: 'grid', label: 'ตาราง', icon: Grid },
    { value: 'theme', label: 'ธีม', icon: Layout },
    { value: 'rarity', label: 'ความหายาก', icon: Star },
    { value: 'release', label: 'วันที่ได้รับ', icon: Calendar },
  ]

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="ค้นหาตัวละคร..."
          className="w-full pl-10 pr-4 py-3 bg-cyber-dark/50 border border-white/10 rounded-lg text-white placeholder-white/40 focus:border-neon-blue focus:outline-none transition-colors"
        />
      </div>

      {/* View Toggle */}
      <div className="flex items-center gap-2">
        <span className="text-white/60 text-sm font-mono">มุมมอง:</span>
        <div className="flex gap-1">
          {viewOptions.map((option) => {
            const Icon = option.icon
            return (
              <button
                key={option.value}
                onClick={() => onViewChange(option.value)}
                className={`
                  px-3 py-2 rounded flex items-center gap-2 text-sm font-mono transition-all
                  ${view === option.value
                    ? 'bg-neon-blue/20 border border-neon-blue text-neon-blue'
                    : 'bg-transparent border border-white/10 text-white/60 hover:border-white/30'
                  }
                `}
              >
                <Icon className="w-4 h-4" />
                {option.label}
              </button>
            )
          })}
        </div>
      </div>

      {/* Filter Row */}
      <div className="flex flex-wrap items-center gap-4">
        {/* Theme Filter */}
        <div className="flex items-center gap-2">
          <span className="text-white/60 text-sm font-mono">ธีม:</span>
          <div className="flex gap-1">
            {themeOptions.map((option) => (
              <button
                key={option.value}
                onClick={() => onFilterChange({ ...filters, theme: option.value })}
                className={`
                  px-3 py-1.5 rounded text-xs font-mono uppercase transition-all
                  ${filters.theme === option.value
                    ? 'bg-white/10 border border-white/20 text-white'
                    : 'bg-transparent border border-transparent text-white/40 hover:text-white'
                  }
                `}
              >
                <span className={option.color}>{option.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Rarity Filter */}
        <div className="flex items-center gap-2">
          <span className="text-white/60 text-sm font-mono">ระดับความหายาก:</span>
          <div className="flex gap-1">
            {rarityOptions.map((option) => (
              <button
                key={option.value}
                onClick={() => onFilterChange({ ...filters, rarity: option.value })}
                className={`
                  px-3 py-1.5 rounded text-xs font-mono transition-all
                  ${filters.rarity === option.value
                    ? 'bg-white/10 border border-white/20 text-white'
                    : 'bg-transparent border border-transparent text-white/40 hover:text-white'
                  }
                  ${option.className || ''}
                `}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        {/* Wishlist Toggle */}
        <button
          onClick={() => onWishlistToggle(!showWishlistOnly)}
          className={`
            px-3 py-1.5 rounded flex items-center gap-2 text-xs font-mono transition-all ml-auto
            ${showWishlistOnly
              ? 'bg-neon-pink/20 border border-neon-pink text-neon-pink'
              : 'bg-transparent border border-white/10 text-white/40 hover:text-neon-pink'
            }
          `}
        >
          <Heart className={`w-4 h-4 ${showWishlistOnly ? 'fill-current' : ''}`} />
          เฉพาะรายการที่อยากได้
        </button>
      </div>

      {/* Active Filters Display */}
      {(filters.theme !== 'all' || filters.rarity !== 'all' || searchQuery || showWishlistOnly) && (
        <div className="flex items-center gap-2 pt-2 border-t border-white/10">
          <span className="text-white/40 text-xs font-mono">ที่ใช้งานอยู่:</span>
          {filters.theme !== 'all' && (
            <span className="px-2 py-0.5 text-xs bg-green-500/20 border border-green-500/50 text-green-400 rounded flex items-center gap-1">
              {themeOptions.find(t => t.value === filters.theme)?.label}
              <button
                onClick={() => onFilterChange({ ...filters, theme: 'all' })}
                className="hover:text-white ml-1"
              >
                ×
              </button>
            </span>
          )}
          {filters.rarity !== 'all' && (
            <span className="px-2 py-0.5 text-xs bg-purple-500/20 border border-purple-500/50 text-purple-400 rounded flex items-center gap-1">
              {rarityOptions.find(r => r.value === filters.rarity)?.label}
              <button
                onClick={() => onFilterChange({ ...filters, rarity: 'all' })}
                className="hover:text-white ml-1"
              >
                ×
              </button>
            </span>
          )}
          {searchQuery && (
            <span className="px-2 py-0.5 text-xs bg-blue-500/20 border border-blue-500/50 text-blue-400 rounded flex items-center gap-1">
              &quot;{searchQuery}&quot;
              <button
                onClick={() => onSearchChange('')}
                className="hover:text-white ml-1"
              >
                ×
              </button>
            </span>
          )}
          {showWishlistOnly && (
            <span className="px-2 py-0.5 text-xs bg-neon-pink/20 border border-neon-pink text-neon-pink rounded flex items-center gap-1">
              <Heart className="w-3 h-3 fill-current" />
              รายการอยากได้
              <button
                onClick={() => onWishlistToggle(false)}
                className="hover:text-white ml-1"
              >
                ×
              </button>
            </span>
          )}
          <button
            onClick={() => {
              onFilterChange({ theme: 'all', rarity: 'all' })
              onSearchChange('')
              onWishlistToggle(false)
            }}
            className="text-xs text-white/40 hover:text-white ml-auto"
          >
            ล้างทั้งหมด
          </button>
        </div>
      )}
    </div>
  )
}

// Star icon component
function Star({ className }) {
  return (
    <svg className={className} fill="currentColor" viewBox="0 0 20 20">
      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
    </svg>
  )
}
