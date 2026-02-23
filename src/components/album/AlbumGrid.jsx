import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Heart, Star, Sparkles } from 'lucide-react'
import { toggleWishlist } from '../../firebase/services'

export default function AlbumGrid({
  characters,
  progress,
  onCharacterClick,
  onWishlistToggle,
  onUseCard,
  studentDocId,
  className = ''
}) {
  const [hoveredId, setHoveredId] = useState(null)

  const rarityColor = (rarity) => {
    switch (rarity) {
      case 5: return 'from-red-500/20 to-red-600/20 border-red-500' // ตัวหายาก กรอบแดง
      case 4: return 'from-purple-500/20 to-pink-500/20 border-purple-500/50'
      case 3: return 'from-blue-500/20 to-cyan-500/20 border-blue-500/50'
      default: return 'from-gray-500/20 to-gray-600/20 border-gray-500/50'
    }
  }

  const rarityGlow = (rarity) => {
    switch (rarity) {
      case 5: return 'shadow-[0_0_25px_rgba(239,68,68,0.6)]'
      case 4: return 'shadow-[0_0_20px_rgba(168,85,247,0.5)]'
      case 3: return 'shadow-[0_0_20px_rgba(59,130,246,0.5)]'
      default: return ''
    }
  }

  const CharacterCard = ({ character }) => {
    const [wishlisted, setWishlisted] = useState(character.inWishlist)
    const isHovered = hoveredId === character.id

    const handleWishlist = async (e) => {
      e.stopPropagation()
      try {
        await toggleWishlist(character.studentDocId, character.id)
        setWishlisted(!wishlisted)
        onWishlistToggle?.(character.id, !wishlisted)
      } catch (error) {
        console.error('Error toggling wishlist:', error)
      }
    }

    return (
      <motion.div
        layout
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        whileHover={{ scale: 1.05 }}
        onMouseEnter={() => setHoveredId(character.id)}
        onMouseLeave={() => setHoveredId(null)}
        onClick={() => onCharacterClick?.(character)}
        className={`
          relative aspect-card rounded-lg overflow-hidden cursor-pointer
          border-2 transition-all duration-300
          ${character.isCollected
            ? rarityColor(character.rarity)
            : 'bg-cyber-black border-white/10 grayscale'
          }
          ${character.isCollected ? rarityGlow(character.rarity) : ''}
          ${character.inShowcase ? 'ring-2 ring-neon-yellow ring-offset-2 ring-offset-cyber-black' : ''}
        `}
      >
        {/* Character Image */}
        <div className="absolute inset-0">
          {character.imageUrl ? (
            <img
              src={character.imageUrl}
              alt={character.name}
              className={`
                w-full h-full object-cover transition-all duration-500
                ${!character.isCollected ? 'opacity-30 grayscale' : ''}
                ${isHovered ? 'scale-110' : ''}
              `}
              onError={(e) => {
                e.target.src = 'https://placehold.co/200x260/1e293b/94a3b8?text=' + encodeURIComponent(character.name || '')
              }}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-cyber-black">
              <span className="text-white/30">{character.name?.charAt(0)}</span>
            </div>
          )}
        </div>

        {/* Missing Overlay */}
        {!character.isCollected && (
          <div className="absolute inset-0 bg-cyber-black/60 flex items-center justify-center">
            <div className="text-center">
              <Sparkles className="w-8 h-8 text-white/20 mx-auto mb-2" />
              <span className="text-white/30 text-sm font-mono">ยังไม่มี</span>
            </div>
          </div>
        )}

        {/* Collected Overlay */}
        {character.isCollected && (
          <>
            {/* Gradient Overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-cyber-black via-transparent to-transparent opacity-60" />

            {/* Rarity Badge */}
            <div className="absolute top-2 right-2">
              <div className={`
                px-2 py-1 rounded text-xs font-bold
                ${character.rarity === 5 ? 'bg-red-500/80 text-white' : ''}
                ${character.rarity === 4 ? 'bg-purple-500/80 text-white' : ''}
                ${character.rarity === 3 ? 'bg-blue-500/80 text-white' : ''}
              `}>
                {'★'.repeat(character.rarity)}
              </div>
            </div>

            {/* Duplicate Count */}
            {character.duplicates > 1 && (
              <div className="absolute top-2 left-2 px-2 py-0.5 bg-neon-blue/80 text-white text-xs font-bold rounded">
                ×{character.duplicates}
              </div>
            )}

            {/* Showcase Badge */}
            {character.inShowcase && (
              <div className="absolute -top-1 -right-1">
                <div className="w-6 h-6 bg-neon-yellow rounded-full flex items-center justify-center">
                  <Star className="w-4 h-4 text-black fill-current" />
                </div>
              </div>
            )}
          </>
        )}

        {/* Wishlist Button */}
        {character.isCollected && (
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={handleWishlist}
            className={`
              absolute bottom-2 right-2 w-8 h-8 rounded-full flex items-center justify-center
              transition-colors
              ${wishlisted
                ? 'bg-neon-pink text-white'
                : 'bg-white/10 text-white/40 hover:bg-white/20'
              }
            `}
          >
            <Heart className={`w-4 h-4 ${wishlisted ? 'fill-current' : ''}`} />
          </motion.button>
        )}

        {/* Name Plate + Ability */}
        <div className="absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-cyber-black to-transparent">
          <h3 className={`
            font-display font-bold truncate uppercase tracking-wide
            ${character.isCollected ? 'text-white' : 'text-white/30'}
            ${isHovered ? 'text-neon-blue' : ''}
          `}>
            {character.name}
          </h3>
          <div className="flex items-center gap-2 text-xs text-white/40">
            <span className="capitalize">{character.theme}</span>
            {character.obtainedAt && (
              <span className="text-white/30">
                {new Date(character.obtainedAt).toLocaleDateString()}
              </span>
            )}
          </div>
          {(character.ability_name || character.ability_description) && (
            <div className="mt-1">
              <p className="text-[10px] font-semibold text-amber-300/95 truncate" title={character.ability_description}>
                {character.ability_name}
              </p>
              <p className="text-[9px] text-white/60 truncate" title={character.ability_description}>
                {character.ability_description}
              </p>
            </div>
          )}
          {!(character.ability_name || character.ability_description) && (character.specialEffect || character.rarity >= 4) && (
            <p className="text-[10px] text-amber-300/90 mt-0.5 truncate">
              {character.specialEffect || (character.rarity === 5 ? 'ช่วยชีวิต' : character.rarity === 4 ? 'เลื่อนส่งงาน 1 วัน' : '')}
            </p>
          )}
          {studentDocId && character.isCollected && (character.unusedCount ?? 0) > 0 && onUseCard && (
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); onUseCard(character); }}
              className="mt-1.5 w-full py-1 rounded bg-amber-500/20 border border-amber-500/50 text-amber-300 text-[10px] font-bold uppercase tracking-wider hover:bg-amber-500/30 transition-colors"
            >
              ใช้การ์ด
            </button>
          )}
        </div>

        {/* Hover Glow Effect */}
        {isHovered && character.isCollected && (
          <div className={`
            absolute inset-0 rounded-lg pointer-events-none
            bg-gradient-to-br from-neon-blue/10 to-transparent
            animate-pulse
          `} />
        )}
      </motion.div>
    )
  }

  return (
    <div className={className}>
      {/* Progress Header */}
      <div className="mb-6 p-4 bg-cyber-dark/50 border border-white/10 rounded-lg">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-white font-display font-bold">ความคืบหน้าการสะสม</h3>
          <span className="text-neon-blue font-mono text-lg">
            {progress.collected} / {progress.total}
          </span>
        </div>

        {/* Progress Bar */}
        <div className="h-3 bg-cyber-black rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${progress.percentage}%` }}
            transition={{ duration: 1, ease: 'easeOut' }}
            className="h-full bg-gradient-to-r from-neon-blue to-neon-purple"
          />
        </div>

        <div className="flex justify-between mt-2 text-xs text-white/40 font-mono">
          <span>สะสมสำเร็จ {progress.percentage}% </span>
          <span>ยังขาดอีก {progress.total - progress.collected} ตัว</span>
        </div>
      </div>

      {/* Character Grid */}
      {characters.length === 0 ? (
        <div className="text-center py-20 border border-white/10 border-dashed rounded-lg bg-cyber-dark/30">
          <p className="font-mono text-white/40 mb-4">ไม่พบตัวละคร</p>
          <p className="text-white/30 text-sm">สุ่มตัวละครเพื่อเพิ่มลงในสมุดสะสมของคุณ!</p>
        </div>
      ) : (
        <motion.div
          layout
          className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-7 gap-4"
        >
          <AnimatePresence>
            {characters.map((character) => (
              <CharacterCard key={character.id} character={character} />
            ))}
          </AnimatePresence>
        </motion.div>
      )}
    </div>
  )
}
