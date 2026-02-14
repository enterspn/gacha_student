import { ChevronDown, Users } from 'lucide-react'
import { useState, useRef, useEffect } from 'react'

/**
 * ClassroomSelector — custom dropdown for filtering students by classroom.
 *
 * @param {{ classrooms: array, selectedClassroom: string, onSelect: function, loading: boolean }} props
 */
export default function ClassroomSelector({ classrooms = [], selectedClassroom = 'all', onSelect, loading = false }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  // Close on outside click
  useEffect(() => {
    function handleClickOutside(e) {
      if (ref.current && !ref.current.contains(e.target)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  // Close on Escape
  useEffect(() => {
    function handleKey(e) {
      if (e.key === 'Escape') setOpen(false)
    }
    if (open) {
      document.addEventListener('keydown', handleKey)
      return () => document.removeEventListener('keydown', handleKey)
    }
  }, [open])

  const totalStudents = classrooms.reduce((sum, c) => sum + (c.studentCount || 0), 0)

  const selectedLabel =
    selectedClassroom === 'all'
      ? 'ทุกห้องเรียน'
      : classrooms.find((c) => c.name === selectedClassroom)?.name || selectedClassroom

  const selectedCount =
    selectedClassroom === 'all'
      ? totalStudents
      : classrooms.find((c) => c.name === selectedClassroom)?.studentCount ?? 0

  function handleSelect(value) {
    onSelect?.(value)
    setOpen(false)
  }

  return (
    <div ref={ref} className="relative inline-block min-w-[200px]">
      {/* Trigger button */}
      <button
        onClick={() => setOpen((prev) => !prev)}
        disabled={loading}
        className={`
          flex w-full items-center gap-2 rounded-xl border px-4 py-2.5 text-sm transition-all
          bg-slate-800 text-white
          ${open ? 'border-amber-500/40 ring-1 ring-amber-500/20' : 'border-white/10 hover:border-white/20'}
          ${loading ? 'cursor-wait opacity-60' : 'cursor-pointer'}
        `}
      >
        <Users size={16} className="shrink-0 text-white/40" />
        <span className="flex-1 truncate text-left font-medium">{selectedLabel}</span>
        <span className="shrink-0 rounded-md bg-white/5 px-1.5 py-0.5 font-mono text-[10px] text-white/40">
          {selectedCount}
        </span>
        <ChevronDown
          size={14}
          className={`shrink-0 text-white/30 transition-transform ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {/* Dropdown */}
      {open && (
        <div className="absolute left-0 right-0 z-50 mt-1 overflow-hidden rounded-xl border border-white/10 bg-slate-800 shadow-xl shadow-black/30">
          <div className="max-h-64 overflow-y-auto py-1">
            {/* All Classes option */}
            <button
              onClick={() => handleSelect('all')}
              className={`flex w-full items-center gap-3 px-4 py-2.5 text-sm transition-colors ${selectedClassroom === 'all'
                  ? 'bg-amber-500/10 text-amber-400'
                  : 'text-white/60 hover:bg-white/5 hover:text-white'
                }`}
            >
              <Users size={14} className="shrink-0" />
              <span className="flex-1 text-left font-medium">ทุกห้องเรียน</span>
              <span className="shrink-0 rounded-md bg-white/5 px-1.5 py-0.5 font-mono text-[10px]">
                {totalStudents}
              </span>
            </button>

            {/* Divider */}
            {classrooms.length > 0 && <div className="mx-3 my-1 border-t border-white/5" />}

            {/* Classroom options */}
            {classrooms.map((c) => (
              <button
                key={c.name}
                onClick={() => handleSelect(c.name)}
                className={`flex w-full items-center gap-3 px-4 py-2.5 text-sm transition-colors ${selectedClassroom === c.name
                    ? 'bg-amber-500/10 text-amber-400'
                    : 'text-white/60 hover:bg-white/5 hover:text-white'
                  }`}
              >
                <span className="flex-1 text-left font-medium">{c.name}</span>
                <span className="shrink-0 rounded-md bg-white/5 px-1.5 py-0.5 font-mono text-[10px]">
                  {c.studentCount || 0}
                </span>
              </button>
            ))}

            {/* Empty state */}
            {classrooms.length === 0 && !loading && (
              <p className="px-4 py-3 text-center text-xs text-white/30">ไม่พบข้อมูลห้องเรียน</p>
            )}

            {/* Loading state */}
            {loading && (
              <div className="flex items-center justify-center gap-2 px-4 py-3">
                <span className="inline-block h-3 w-3 animate-spin rounded-full border-2 border-white/10 border-t-amber-500" />
                <span className="text-xs text-white/30">กำลังโหลด...</span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
