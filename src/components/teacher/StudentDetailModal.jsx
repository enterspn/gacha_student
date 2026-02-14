import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Award, MessageSquare, QrCode, TrendingUp, TrendingDown, Flame } from 'lucide-react'
import { getStudentBehaviorLog, getStudentBehaviorStats } from '../../firebase/services'
import BehaviorLogEntry from './BehaviorLogEntry'

/**
 * StudentDetailModal - Detailed student profile modal
 * @param {Object} props
 * @param {boolean} props.isOpen
 * @param {Function} props.onClose
 * @param {Object} props.student - Full student object or null
 * @param {Function} props.onAwardPoints - (student) => void
 * @param {Function} props.onLogBehavior - (student) => void
 * @param {Function} props.onGenerateQR - (studentId) => void
 */
const StudentDetailModal = ({
  isOpen,
  onClose,
  student,
  onAwardPoints,
  onLogBehavior,
  onGenerateQR
}) => {
  const [behaviorLog, setBehaviorLog] = useState([])
  const [behaviorStats, setBehaviorStats] = useState(null)
  const [loading, setLoading] = useState(true)

  // Load behavior data when modal opens
  useEffect(() => {
    if (isOpen && student?.id) {
      loadBehaviorData()
    }
  }, [isOpen, student?.id])

  const loadBehaviorData = async () => {
    if (!student?.id) return

    setLoading(true)
    try {
      const [log, stats] = await Promise.all([
        getStudentBehaviorLog(student.id, 10),
        getStudentBehaviorStats(student.id)
      ])
      setBehaviorLog(log || [])
      setBehaviorStats(stats || null)
    } catch (error) {
      console.error('Error loading behavior data:', error)
    } finally {
      setLoading(false)
    }
  }

  if (!student) return null

  // Calculate collection percentage
  const collectionPercent = student.inventory?.length
    ? Math.round((student.inventory.length / 100) * 100) // Assuming 100 total cards
    : 0

  // Calculate behavior score (simple formula)
  const behaviorScore = behaviorStats
    ? behaviorStats.positive.total - Math.abs(behaviorStats.negative.total)
    : 0

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/90 backdrop-blur-md"
          />

          {/* Modal Content */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="relative w-full max-w-3xl bg-slate-800 rounded-2xl shadow-2xl border border-white/10 max-h-[90vh] overflow-y-auto"
          >
            {/* Header */}
            <div className="sticky top-0 bg-slate-800 border-b border-white/10 p-6 z-10">
              <button
                onClick={onClose}
                className="absolute top-6 right-6 p-2 hover:bg-white/10 rounded-lg transition-colors"
              >
                <X className="w-6 h-6 text-white/60" />
              </button>

              <div className="pr-12">
                <h2 className="text-3xl font-bold text-white mb-2">{student.name}</h2>
                <div className="flex items-center gap-3">
                  <span className="text-white/60 font-mono text-sm">{student.studentId}</span>
                  <span className="px-3 py-1 bg-amber-500/10 border border-amber-500/20 rounded-lg text-amber-500 text-xs font-bold">
                    {student.classroom}
                  </span>
                </div>
              </div>
            </div>

            <div className="p-6 space-y-6">
              {/* Stats Row */}
              <div className="grid grid-cols-3 gap-4">
                {/* Current Points */}
                <div className="bg-slate-900/40 rounded-xl p-4 border border-white/5">
                  <div className="text-[10px] uppercase tracking-widest text-white/60 mb-2">
                    แต้มปัจจุบัน
                  </div>
                  <div className="text-3xl font-bold text-amber-500 font-mono">
                    {student.points?.toLocaleString() || 0}
                  </div>
                </div>

                {/* Collection % */}
                <div className="bg-slate-900/40 rounded-xl p-4 border border-white/5">
                  <div className="text-[10px] uppercase tracking-widest text-white/60 mb-2">
                    การสะสมของ
                  </div>
                  <div className="text-3xl font-bold text-white font-mono">
                    {collectionPercent}%
                  </div>
                </div>

                {/* Behavior Score */}
                <div className="bg-slate-900/40 rounded-xl p-4 border border-white/5">
                  <div className="text-[10px] uppercase tracking-widest text-white/60 mb-2">
                    คะแนนพฤติกรรม
                  </div>
                  <div className={`text-3xl font-bold font-mono ${behaviorScore > 0 ? 'text-emerald-500' :
                      behaviorScore < 0 ? 'text-red-500' : 'text-white'
                    }`}>
                    {behaviorScore > 0 ? '+' : ''}{behaviorScore}
                  </div>
                </div>
              </div>

              {/* Behavior Stats */}
              {loading ? (
                <div className="bg-slate-900/40 rounded-xl p-6 border border-white/5 animate-pulse">
                  <div className="h-6 bg-white/5 rounded w-1/3 mb-4"></div>
                  <div className="space-y-3">
                    <div className="h-4 bg-white/5 rounded"></div>
                    <div className="h-4 bg-white/5 rounded"></div>
                    <div className="h-4 bg-white/5 rounded"></div>
                  </div>
                </div>
              ) : behaviorStats ? (
                <div className="bg-slate-900/40 rounded-xl p-6 border border-white/5">
                  <h3 className="text-lg font-bold text-white mb-4">สถิติพฤติกรรม</h3>
                  <div className="grid grid-cols-3 gap-4">
                    {/* Positive */}
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <TrendingUp className="w-4 h-4 text-emerald-500" />
                        <span className="text-[10px] uppercase tracking-widest text-emerald-500">
                          เชิงบวก
                        </span>
                      </div>
                      <div className="text-2xl font-bold text-white font-mono">
                        {behaviorStats.positive.count}
                      </div>
                      <div className="text-sm text-emerald-500 font-mono">
                        +{behaviorStats.positive.total} แต้ม
                      </div>
                    </div>

                    {/* Negative */}
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <TrendingDown className="w-4 h-4 text-red-500" />
                        <span className="text-[10px] uppercase tracking-widest text-red-500">
                          ควรปรับปรุง
                        </span>
                      </div>
                      <div className="text-2xl font-bold text-white font-mono">
                        {behaviorStats.negative.count}
                      </div>
                      <div className="text-sm text-red-500 font-mono">
                        {behaviorStats.negative.total} แต้ม
                      </div>
                    </div>

                    {/* Streak */}
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <Flame className="w-4 h-4 text-amber-500" />
                        <span className="text-[10px] uppercase tracking-widest text-amber-500">
                          ความต่อเนื่อง
                        </span>
                      </div>
                      <div className="text-2xl font-bold text-white font-mono">
                        {behaviorStats.streak || 0}
                      </div>
                      <div className="text-sm text-white/60">
                        วัน
                      </div>
                    </div>
                  </div>
                </div>
              ) : null}

              {/* Recent Behavior Log */}
              <div className="bg-slate-900/40 rounded-xl p-6 border border-white/5">
                <h3 className="text-lg font-bold text-white mb-4">พฤติกรรมล่าสุด</h3>
                {loading ? (
                  <div className="space-y-3">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="h-16 bg-white/5 rounded-lg animate-pulse"></div>
                    ))}
                  </div>
                ) : behaviorLog.length > 0 ? (
                  <div className="space-y-1">
                    {behaviorLog.map((entry) => (
                      <BehaviorLogEntry key={entry.id} entry={entry} />
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-white/60">
                    ยังไม่มีบันทึกพฤติกรรมในขณะนี้
                  </div>
                )}
              </div>

              {/* Quick Actions */}
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => onAwardPoints(student)}
                  className="flex items-center justify-center gap-2 px-6 py-4 bg-emerald-500 hover:bg-emerald-600 text-white font-bold rounded-xl transition-all"
                >
                  <Award className="w-5 h-5" />
                  มอบแต้ม
                </button>

                <button
                  onClick={() => onLogBehavior(student)}
                  className="flex items-center justify-center gap-2 px-6 py-4 bg-blue-500 hover:bg-blue-600 text-white font-bold rounded-xl transition-all"
                >
                  <MessageSquare className="w-5 h-5" />
                  บันทึกพฤติกรรม
                </button>

                <button
                  onClick={() => onGenerateQR(student.id)}
                  className="flex items-center justify-center gap-2 px-6 py-4 bg-indigo-500 hover:bg-indigo-600 text-white font-bold rounded-xl transition-all"
                >
                  <QrCode className="w-5 h-5" />
                  สร้าง QR Code
                </button>

                <button
                  className="flex items-center justify-center gap-2 px-6 py-4 bg-slate-900/40 hover:bg-white/5 border border-white/10 text-white font-bold rounded-xl transition-all"
                >
                  ดูโปรไฟล์ทั้งหมด
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}

export default StudentDetailModal
