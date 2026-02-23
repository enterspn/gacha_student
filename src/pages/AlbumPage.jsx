import { useState, useEffect, useMemo, useCallback } from 'react'
import { motion } from 'framer-motion'
import Navbar from '../components/layout/Navbar'
import CyberpunkLayout from '../components/layout/CyberpunkLayout'
import AlbumGrid from '../components/album/AlbumGrid'
import AlbumFilters from '../components/album/AlbumFilters'
import SetBonusCard from '../components/album/SetBonusCard'
import { useAuth } from '../contexts/AuthContext'
import { getAlbumData, getSetBonuses, useCardAbility } from '../firebase/services'
import { Loader2, Trophy, Sparkles } from 'lucide-react'

export default function AlbumPage() {
  const { user, refreshUser } = useAuth()
  const [loading, setLoading] = useState(true)
  const [albumData, setAlbumData] = useState(null)
  const [setBonuses, setSetBonuses] = useState([])

  // Filter state
  const [view, setView] = useState('theme')
  const [filters, setFilters] = useState({ theme: 'all', rarity: 'all' })
  const [searchQuery, setSearchQuery] = useState('')
  const [showWishlistOnly, setShowWishlistOnly] = useState(false)
  const [selectedCharacter, setSelectedCharacter] = useState(null)
  const [pendingUseCharacter, setPendingUseCharacter] = useState(null)
  const [useCardSubmitting, setUseCardSubmitting] = useState(false)
  const [useCardError, setUseCardError] = useState(null)

  const loadData = useCallback(async () => {
    if (!user?.id) return

    setLoading(true)
    try {
      const [album, sets] = await Promise.all([
        getAlbumData(user.id, view),
        getSetBonuses(),
      ])
      setAlbumData(album)
      setSetBonuses(sets)
    } catch (error) {
      console.error('Error loading album:', error)
    } finally {
      setLoading(false)
    }
  }, [user?.id, view])

  useEffect(() => {
    loadData()
  }, [loadData])

  const handleUseCardConfirm = useCallback(async () => {
    if (!pendingUseCharacter || !user?.id) return
    setUseCardSubmitting(true)
    setUseCardError(null)
    try {
      await useCardAbility(
        user.id,
        user.name || user.studentId || '',
        pendingUseCharacter.id,
        pendingUseCharacter.theme || 'football'
      )
      await refreshUser(user.id)
      await loadData()
      setPendingUseCharacter(null)
    } catch (e) {
      setUseCardError(e?.message || 'ใช้การ์ดไม่สำเร็จ')
    } finally {
      setUseCardSubmitting(false)
    }
  }, [pendingUseCharacter, user?.id, user?.name, user?.studentId, refreshUser, loadData])

  // Filter characters based on current filters
  const filteredCharacters = useMemo(() => {
    if (!albumData?.characters) return []

    return albumData.characters.filter((char) => {
      // Search filter
      if (searchQuery) {
        const query = searchQuery.toLowerCase()
        if (!char.name?.toLowerCase().includes(query)) {
          return false
        }
      }

      // Theme filter
      if (filters.theme !== 'all' && char.theme !== filters.theme) {
        return false
      }

      // Rarity filter
      if (filters.rarity !== 'all' && char.rarity !== parseInt(filters.rarity)) {
        return false
      }

      // Wishlist filter
      if (showWishlistOnly && !char.inWishlist) {
        return false
      }

      return true
    })
  }, [albumData?.characters, searchQuery, filters, showWishlistOnly])

  // Group characters by theme for theme view
  const charactersByTheme = useMemo(() => {
    if (view !== 'theme') return null

    const groups = { football: [], anime: [], famous: [] }
    filteredCharacters.forEach((char) => {
      if (groups[char.theme]) {
        groups[char.theme].push(char)
      }
    })
    return groups
  }, [filteredCharacters, view])

  // Group characters by rarity for rarity view
  const charactersByRarity = useMemo(() => {
    if (view !== 'rarity') return null

    const groups = { 5: [], 4: [], 3: [] }
    filteredCharacters.forEach((char) => {
      if (groups[char.rarity]) {
        groups[char.rarity].push(char)
      }
    })
    return groups
  }, [filteredCharacters, view])

  const handleCharacterClick = (character) => {
    setSelectedCharacter(character)
  }

  const handleWishlistToggle = (characterId, inWishlist) => {
    setAlbumData(prev => ({
      ...prev,
      characters: prev.characters.map(c =>
        c.id === characterId ? { ...c, inWishlist } : c
      )
    }))
  }

  const themeLabels = {
    football: '⚽ ตำนานลูกหนัง',
    anime: '🎌 จักรวาลอนิเมะ',
    famous: '🏛️ ยุคสมัยและบุคคลสำคัญ',
  }

  const rarityLabels = {
    5: '★★★★★ ระดับตำนาน',
    4: '★★★★ ระดับหายาก',
    3: '★★★ ระดับทั่วไป',
  }

  return (
    <CyberpunkLayout>
      <Navbar />
      <main className="pt-16 md:pt-24 pb-24 md:pb-12 px-3 sm:px-4 max-w-7xl mx-auto">
        {/* Header + Collection % */}
        <header className="mb-8 border-b border-white/10 pb-4">
          <h1 className="text-4xl font-display font-bold text-white mb-2 glitch" data-text="สมุดสะสมตัวละคร">
            สมุดสะสมตัวละคร
          </h1>
          <p className="font-mono text-neon-pink text-xs tracking-widest mb-4">
            // ตัวละครทั้งหมด: {albumData?.progress?.collected || 0} / {albumData?.progress?.total || 0}
          </p>
          {albumData?.progress && albumData.progress.total > 0 && (
            <div className="flex flex-wrap items-center gap-6 p-4 rounded-xl bg-cyber-dark/50 border border-neon-pink/20">
              <div className="flex items-center gap-3">
                <div className="relative w-16 h-16 rounded-full border-2 border-neon-pink/40 flex items-center justify-center bg-cyber-black/80">
                  <span className="text-2xl font-bold text-neon-pink font-mono">
                    {albumData.progress.percentage}%
                  </span>
                </div>
                <div>
                  <p className="text-white font-display font-bold uppercase tracking-wider">ความคืบหน้าการสะสม</p>
                  <p className="text-white/50 font-mono text-sm">
                    เก็บได้ {albumData.progress.collected} / {albumData.progress.total} ตัว
                  </p>
                </div>
              </div>
              <div className="flex-1 min-w-[120px] h-3 bg-cyber-black rounded-full overflow-hidden border border-white/10">
                <motion.div
                  className="h-full bg-gradient-to-r from-neon-pink to-neon-purple"
                  initial={{ width: 0 }}
                  animate={{ width: `${albumData.progress.percentage}%` }}
                  transition={{ duration: 0.6 }}
                />
              </div>
            </div>
          )}
        </header>

        {/* Loading State */}
        {loading && (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-neon-blue" />
            <span className="ml-2 text-white/60 font-mono">กำลังโหลดคลังสะสม...</span>
          </div>
        )}

        {!loading && albumData && (
          <>
            {/* Filters */}
            <div className="mb-8 bg-cyber-dark/30 border border-white/10 rounded-lg p-4">
              <AlbumFilters
                view={view}
                onViewChange={setView}
                filters={filters}
                onFilterChange={setFilters}
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                showWishlistOnly={showWishlistOnly}
                onWishlistToggle={setShowWishlistOnly}
              />
            </div>

            {/* Grid View */}
            {view === 'grid' && (
              <AlbumGrid
                characters={filteredCharacters}
                progress={albumData.progress}
                onCharacterClick={handleCharacterClick}
                onWishlistToggle={handleWishlistToggle}
                onUseCard={setPendingUseCharacter}
                studentDocId={user?.id}
              />
            )}

            {/* Theme View */}
            {view === 'theme' && charactersByTheme && (
              <div className="space-y-8">
                {Object.entries(charactersByTheme).map(([theme, characters]) => (
                  characters.length > 0 && (
                    <motion.div
                      key={theme}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                    >
                      <div className="flex items-center gap-2 mb-4">
                        <Trophy className="w-5 h-5 text-neon-blue" />
                        <h2 className="text-xl font-display font-bold text-white">
                          {themeLabels[theme]}
                        </h2>
                        <span className="text-white/40 text-sm font-mono">
                          ({characters.filter(c => c.isCollected).length}/{characters.length})
                        </span>
                      </div>
                      <AlbumGrid
                        characters={characters}
                        progress={{
                          collected: characters.filter(c => c.isCollected).length,
                          total: characters.length,
                          percentage: Math.round(characters.filter(c => c.isCollected).length / characters.length * 100)
                        }}
                        onCharacterClick={handleCharacterClick}
                        onWishlistToggle={handleWishlistToggle}
                        onUseCard={setPendingUseCharacter}
                        studentDocId={user?.id}
                      />
                    </motion.div>
                  )
                ))}
              </div>
            )}

            {/* Rarity View */}
            {view === 'rarity' && charactersByRarity && (
              <div className="space-y-8">
                {[5, 4, 3].map((rarity) => (
                  charactersByRarity[rarity]?.length > 0 && (
                    <motion.div
                      key={rarity}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                    >
                      <div className="flex items-center gap-2 mb-4">
                        <Sparkles className={`w-5 h-5 ${rarity === 5 ? 'text-yellow-400' : rarity === 4 ? 'text-purple-400' : 'text-blue-400'}`} />
                        <h2 className="text-xl font-display font-bold text-white">
                          {rarityLabels[rarity]}
                        </h2>
                        <span className="text-white/40 text-sm font-mono">
                          ({charactersByRarity[rarity].filter(c => c.isCollected).length}/{charactersByRarity[rarity].length})
                        </span>
                      </div>
                      <AlbumGrid
                        characters={charactersByRarity[rarity]}
                        progress={{
                          collected: charactersByRarity[rarity].filter(c => c.isCollected).length,
                          total: charactersByRarity[rarity].length,
                          percentage: Math.round(charactersByRarity[rarity].filter(c => c.isCollected).length / charactersByRarity[rarity].length * 100)
                        }}
                        onCharacterClick={handleCharacterClick}
                        onWishlistToggle={handleWishlistToggle}
                        onUseCard={setPendingUseCharacter}
                        studentDocId={user?.id}
                      />
                    </motion.div>
                  )
                ))}
              </div>
            )}

            {/* Release View */}
            {view === 'release' && (
              <AlbumGrid
                characters={filteredCharacters}
                progress={albumData.progress}
                onCharacterClick={handleCharacterClick}
                onWishlistToggle={handleWishlistToggle}
                onUseCard={setPendingUseCharacter}
                studentDocId={user?.id}
              />
            )}

            {/* Use Card confirmation modal */}
            {pendingUseCharacter && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4" onClick={() => !useCardSubmitting && setPendingUseCharacter(null)}>
                <div className="bg-cyber-dark border border-amber-500/30 rounded-2xl p-6 max-w-sm w-full shadow-2xl" onClick={(e) => e.stopPropagation()}>
                  <h3 className="text-lg font-bold text-white mb-2">ใช้ความสามารถการ์ด</h3>
                  <p className="text-white/80 text-sm mb-2">{pendingUseCharacter.name}</p>
                  <p className="text-amber-300 text-xs mb-1 font-semibold">{pendingUseCharacter.ability_name}</p>
                  <p className="text-white/60 text-xs mb-4">{pendingUseCharacter.ability_description}</p>
                  <p className="text-white/90 text-sm mb-4">ต้องการใช้ความสามารถการ์ดนี้หรือไม่? (ใช้ได้ครั้งเดียวต่อใบ)</p>
                  {useCardError && <p className="text-red-400 text-xs mb-2">{useCardError}</p>}
                  <div className="flex gap-2">
                    <button type="button" onClick={handleUseCardConfirm} disabled={useCardSubmitting} className="flex-1 py-2 rounded-lg bg-amber-500 text-slate-900 font-bold text-sm hover:bg-amber-400 disabled:opacity-50">
                      {useCardSubmitting ? 'กำลังดำเนินการ...' : 'ยืนยันใช้'}
                    </button>
                    <button type="button" onClick={() => !useCardSubmitting && setPendingUseCharacter(null)} className="py-2 px-4 rounded-lg border border-white/20 text-white/80 text-sm hover:bg-white/10">ยกเลิก</button>
                  </div>
                </div>
              </div>
            )}

            {/* Set Bonuses Section */}
            {setBonuses.length > 0 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
                className="mt-12"
              >
                <div className="flex items-center gap-2 mb-6">
                  <Trophy className="w-6 h-6 text-neon-yellow" />
                  <h2 className="text-2xl font-display font-bold text-white">รางวัลสะสมครบเซ็ต</h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {setBonuses.map((set) => (
                    <SetBonusCard
                      key={set.id}
                      set={set}
                      studentId={user.id}
                    />
                  ))}
                </div>
              </motion.div>
            )}
          </>
        )}

        {/* Empty State */}
        {!loading && !albumData && (
          <div className="text-center py-20 border border-white/10 border-dashed rounded-lg bg-cyber-dark/30">
            <p className="font-mono text-white/40 mb-4">ไม่พบข้อมูลสมุดสะสม</p>
            <p className="text-white/30 text-sm">เริ่มสุ่มตัวละครเพื่อสะสมลงสมุดกันเลย!</p>
          </div>
        )}
      </main>

      {/* Character Detail Modal */}
      {selectedCharacter && (
        <CharacterDetailModal
          character={selectedCharacter}
          onClose={() => setSelectedCharacter(null)}
        />
      )}
    </CyberpunkLayout>
  )
}

