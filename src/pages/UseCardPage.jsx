import { useState, useEffect } from 'react'
import Navbar from '../components/layout/Navbar'
import CyberpunkLayout from '../components/layout/CyberpunkLayout'
import { CyberCard, CyberButton } from '../components/ui/CyberComponents'
import { useAuth } from '../contexts/AuthContext'
import { getStudentProfile, getCharacterById, createCardRedemption, createRequest } from '../firebase/services'
import { Loader2, X } from 'lucide-react'

const RARITY_LABELS = { 3: 'R', 4: 'SR', 5: 'SSR' }
const RARITY_COLORS = { 3: 'text-blue-400', 4: 'text-purple-400', 5: 'text-amber-400' }
const TYPE_LABELS = {
  exchange: 'แลกปากกา/ยางลบจากครู',
  extend: 'เลื่อนส่งงานได้ 1 วัน',
  lifeline: 'ช่วยชีวิต (คำใบ้/ยกเว้นถูกสุ่มตอบ)',
}
const RARITY_TYPES = { 3: 'exchange', 4: 'extend', 5: 'lifeline' }

export default function UseCardPage() {
  const { user } = useAuth()
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [cards, setCards] = useState([]) // { charId, theme, count, name, rarity, imageUrl }
  const [modal, setModal] = useState(null) // { charId, theme, name, rarity }
  const [note, setNote] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!user?.id) return
    setLoading(true)
    getStudentProfile(user.id)
      .then((p) => {
        setProfile(p)
        const inv = p?.inventory || []
        const byKey = {}
        inv.forEach((i) => {
          const key = `${i.charId}|${i.theme}`
          if (!byKey[key]) byKey[key] = { charId: i.charId, theme: i.theme, count: 0 }
          byKey[key].count++
        })
        return Promise.all(
          Object.values(byKey).map(async (row) => {
            const char = await getCharacterById(row.charId)
            return {
              ...row,
              name: char?.name || '?',
              rarity: char?.rarity ?? 3,
              imageUrl: char?.imageUrl || '',
            }
          })
        )
      })
      .then(setCards)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))
  }, [user?.id])

  const canUseType = (rarity) => RARITY_TYPES[rarity] != null

  const handleUse = async () => {
    if (!modal || !user?.id) return
    const type = RARITY_TYPES[modal.rarity]
    setSubmitting(true)
    setError(null)
    try {
      await createCardRedemption(
        user.id,
        profile?.name || user.name || user.studentId,
        modal.charId,
        modal.theme,
        type,
        note
      )
      // 5★ Use Card → ส่งเข้า requests ให้ครูอนุมัติใน Admin
      if (modal.rarity === 5) {
        const effect = TYPE_LABELS[type] || 'ช่วยชีวิต (ขอยกเว้น/คำใบ้)'
        await createRequest(user.id, profile?.name || user.name || user.studentId, modal.name, effect)
      }
      setModal(null)
      setNote('')
      setCards((prev) => {
        const key = `${modal.charId}|${modal.theme}`
        return prev.map((c) => {
          const k = `${c.charId}|${c.theme}`
          if (k !== key) return c
          return { ...c, count: c.count - 1 }
        }).filter((c) => c.count > 0)
      })
    } catch (e) {
      setError(e?.message || 'ใช้การ์ดไม่สำเร็จ')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <CyberpunkLayout>
      <Navbar />
      <main className="pt-16 md:pt-24 pb-24 md:pb-12 px-3 sm:px-4 max-w-4xl mx-auto">
        <h1 className="text-3xl font-display font-bold text-white mb-2">ใช้การ์ดนำโชค</h1>
        <p className="text-white/60 font-mono text-sm mb-6">
          ใช้การ์ดแลกสิทธิ์ในห้องเรียน — R: แลกของจากครู, SR: เลื่อนส่งงาน 1 วัน, SSR: ช่วยชีวิต
        </p>

        {loading && (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-neon-pink" />
          </div>
        )}

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-red-500/20 border border-red-500/40 text-red-300 text-sm">
            {error}
          </div>
        )}

        {!loading && cards.length === 0 && (
          <CyberCard className="p-8 text-center text-white/50">
            คุณยังไม่มีการ์ดในคลัง — ไปสุ่มที่ตู้กาชาก่อนนะ
          </CyberCard>
        )}

        {!loading && cards.length > 0 && (
          <div className="grid gap-4 sm:grid-cols-2">
            {cards.map((card) => (
              <CyberCard key={`${card.charId}|${card.theme}`} className="p-4 flex items-center gap-4">
                {card.imageUrl ? (
                  <img src={card.imageUrl} alt="" className="w-16 h-16 rounded-lg object-cover border border-white/10" />
                ) : (
                  <div className="w-16 h-16 rounded-lg bg-white/10 flex items-center justify-center text-2xl">
                    🎴
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-white truncate">{card.name}</p>
                  <p className={`text-xs font-mono ${RARITY_COLORS[card.rarity]}`}>
                    {RARITY_LABELS[card.rarity]} · มี {card.count} ใบ
                  </p>
                  <p className="text-white/50 text-xs mt-0.5">{TYPE_LABELS[RARITY_TYPES[card.rarity]]}</p>
                </div>
                <CyberButton
                  variant="secondary"
                  size="sm"
                  onClick={() => setModal({ charId: card.charId, theme: card.theme, name: card.name, rarity: card.rarity })}
                  disabled={!canUseType(card.rarity)}
                >
                  ใช้การ์ด
                </CyberButton>
              </CyberCard>
            ))}
          </div>
        )}

        {/* Modal */}
        {modal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4" onClick={() => !submitting && setModal(null)}>
            <CyberCard className="max-w-md w-full p-6" onClick={(e) => e.stopPropagation()}>
              <div className="flex justify-between items-start mb-4">
                <h3 className="text-xl font-bold text-white">ใช้การ์ด: {modal.name}</h3>
                <button type="button" onClick={() => !submitting && setModal(null)} className="p-1 text-white/50 hover:text-white">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <p className={`font-mono ${RARITY_COLORS[modal.rarity]} mb-2`}>
                ระดับ {RARITY_LABELS[modal.rarity]} → {TYPE_LABELS[RARITY_TYPES[modal.rarity]]}
              </p>
              <label className="block text-white/60 text-sm mb-1">หมายเหตุ (ไม่บังคับ)</label>
              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="เช่น ต้องการปากกา 1 ด้าม"
                className="w-full px-3 py-2 bg-cyber-dark border border-white/10 rounded-lg text-white text-sm mb-4"
              />
              <div className="flex gap-2">
                <CyberButton onClick={handleUse} disabled={submitting} className="flex-1 justify-center">
                  {submitting ? <Loader2 className="w-5 h-5 animate-spin" /> : 'ยืนยันใช้การ์ด'}
                </CyberButton>
                <CyberButton variant="secondary" onClick={() => !submitting && setModal(null)}>
                  ยกเลิก
                </CyberButton>
              </div>
            </CyberCard>
          </div>
        )}
      </main>
    </CyberpunkLayout>
  )
}
