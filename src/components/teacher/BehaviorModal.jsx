import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Search, MessageSquare } from 'lucide-react'
import { logBehavior } from '../../firebase/services'

/**
 * BehaviorModal - Modal for logging student behavior
 * @param {Object} props
 * @param {boolean} props.isOpen
 * @param {Function} props.onClose
 * @param {Object} props.student - { id, studentId, name } or null
 * @param {Array} props.students - Array of all students (for selector if student is null)
 * @param {Array} props.categories - [{ id, name, nameTh, type, icon, color, defaultPoints }]
 * @param {Function} props.onSuccess - (logEntry) => void
 * @param {string} props.teacherId
 */
const BehaviorModal = ({
  isOpen,
  onClose,
  student,
  students = [],
  categories = [],
  onSuccess,
  teacherId
}) => {
  const [selectedStudentId, setSelectedStudentId] = useState(student?.id || '')
  const [selectedCategory, setSelectedCategory] = useState(null)
  const [points, setPoints] = useState(0)
  const [notes, setNotes] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')

  // Pre-fill student if provided
  useEffect(() => {
    if (student?.id) {
      setSelectedStudentId(student.id)
    }
  }, [student])

  // Update points when category changes
  useEffect(() => {
    if (selectedCategory) {
      setPoints(selectedCategory.defaultPoints || 0)
    }
  }, [selectedCategory])

  // Reset form when modal closes
  useEffect(() => {
    if (!isOpen) {
      if (!student) setSelectedStudentId('')
      setSelectedCategory(null)
      setPoints(0)
      setNotes('')
      setSearchTerm('')
    }
  }, [isOpen, student])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!selectedStudentId || !selectedCategory || isSubmitting) return

    setIsSubmitting(true)
    try {
      const logEntry = await logBehavior(
        selectedStudentId,
        selectedCategory.id,
        points,
        notes,
        teacherId
      )
      onSuccess?.(logEntry)
      onClose()
    } catch (error) {
      console.error('Error logging behavior:', error)
      alert('บันทึกพฤติกรรมล้มเหลว โปรดตรวจสอบข้อมูลและลองใหม่อีกครั้ง')
    } finally {
      setIsSubmitting(false)
    }
  }

  const positiveCategories = categories.filter(c => c.type === 'positive')
  const negativeCategories = categories.filter(c => c.type === 'negative')

  const filteredStudents = students.filter(s =>
    s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.studentId.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const selectedStudent = students.find(s => s.id === selectedStudentId)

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
            className="relative w-full max-w-2xl bg-slate-800 rounded-2xl shadow-2xl border border-white/10 max-h-[90vh] overflow-y-auto"
          >
            {/* Header */}
            <div className="sticky top-0 bg-slate-800 border-b border-white/10 p-6 flex items-center justify-between z-10">
              <h2 className="text-2xl font-bold text-white">บันทึกพฤติกรรม</h2>
              <button
                onClick={onClose}
                className="p-2 hover:bg-white/10 rounded-lg transition-colors"
              >
                <X className="w-6 h-6 text-white/60" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              {/* Student Selector (if no student prop) */}
              {!student && (
                <div>
                  <label className="block text-[10px] uppercase tracking-widest text-white/60 mb-2">
                    เลือกนักเรียน
                  </label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-white/30" />
                    <input
                      type="text"
                      placeholder="ค้นหาด้วยชื่อหรือรหัส..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full pl-10 pr-4 py-3 bg-slate-900/40 border border-white/10 rounded-xl text-white placeholder-white/30 focus:outline-none focus:border-amber-500/50 transition-colors"
                    />
                  </div>
                  {searchTerm && (
                    <div className="mt-2 max-h-48 overflow-y-auto bg-slate-900/40 border border-white/10 rounded-xl">
                      {filteredStudents.map((s) => (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => {
                            setSelectedStudentId(s.id)
                            setSearchTerm('')
                          }}
                          className="w-full px-4 py-3 text-left hover:bg-white/5 transition-colors border-b border-white/5 last:border-0"
                        >
                          <div className="font-bold text-white">{s.name}</div>
                          <div className="text-xs text-white/60 font-mono">{s.studentId}</div>
                        </button>
                      ))}
                      {filteredStudents.length === 0 && (
                        <div className="px-4 py-3 text-white/30 text-sm">ไม่พบบัญชีรายชื่อนักเรียน</div>
                      )}
                    </div>
                  )}
                  {selectedStudent && !searchTerm && (
                    <div className="mt-2 px-4 py-3 bg-amber-500/10 border border-amber-500/20 rounded-xl">
                      <div className="font-bold text-white">{selectedStudent.name}</div>
                      <div className="text-xs text-white/60 font-mono">{selectedStudent.studentId}</div>
                    </div>
                  )}
                </div>
              )}

              {/* Student Display (if student prop provided) */}
              {student && (
                <div className="px-4 py-3 bg-amber-500/10 border border-amber-500/20 rounded-xl">
                  <div className="font-bold text-white">{student.name}</div>
                  <div className="text-xs text-white/60 font-mono">{student.studentId}</div>
                </div>
              )}

              {/* Positive Categories */}
              {positiveCategories.length > 0 && (
                <div>
                  <label className="block text-[10px] uppercase tracking-widest text-emerald-500 mb-3">
                    พฤติกรรมเชิงบวก
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    {positiveCategories.map((category) => (
                      <button
                        key={category.id}
                        type="button"
                        onClick={() => setSelectedCategory(category)}
                        className={`p-4 rounded-xl border-2 transition-all text-left ${selectedCategory?.id === category.id
                            ? 'border-emerald-500 bg-emerald-500/10'
                            : 'border-white/10 bg-slate-900/40 hover:border-emerald-500/50'
                          }`}
                      >
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-xl">{category.icon}</span>
                          <span className="font-bold text-white text-sm">{category.name}</span>
                        </div>
                        <div className="text-xs text-emerald-500 font-mono">
                          +{category.defaultPoints} แต้ม
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Negative Categories */}
              {negativeCategories.length > 0 && (
                <div>
                  <label className="block text-[10px] uppercase tracking-widest text-red-500 mb-3">
                    พฤติกรรมควรปรับปรุง
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    {negativeCategories.map((category) => (
                      <button
                        key={category.id}
                        type="button"
                        onClick={() => setSelectedCategory(category)}
                        className={`p-4 rounded-xl border-2 transition-all text-left ${selectedCategory?.id === category.id
                            ? 'border-red-500 bg-red-500/10'
                            : 'border-white/10 bg-slate-900/40 hover:border-red-500/50'
                          }`}
                      >
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-xl">{category.icon}</span>
                          <span className="font-bold text-white text-sm">{category.name}</span>
                        </div>
                        <div className="text-xs text-red-500 font-mono">
                          {category.defaultPoints} แต้ม
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Points Input */}
              {selectedCategory && (
                <div>
                  <label className="block text-[10px] uppercase tracking-widest text-white/60 mb-2">
                    แต้ม
                  </label>
                  <input
                    type="number"
                    value={points}
                    onChange={(e) => setPoints(Number(e.target.value))}
                    className="w-full px-4 py-3 bg-slate-900/40 border border-white/10 rounded-xl text-white font-mono focus:outline-none focus:border-amber-500/50 transition-colors"
                  />
                </div>
              )}

              {/* Notes Textarea */}
              <div>
                <label className="block text-[10px] uppercase tracking-widest text-white/60 mb-2">
                  บันทึกเพิ่มเติม (ระบุหรือไม่ก็ได้)
                </label>
                <div className="relative">
                  <MessageSquare className="absolute left-3 top-3 w-5 h-5 text-white/30" />
                  <textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="ใส่รายละเอียดเพิ่มเติม..."
                    rows={3}
                    className="w-full pl-10 pr-4 py-3 bg-slate-900/40 border border-white/10 rounded-xl text-white placeholder-white/30 focus:outline-none focus:border-amber-500/50 transition-colors resize-none"
                  />
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={!selectedStudentId || !selectedCategory || isSubmitting}
                className="w-full py-4 bg-amber-500 hover:bg-amber-600 disabled:bg-white/10 disabled:text-white/30 text-slate-900 font-bold rounded-xl transition-all disabled:cursor-not-allowed"
              >
                {isSubmitting ? 'กำลังบันทึก...' : 'บันทึกพฤติกรรม'}
              </button>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}

export default BehaviorModal
