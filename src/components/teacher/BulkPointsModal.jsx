import { useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Search, Check, AlertTriangle, ChevronRight, ChevronLeft } from 'lucide-react'
import { awardPointsBulk } from '../../firebase/services'

const overlayVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
}

const modalVariants = {
  hidden: { opacity: 0, scale: 0.95, y: 20 },
  visible: { opacity: 1, scale: 1, y: 0, transition: { type: 'spring', damping: 25, stiffness: 300 } },
  exit: { opacity: 0, scale: 0.95, y: 20, transition: { duration: 0.15 } },
}

/**
 * BulkPointsModal — multi-step modal for awarding/deducting points to multiple students.
 *
 * @param {{ isOpen: boolean, onClose: function, students: array, templates: array, onSuccess: function }} props
 */
export default function BulkPointsModal({ isOpen, onClose, students = [], templates = [], onSuccess }) {
  // ── State ──────────────────────────────────────────────
  const [selectedStudentIds, setSelectedStudentIds] = useState(new Set())
  const [selectAll, setSelectAll] = useState(false)
  const [pointAmount, setPointAmount] = useState(0)
  const [reason, setReason] = useState('')
  const [selectedTemplate, setSelectedTemplate] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [results, setResults] = useState(null)
  const [step, setStep] = useState('select') // 'select' | 'confirm' | 'results'
  const [searchTerm, setSearchTerm] = useState('')

  // ── Derived ────────────────────────────────────────────
  const filteredStudents = useMemo(() => {
    if (!searchTerm.trim()) return students
    const q = searchTerm.toLowerCase()
    return students.filter(
      (s) =>
        s.name?.toLowerCase().includes(q) ||
        s.studentId?.toLowerCase().includes(q) ||
        s.classroom?.toLowerCase().includes(q)
    )
  }, [students, searchTerm])

  const selectedStudents = useMemo(
    () => students.filter((s) => selectedStudentIds.has(s.id)),
    [students, selectedStudentIds]
  )

  const isPositive = pointAmount >= 0

  // ── Handlers ───────────────────────────────────────────
  function resetState() {
    setSelectedStudentIds(new Set())
    setSelectAll(false)
    setPointAmount(0)
    setReason('')
    setSelectedTemplate(null)
    setIsSubmitting(false)
    setResults(null)
    setStep('select')
    setSearchTerm('')
  }

  function handleClose() {
    resetState()
    onClose?.()
  }

  function toggleStudent(id) {
    setSelectedStudentIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  function handleSelectAll() {
    if (selectAll) {
      setSelectedStudentIds(new Set())
      setSelectAll(false)
    } else {
      setSelectedStudentIds(new Set(filteredStudents.map((s) => s.id)))
      setSelectAll(true)
    }
  }

  function handleTemplateSelect(tpl) {
    setSelectedTemplate(tpl)
    setPointAmount(tpl.pointValue)
    setReason(tpl.name)
  }

  function handlePreview() {
    if (selectedStudentIds.size === 0 || pointAmount === 0) return
    setStep('confirm')
  }

  function handleBack() {
    setStep('select')
  }

  async function handleConfirm() {
    setIsSubmitting(true)
    try {
      const ids = Array.from(selectedStudentIds)
      const res = await awardPointsBulk(ids, pointAmount, reason, null)
      setResults(res)
      setStep('results')
      onSuccess?.(res)
    } catch (err) {
      setResults({ success: 0, failed: selectedStudentIds.size, errors: [err.message] })
      setStep('results')
    } finally {
      setIsSubmitting(false)
    }
  }

  // ── Validation ─────────────────────────────────────────
  const canPreview = selectedStudentIds.size > 0 && pointAmount !== 0 && reason.trim().length > 0

  // ── Render ─────────────────────────────────────────────
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="bulk-overlay"
          variants={overlayVariants}
          initial="hidden"
          animate="visible"
          exit="hidden"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          onClick={handleClose}
        >
          <motion.div
            key="bulk-modal"
            variants={modalVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            onClick={(e) => e.stopPropagation()}
            className="relative flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-white/10 bg-slate-900 shadow-2xl"
          >
            {/* ── Header ─────────────────────────────── */}
            <div className="flex items-center justify-between border-b border-white/5 px-6 py-4">
              <div>
                <h2 className="text-lg font-bold text-white">จัดการแต้มกลุ่ม</h2>
                <p className="text-xs text-white/40">
                  {step === 'select' && 'เลือกนักเรียนและกำหนดจำนวนแต้ม'}
                  {step === 'confirm' && 'ตรวจสอบรายละเอียดก่อนยืนยัน'}
                  {step === 'results' && 'ดำเนินการเสร็จสิ้น'}
                </p>
              </div>
              <button
                onClick={handleClose}
                className="rounded-lg p-2 text-white/40 transition-colors hover:bg-white/5 hover:text-white"
              >
                <X size={18} />
              </button>
            </div>

            {/* ── Body ───────────────────────────────── */}
            <div className="flex-1 overflow-y-auto px-6 py-4">
              {/* ─── STEP: SELECT ─────────────────────── */}
              {step === 'select' && (
                <div className="space-y-5">
                  {/* Search */}
                  <div className="relative">
                    <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
                    <input
                      type="text"
                      placeholder="ค้นหานักเรียน..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full rounded-xl border border-white/10 bg-slate-800 py-2.5 pl-10 pr-4 text-sm text-white placeholder-white/30 outline-none focus:border-amber-500/40"
                    />
                  </div>

                  {/* Select All */}
                  <label className="flex cursor-pointer items-center gap-2 text-sm text-white/60">
                    <input
                      type="checkbox"
                      checked={selectAll}
                      onChange={handleSelectAll}
                      className="accent-amber-500"
                    />
                    เลือกทั้งหมด ({filteredStudents.length})
                  </label>

                  {/* Student list */}
                  <div className="max-h-48 space-y-1 overflow-y-auto rounded-xl border border-white/5 bg-slate-800/50 p-2">
                    {filteredStudents.length === 0 && (
                      <p className="py-4 text-center text-xs text-white/30">ไม่พบบัญชีรายชื่อนักเรียน</p>
                    )}
                    {filteredStudents.map((s) => (
                      <label
                        key={s.id}
                        className={`flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2 transition-colors ${selectedStudentIds.has(s.id)
                            ? 'bg-amber-500/10 text-white'
                            : 'text-white/60 hover:bg-white/5'
                          }`}
                      >
                        <input
                          type="checkbox"
                          checked={selectedStudentIds.has(s.id)}
                          onChange={() => toggleStudent(s.id)}
                          className="accent-amber-500"
                        />
                        <span className="flex-1 truncate text-sm font-medium">{s.name}</span>
                        <span className="font-mono text-[10px] text-white/30">{s.studentId}</span>
                        <span className="font-mono text-xs text-amber-400">{s.points ?? 0}</span>
                      </label>
                    ))}
                  </div>

                  {/* Template quick-select */}
                  {templates.length > 0 && (
                    <div>
                      <p className="mb-2 text-[10px] uppercase tracking-widest text-white/30">แม่แบบด่วน</p>
                      <div className="flex flex-wrap gap-2">
                        {templates.map((tpl) => (
                          <button
                            key={tpl.id}
                            onClick={() => handleTemplateSelect(tpl)}
                            className={`flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-all ${selectedTemplate?.id === tpl.id
                                ? 'border-amber-500/40 bg-amber-500/10 text-amber-400'
                                : 'border-white/5 bg-slate-800 text-white/50 hover:border-white/10 hover:text-white/70'
                              }`}
                          >
                            <span>{tpl.icon || '⭐'}</span>
                            <span>{tpl.name}</span>
                            <span
                              className={`font-mono ${tpl.pointValue >= 0 ? 'text-emerald-400' : 'text-red-400'
                                }`}
                            >
                              {tpl.pointValue >= 0 ? '+' : ''}{tpl.pointValue}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Point amount */}
                  <div>
                    <label className="mb-1 block text-[10px] uppercase tracking-widest text-white/30">
                      จำนวนแต้ม
                    </label>
                    <input
                      type="number"
                      value={pointAmount}
                      onChange={(e) => setPointAmount(Number(e.target.value))}
                      className="w-full rounded-xl border border-white/10 bg-slate-800 px-4 py-2.5 font-mono text-sm text-white outline-none focus:border-amber-500/40"
                      placeholder="เช่น 10 หรือ -5"
                    />
                  </div>

                  {/* Reason */}
                  <div>
                    <label className="mb-1 block text-[10px] uppercase tracking-widest text-white/30">
                      เหตุผล
                    </label>
                    <input
                      type="text"
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                      className="w-full rounded-xl border border-white/10 bg-slate-800 px-4 py-2.5 text-sm text-white placeholder-white/30 outline-none focus:border-amber-500/40"
                      placeholder="ระบุเหตุผลในการจัดการแต้ม..."
                    />
                  </div>
                </div>
              )}

              {/* ─── STEP: CONFIRM ────────────────────── */}
              {step === 'confirm' && (
                <div className="space-y-5">
                  {/* Summary */}
                  <div
                    className={`rounded-xl border p-4 text-center ${isPositive
                        ? 'border-emerald-500/20 bg-emerald-500/5'
                        : 'border-red-500/20 bg-red-500/5'
                      }`}
                  >
                    <p className="text-sm text-white/60">
                      {isPositive ? 'มอบ' : 'หัก'}{' '}
                      <span className={`font-mono font-bold ${isPositive ? 'text-emerald-400' : 'text-red-400'}`}>
                        {isPositive ? '+' : ''}{pointAmount}
                      </span>{' '}
                      แต้ม {isPositive ? 'ให้กับ' : 'จาก'}{' '}
                      <span className="font-bold text-white">{selectedStudents.length}</span> นักเรียน
                    </p>
                    {reason && <p className="mt-1 text-xs text-white/40">เหตุผล: {reason}</p>}
                  </div>

                  {/* Affected students preview */}
                  <div className="max-h-56 space-y-1 overflow-y-auto rounded-xl border border-white/5 bg-slate-800/50 p-2">
                    {selectedStudents.map((s) => {
                      const newTotal = (s.points ?? 0) + pointAmount
                      return (
                        <div
                          key={s.id}
                          className="flex items-center justify-between rounded-lg px-3 py-2 text-sm text-white/70"
                        >
                          <span className="truncate font-medium">{s.name}</span>
                          <div className="flex items-center gap-2 font-mono text-xs">
                            <span className="text-white/40">{s.points ?? 0}</span>
                            <ChevronRight size={12} className="text-white/20" />
                            <span className={newTotal >= (s.points ?? 0) ? 'text-emerald-400' : 'text-red-400'}>
                              {newTotal}
                            </span>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )}

              {/* ─── STEP: RESULTS ────────────────────── */}
              {step === 'results' && results && (
                <div className="space-y-5">
                  {/* Success / Failed counts */}
                  <div className="flex gap-4">
                    <div className="flex-1 rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-4 text-center">
                      <Check size={24} className="mx-auto mb-1 text-emerald-400" />
                      <p className="text-2xl font-bold font-mono text-emerald-400">{results.success}</p>
                      <p className="text-[10px] uppercase tracking-widest text-emerald-400/60">สำเร็จ</p>
                    </div>
                    {results.failed > 0 && (
                      <div className="flex-1 rounded-xl border border-red-500/20 bg-red-500/5 p-4 text-center">
                        <AlertTriangle size={24} className="mx-auto mb-1 text-red-400" />
                        <p className="text-2xl font-bold font-mono text-red-400">{results.failed}</p>
                        <p className="text-[10px] uppercase tracking-widest text-red-400/60">ล้มเหลว</p>
                      </div>
                    )}
                  </div>

                  {/* Error details */}
                  {results.errors && results.errors.length > 0 && (
                    <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-3">
                      <p className="mb-2 text-[10px] uppercase tracking-widest text-red-400/60">ข้อผิดพลาด</p>
                      <ul className="space-y-1">
                        {results.errors.map((err, i) => (
                          <li key={i} className="text-xs text-red-300/80">
                            • {typeof err === 'string' ? err : err.message || JSON.stringify(err)}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* ── Footer ─────────────────────────────── */}
            <div className="flex items-center justify-between border-t border-white/5 px-6 py-4">
              {step === 'select' && (
                <>
                  <p className="text-xs text-white/30">
                    เลือกนักเรียน {selectedStudentIds.size} คน
                  </p>
                  <button
                    onClick={handlePreview}
                    disabled={!canPreview}
                    className={`flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold transition-all ${canPreview
                        ? 'bg-amber-500 text-slate-900 hover:bg-amber-400 active:scale-95'
                        : 'cursor-not-allowed bg-white/5 text-white/20'
                      }`}
                  >
                    ตรวจสอบ
                    <ChevronRight size={16} />
                  </button>
                </>
              )}

              {step === 'confirm' && (
                <>
                  <button
                    onClick={handleBack}
                    disabled={isSubmitting}
                    className="flex items-center gap-1 rounded-xl px-4 py-2.5 text-sm text-white/50 transition-colors hover:bg-white/5 hover:text-white"
                  >
                    <ChevronLeft size={16} />
                    ย้อนกลับ
                  </button>
                  <button
                    onClick={handleConfirm}
                    disabled={isSubmitting}
                    className="flex items-center gap-2 rounded-xl bg-amber-500 px-5 py-2.5 text-sm font-semibold text-slate-900 transition-all hover:bg-amber-400 active:scale-95 disabled:opacity-50"
                  >
                    {isSubmitting ? (
                      <>
                        <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-slate-900/30 border-t-slate-900" />
                        กำลังดำเนินการ...
                      </>
                    ) : (
                      'ยืนยัน'
                    )}
                  </button>
                </>
              )}

              {step === 'results' && (
                <button
                  onClick={handleClose}
                  className="ml-auto rounded-xl bg-white/10 px-5 py-2.5 text-sm font-semibold text-white transition-all hover:bg-white/20 active:scale-95"
                >
                  ปิด
                </button>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
