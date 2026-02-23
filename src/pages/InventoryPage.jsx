import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import Navbar from '../components/layout/Navbar'
import CyberpunkLayout from '../components/layout/CyberpunkLayout'
import { CyberCard, CyberButton } from '../components/ui/CyberComponents'
import { useAuth } from '../contexts/AuthContext'
import { getCharacterById, getRareCardById, getDuplicateCount, createRequest, useCardAbility } from '../firebase/services'
import { Gift, X, Zap } from 'lucide-react'

const EFFECT_OPTIONS = ['Skip Homework', 'ขอคำใบ้ตอนสอบ', 'ยกเว้นการถูกสุ่มตอบ', 'อื่นๆ']

export default function InventoryPage() {
  const { user, refreshUser } = useAuth()
  const navigate = useNavigate()
  const [filterTheme, setFilterTheme] = useState('all')
  const [filterRarity, setFilterRarity] = useState('all')
  const [cards, setCards] = useState([])
  const [useCardModal, setUseCardModal] = useState(null) // { char, entry } for 5-star (legacy request)
  const [abilityConfirmModal, setAbilityConfirmModal] = useState(null) // { char, entry } for Ability System
  const [useCardEffect, setUseCardEffect] = useState('Skip Homework')
  const [useCardSubmitting, setUseCardSubmitting] = useState(false)
  const [useCardError, setUseCardError] = useState(null)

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
          let char
          if (entry.isRare) {
            char = await getRareCardById(entry.charId)
          } else {
            char = await getCharacterById(entry.charId)
          }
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

  const rarityColor = (r) => (r === 6 ? 'text-amber-400 drop-shadow-[0_0_6px_rgba(245,158,11,0.8)]' : r === 5 ? 'text-neon-yellow' : r === 4 ? 'text-neon-purple' : 'text-slate-400')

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
            {['all', 'football', 'anime', 'famous', 'rare'].map((t) => (
              <button
                key={t}
                onClick={() => setFilterTheme(t)}
                className={`px-3 py-1 rounded border transition-all font-mono text-xs uppercase tracking-wider ${filterTheme === t
                  ? t === 'rare'
                    ? 'bg-amber-500/20 border-amber-500 text-amber-400 shadow-[0_0_10px_rgba(245,158,11,0.3)]'
                    : 'bg-neon-blue/20 border-neon-blue text-neon-blue shadow-[0_0_10px_rgba(0,243,255,0.3)]'
                  : 'bg-transparent border-white/10 text-white/60 hover:border-white/30'
                  }`}
              >
                {t === 'all' ? 'ทั้งหมด' : t === 'football' ? 'ฟุตบอล' : t === 'anime' ? 'อนิเมะ' : t === 'famous' ? 'คนดัง' : '★ แรร์'}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-white/50 text-xs uppercase mr-2">ระดับพลัง:</span>
            {['all', '3', '4', '5', '6'].map((r) => (
              <button
                key={r}
                onClick={() => setFilterRarity(r)}
                className={`px-3 py-1 rounded border transition-all font-mono text-xs uppercase tracking-wider ${filterRarity === r
                  ? r === '6'
                    ? 'bg-amber-500/20 border-amber-500 text-amber-400 shadow-[0_0_10px_rgba(245,158,11,0.3)]'
                    : 'bg-neon-pink/20 border-neon-pink text-neon-pink shadow-[0_0_10px_rgba(255,0,255,0.3)]'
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
                  <CyberCard className={`p-0 overflow-hidden h-full transition-colors group ${item.isRare ? 'border-amber-500/40 hover:border-amber-400/70 shadow-[0_0_20px_rgba(245,158,11,0.15)] hover:shadow-[0_0_30px_rgba(245,158,11,0.3)]' : 'hover:border-neon-blue/50'}`}>
                    <div className={`aspect-[3/4] relative ${item.isRare ? 'bg-gradient-to-br from-amber-900/40 to-yellow-900/20' : 'bg-cyber-black'}`}>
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
                        {item.isRare ? '6★' : '★'.repeat(item.char?.rarity ?? 0)}
                      </div>

                      {item.isRare && (
                        <div className="absolute top-2 left-2 flex items-center gap-1 px-1.5 py-0.5 bg-gradient-to-r from-amber-500 to-yellow-500 rounded-full">
                          <span className="text-[8px] font-black text-slate-900 uppercase tracking-wider">RARE</span>
                        </div>
                      )}

                      {charCount > 1 && (
                        <div className="absolute top-2 left-2 bg-neon-pink/90 text-white text-xs font-bold px-2 py-1 rounded-full border border-neon-pink shadow-[0_0_10px_rgba(255,0,255,0.5)]">
                          x{charCount}
                        </div>
                      )}
                      {item.isUsed && (
                        <div className="absolute top-2 left-2 right-2 text-center py-1 bg-slate-700/90 text-white/90 text-[10px] font-mono uppercase rounded border border-white/20">
                          ใช้แล้ว
                        </div>
                      )}
                    </div>

                    <div className="p-3">
                      <h3 className="text-white font-display font-bold text-sm truncate uppercase tracking-wide group-hover:text-neon-blue transition-colors">
                        {item.char?.name}
                      </h3>
                      {(item.char?.ability_name || item.char?.ability_description) && (
                        <div className="mt-1 mb-1.5">
                          <p className="text-[10px] font-semibold text-amber-300/95 truncate" title={item.char?.ability_description}>
                            {item.char?.ability_name}
                          </p>
                          <p className="text-[9px] text-white/50 line-clamp-2" title={item.char?.ability_description}>
                            {item.char?.ability_description}
                          </p>
                        </div>
                      )}
                      <div className="flex justify-between items-center mt-1 flex-wrap gap-1">
                        <span className="text-white/40 text-[10px] font-mono uppercase border border-white/10 px-1 rounded">
                          {item.theme === 'football' ? 'ฟุตบอล' : item.theme === 'anime' ? 'อนิเมะ' : item.theme === 'famous' ? 'คนดัง' : item.theme === 'rare' ? '★ แรร์' : item.theme}
                        </span>
                        <div className="flex gap-1 flex-wrap">
                          {!item.isUsed && (
                            <CyberButton
                              onClick={(e) => { e.stopPropagation(); setAbilityConfirmModal({ char: item.char, entry: item }); setUseCardError(null); }}
                              variant="secondary"
                              className="text-[10px] py-0.5 px-2 h-auto flex items-center gap-1"
                            >
                              <Zap className="w-3 h-3" /> ใช้การ์ด
                            </CyberButton>
                          )}
                          {(item.char?.rarity === 5) && !item.isUsed && (
                            <CyberButton
                              onClick={(e) => { e.stopPropagation(); setUseCardModal({ char: item.char, entry: item }); setUseCardEffect('Skip Homework'); setUseCardError(null); }}
                              variant="ghost"
                              className="text-[10px] py-0.5 px-2 h-auto flex items-center gap-1 border border-amber-500/30 text-amber-400"
                            >
                              <Gift className="w-3 h-3" /> ส่งคำขอ 5★
                            </CyberButton>
                          )}
                          <CyberButton
                            onClick={() => navigate('/trading')}
                            variant="ghost"
                            className="text-[10px] py-0.5 px-2 h-auto"
                          >
                            แลกเปลี่ยน
                          </CyberButton>
                        </div>
                      </div>
                    </div>
                  </CyberCard>
                </motion.div>
              )
            })}
          </div>
        )}

        {/* Ability Use confirmation: "Are you sure you want to use this card's ability?" */}
        {abilityConfirmModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4" onClick={() => !useCardSubmitting && setAbilityConfirmModal(null)}>
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="bg-cyber-dark border border-amber-500/30 rounded-2xl p-6 max-w-sm w-full shadow-2xl" onClick={(e) => e.stopPropagation()}>
              <div className="flex justify-between items-center mb-3">
                <h3 className="text-lg font-bold text-white">ใช้ความสามารถการ์ด</h3>
                <button type="button" onClick={() => !useCardSubmitting && setAbilityConfirmModal(null)} className="p-1 text-white/50 hover:text-white"><X className="w-5 h-5" /></button>
              </div>
              <p className="text-white/80 text-sm mb-2">{abilityConfirmModal.char?.name}</p>
              <p className="text-amber-300 text-xs font-semibold mb-0.5">{abilityConfirmModal.char?.ability_name}</p>
              <p className="text-white/60 text-xs mb-4">{abilityConfirmModal.char?.ability_description}</p>
              <p className="text-white/90 text-sm mb-4">ต้องการใช้ความสามารถการ์ดนี้หรือไม่? (ใช้ได้ครั้งเดียวต่อใบ และจะแจ้งครูทราบ)</p>
              {useCardError && <p className="text-red-400 text-xs mb-2">{useCardError}</p>}
              <div className="flex gap-2">
                <CyberButton className="flex-1 justify-center" disabled={useCardSubmitting} onClick={async () => {
                  setUseCardSubmitting(true); setUseCardError(null)
                  try {
                    await useCardAbility(user.id, user.name || user.studentId || '', abilityConfirmModal.char?.id, abilityConfirmModal.char?.theme || 'football')
                    await refreshUser(user.id)
                    setAbilityConfirmModal(null)
                  } catch (e) {
                    setUseCardError(e?.message || 'ใช้การ์ดไม่สำเร็จ')
                  } finally {
                    setUseCardSubmitting(false)
                  }
                }}>
                  {useCardSubmitting ? 'กำลังดำเนินการ...' : 'ยืนยันใช้'}
                </CyberButton>
                <CyberButton variant="secondary" onClick={() => !useCardSubmitting && setAbilityConfirmModal(null)}>ยกเลิก</CyberButton>
              </div>
            </motion.div>
          </div>
        )}

        {/* Use Card (5-star) Modal - ส่งคำขอสิทธิ์ */}
        {useCardModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4" onClick={() => !useCardSubmitting && setUseCardModal(null)}>
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-cyber-dark border border-white/20 rounded-2xl p-6 max-w-sm w-full shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-bold text-white">ใช้การ์ด 5★</h3>
                <button type="button" onClick={() => !useCardSubmitting && setUseCardModal(null)} className="p-1 text-white/50 hover:text-white">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <p className="text-white/70 text-sm mb-2">การ์ด: <span className="font-bold text-neon-yellow">{useCardModal.char?.name}</span></p>
              <label className="block text-white/50 text-xs mb-1">Effect (สิทธิ์ที่ขอ)</label>
              <select
                value={useCardEffect}
                onChange={(e) => setUseCardEffect(e.target.value)}
                className="w-full px-3 py-2 bg-cyber-black border border-white/10 rounded-lg text-white text-sm mb-4"
              >
                {EFFECT_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
              {useCardError && <p className="text-red-400 text-xs mb-2">{useCardError}</p>}
              <div className="flex gap-2">
                <CyberButton
                  className="flex-1 justify-center"
                  disabled={useCardSubmitting}
                  onClick={async () => {
                    setUseCardSubmitting(true); setUseCardError(null)
                    try {
                      await createRequest(user.id, user.name || user.studentId, useCardModal.char?.name, useCardEffect)
                      setUseCardModal(null)
                    } catch (e) {
                      setUseCardError(e?.message || 'ส่งคำขอไม่สำเร็จ')
                    } finally {
                      setUseCardSubmitting(false)
                    }
                  }}
                >
                  {useCardSubmitting ? 'กำลังส่ง...' : 'ส่งคำขอ'}
                </CyberButton>
                <CyberButton variant="secondary" onClick={() => !useCardSubmitting && setUseCardModal(null)}>ยกเลิก</CyberButton>
              </div>
            </motion.div>
          </div>
        )}
      </main>
    </CyberpunkLayout>
  )
}
