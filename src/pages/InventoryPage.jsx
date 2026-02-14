import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import Navbar from '../components/layout/Navbar'
import CyberpunkLayout from '../components/layout/CyberpunkLayout'
import { CyberCard, CyberButton } from '../components/ui/CyberComponents'
import { useAuth } from '../contexts/AuthContext'
import { getCharacterById, getDuplicateCount } from '../firebase/services'

export default function InventoryPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [filterTheme, setFilterTheme] = useState('all')
  const [filterRarity, setFilterRarity] = useState('all')
  const [cards, setCards] = useState([])

  const inventory = user?.inventory ?? []
  const totalDuplicates = getDuplicateCount(inventory)

  // Calculate duplicate count per character
  const getCharDuplicateCount = (charId) => {
    return inventory.filter(item => item.charId === charId).length
  }

  useEffect(() => {
    const load = async () => {
      const list = await Promise.all(
        inventory.map(async (entry) => {
          const char = await getCharacterById(entry.charId)
          return { ...entry, char }
        })
      )
      setCards(list.filter((c) => c.char))
    }
    load()
  }, [inventory])

  const filtered = cards.filter((c) => {
    if (filterTheme !== 'all' && c.theme !== filterTheme) return false
    if (filterRarity !== 'all' && String(c.char?.rarity) !== filterRarity) return false
    return true
  })

  const rarityColor = (r) => (r === 5 ? 'text-neon-yellow' : r === 4 ? 'text-neon-purple' : 'text-slate-400')

  return (
    <CyberpunkLayout>
      <Navbar />
      <main className="pt-16 md:pt-24 pb-24 md:pb-12 px-3 sm:px-4 max-w-7xl mx-auto">
        <header className="mb-8 flex flex-col md:flex-row justify-between items-end border-b border-white/10 pb-4">
          <div>
            <h1 className="text-4xl font-display font-bold text-white mb-2 glitch" data-text="คลังตัวละคร">
              คลังตัวละคร
            </h1>
            <p className="font-mono text-neon-blue text-xs tracking-widest">
              // ยูนิตทั้งหมด: {cards.length} | ตัวที่ซ้ำ: {totalDuplicates}
            </p>
          </div>

          <div className="flex gap-3 items-center mt-4 md:mt-0">
            {totalDuplicates > 0 && (
              <CyberButton
                onClick={() => navigate('/shop?tab=duplicates')}
                variant="secondary"
                className="text-xs"
              >
                เปลี่ยนตัวที่ซ้ำ ({totalDuplicates})
              </CyberButton>
            )}
            <Link to="/" className="text-white/60 hover:text-white font-mono text-xs uppercase tracking-wider">
              {'<'} กลับหน้าหลัก
            </Link>
          </div>
        </header>

        <div className="flex flex-col md:flex-row gap-6 mb-8 bg-cyber-dark/50 p-4 rounded-lg border border-white/5 backdrop-blur-sm">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-white/50 text-xs uppercase mr-2">ประเภท:</span>
            {['all', 'football', 'anime', 'famous'].map((t) => (
              <button
                key={t}
                onClick={() => setFilterTheme(t)}
                className={`px-3 py-1 rounded border transition-all font-mono text-xs uppercase tracking-wider ${filterTheme === t
                  ? 'bg-neon-blue/20 border-neon-blue text-neon-blue shadow-[0_0_10px_rgba(0,243,255,0.3)]'
                  : 'bg-transparent border-white/10 text-white/60 hover:border-white/30'
                  }`}
              >
                {t === 'all' ? 'ทั้งหมด' : t === 'football' ? 'ฟุตบอล' : t === 'anime' ? 'อนิเมะ' : 'คนดัง'}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-white/50 text-xs uppercase mr-2">ระดับพลัง:</span>
            {['all', '3', '4', '5'].map((r) => (
              <button
                key={r}
                onClick={() => setFilterRarity(r)}
                className={`px-3 py-1 rounded border transition-all font-mono text-xs uppercase tracking-wider ${filterRarity === r
                  ? 'bg-neon-pink/20 border-neon-pink text-neon-pink shadow-[0_0_10px_rgba(255,0,255,0.3)]'
                  : 'bg-transparent border-white/10 text-white/60 hover:border-white/30'
                  }`}
              >
                {r === 'all' ? 'ทั้งหมด' : r + ' ★'}
              </button>
            ))}
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="text-center py-20 border border-white/10 border-dashed rounded-lg bg-cyber-dark/30">
            <p className="font-mono text-white/40 mb-4">ไม่พบข้อมูล</p>
            <CyberButton onClick={() => window.location.href = '/'} variant="primary">
              เริ่มต้นการสุ่ม
            </CyberButton>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
            {filtered.map((item, i) => {
              const charCount = getCharDuplicateCount(item.charId)
              return (
                <motion.div
                  key={item.charId + item.obtainedAt + i}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.05 }}
                >
                  <CyberCard className="p-0 overflow-hidden h-full hover:border-neon-blue/50 transition-colors group">
                    <div className="aspect-[3/4] relative bg-cyber-black">
                      <img
                        src={item.char?.imageUrl}
                        alt={item.char?.name}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                        onError={(e) => {
                          e.target.src = 'https://placehold.co/200x260/1e293b/94a3b8?text=' + encodeURIComponent(item.char?.name ?? '')
                        }}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-cyber-black/90 via-transparent to-transparent opacity-60 group-hover:opacity-40 transition-opacity" />

                      <div className={`absolute top-2 right-2 text-sm font-bold ${rarityColor(item.char?.rarity)}`}>
                        {'★'.repeat(item.char?.rarity ?? 0)}
                      </div>

                      {charCount > 1 && (
                        <div className="absolute top-2 left-2 bg-neon-pink/90 text-white text-xs font-bold px-2 py-1 rounded-full border border-neon-pink shadow-[0_0_10px_rgba(255,0,255,0.5)]">
                          x{charCount}
                        </div>
                      )}
                    </div>

                    <div className="p-3">
                      <h3 className="text-white font-display font-bold text-sm truncate uppercase tracking-wide group-hover:text-neon-blue transition-colors">
                        {item.char?.name}
                      </h3>
                      <div className="flex justify-between items-center mt-1">
                        <span className="text-white/40 text-[10px] font-mono uppercase border border-white/10 px-1 rounded">
                          {item.theme === 'football' ? 'ฟุตบอล' : item.theme === 'anime' ? 'อนิเมะ' : item.theme === 'famous' ? 'คนดัง' : item.theme}
                        </span>
                        <CyberButton
                          onClick={() => navigate('/trading')}
                          variant="ghost"
                          className="text-[10px] py-0.5 px-2 h-auto"
                        >
                          แลกเปลี่ยน
                        </CyberButton>
                      </div>
                    </div>
                  </CyberCard>
                </motion.div>
              )
            })}
          </div>
        )}
      </main>
    </CyberpunkLayout>
  )
}