// Character Detail Modal Component
function CharacterDetailModal({ character, onClose }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="bg-cyber-dark border border-white/20 rounded-lg max-w-md w-full overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Character Image */}
        <div className="relative aspect-[3/4]">
          <img
            src={character.imageUrl}
            alt={character.name}
            className="w-full h-full object-cover"
            onError={(e) => {
              e.target.src = 'https://placehold.co/400x520/1e293b/94a3b8?text=' + encodeURIComponent(character.name || '')
            }}
          />
          <button
            onClick={onClose}
            className="absolute top-4 right-4 w-8 h-8 bg-black/50 rounded-full flex items-center justify-center text-white hover:bg-black/70 transition-colors"
          >
            ×
          </button>
        </div>

        {/* Info */}
        <div className="p-6">
          <h2 className="text-2xl font-display font-bold text-white mb-2">{character.name}</h2>

          <div className="flex items-center gap-4 mb-4">
            <span className={`px-3 py-1 rounded text-sm font-bold ${character.rarity === 5 ? 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/50' :
              character.rarity === 4 ? 'bg-purple-500/20 text-purple-400 border border-purple-500/50' :
                'bg-blue-500/20 text-blue-400 border border-blue-500/50'
              }`}>
              {'★'.repeat(character.rarity)}
            </span>
            <span className="text-white/60 capitalize">
              {character.theme === 'football' ? 'ฟุตบอล' : character.theme === 'anime' ? 'อนิเมะ' : character.theme === 'famous' ? 'คนดัง' : character.theme}
            </span>
          </div>

          {character.isCollected ? (
            <div className="space-y-2 text-sm">
              <p className="text-white/60">
                จำนวนที่สะสมได้: <span className="text-neon-blue">×{character.duplicates}</span>
              </p>
              {character.obtainedAt && (
                <p className="text-white/60">
                  ได้รับเมื่อ: <span className="text-white">{new Date(character.obtainedAt).toLocaleDateString('th-TH')}</span>
                </p>
              )}
            </div>
          ) : (
            <p className="text-white/40 text-sm">ยังไม่ได้รับตัวละครนี้</p>
          )}
        </div>
      </motion.div>
    </motion.div>
  )
}
