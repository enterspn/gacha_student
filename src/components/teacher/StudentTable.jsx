import { useState, useMemo } from 'react'
import { ChevronUp, ChevronDown, Plus, Minus, Trash2 } from 'lucide-react'

const COLUMNS = [
  { key: 'select', label: '', sortable: false, hideOnSmall: false },
  { key: 'rank', label: '#', sortable: false, hideOnSmall: false },
  { key: 'name', label: 'ชื่อ / รหัส', sortable: true, hideOnSmall: false },
  { key: 'classroom', label: 'ห้องเรียน', sortable: true, hideOnSmall: true },
  { key: 'points', label: 'แต้ม', sortable: true, hideOnSmall: false },
  { key: 'behavior', label: 'พฤติกรรม', sortable: true, hideOnSmall: true },
  { key: 'actions', label: 'จัดการด่วน', sortable: false, hideOnSmall: true },
]

/**
 * StudentTable — full-featured student table with selection, sorting, and quick actions.
 */
export default function StudentTable({
  students = [],
  selectedIds = new Set(),
  onSelectionChange,
  onQuickPoints,
  onStudentClick,
  onDeleteStudent,
  sortConfig: externalSort,
}) {
  const [internalSort, setInternalSort] = useState({ key: 'points', direction: 'desc' })
  const [hoveredRow, setHoveredRow] = useState(null)

  const sortConfig = externalSort || internalSort

  // ── Sorting ────────────────────────────────────────────
  const sortedStudents = useMemo(() => {
    const arr = [...students]
    const { key, direction } = sortConfig
    const dir = direction === 'asc' ? 1 : -1

    arr.sort((a, b) => {
      let aVal, bVal
      switch (key) {
        case 'name':
          aVal = (a.name || '').toLowerCase()
          bVal = (b.name || '').toLowerCase()
          return aVal < bVal ? -dir : aVal > bVal ? dir : 0
        case 'classroom':
          aVal = (a.classroom || '').toLowerCase()
          bVal = (b.classroom || '').toLowerCase()
          return aVal < bVal ? -dir : aVal > bVal ? dir : 0
        case 'points':
          return ((a.points ?? 0) - (b.points ?? 0)) * dir
        case 'behavior':
          aVal = a.behaviorScore ?? -1
          bVal = b.behaviorScore ?? -1
          return (aVal - bVal) * dir
        default:
          return 0
      }
    })
    return arr
  }, [students, sortConfig])

  // Rank map (based on points descending)
  const rankMap = useMemo(() => {
    const byPoints = [...students].sort((a, b) => (b.points ?? 0) - (a.points ?? 0))
    const map = new Map()
    byPoints.forEach((s, i) => map.set(s.id, i + 1))
    return map
  }, [students])

  // ── Handlers ───────────────────────────────────────────
  function handleSort(key) {
    if (externalSort) return // controlled externally
    setInternalSort((prev) => ({
      key,
      direction: prev.key === key && prev.direction === 'desc' ? 'asc' : 'desc',
    }))
  }

  function handleSelectAll() {
    if (selectedIds.size === students.length) {
      onSelectionChange?.(new Set())
    } else {
      onSelectionChange?.(new Set(students.map((s) => s.id)))
    }
  }

  function toggleSelect(id) {
    const next = new Set(selectedIds)
    if (next.has(id)) next.delete(id)
    else next.add(id)
    onSelectionChange?.(next)
  }

  // ── Behavior helpers ───────────────────────────────────
  function behaviorColor(score) {
    if (score == null) return 'text-white/20'
    if (score >= 80) return 'text-emerald-400'
    if (score >= 50) return 'text-yellow-400'
    return 'text-red-400'
  }

  function behaviorBg(score) {
    if (score == null) return ''
    if (score >= 80) return 'bg-emerald-500/10'
    if (score >= 50) return 'bg-yellow-500/10'
    return 'bg-red-500/10'
  }

  // ── Sort indicator ─────────────────────────────────────
  function SortIcon({ columnKey }) {
    if (sortConfig.key !== columnKey) {
      return <ChevronDown size={12} className="text-white/10" />
    }
    return sortConfig.direction === 'asc' ? (
      <ChevronUp size={12} className="text-amber-400" />
    ) : (
      <ChevronDown size={12} className="text-amber-400" />
    )
  }

  const allSelected = students.length > 0 && selectedIds.size === students.length

  // ── Render ─────────────────────────────────────────────
  if (students.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-white/5 bg-slate-900/40 py-16">
        <p className="text-sm text-white/30">ไม่พบบัญชีรายชื่อนักเรียน</p>
      </div>
    )
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-white/5 bg-slate-900/40">
      <table className="w-full min-w-[640px] text-left text-sm">
        {/* ── Header ──────────────────────────────── */}
        <thead>
          <tr className="border-b border-white/5">
            {COLUMNS.map((col) => {
              const hideCls = col.hideOnSmall ? 'hidden md:table-cell' : ''

              if (col.key === 'select') {
                return (
                  <th key={col.key} className={`w-10 px-3 py-3 ${hideCls}`}>
                    <input
                      type="checkbox"
                      checked={allSelected}
                      onChange={handleSelectAll}
                      className="accent-amber-500"
                    />
                  </th>
                )
              }

              return (
                <th
                  key={col.key}
                  className={`px-3 py-3 text-[10px] uppercase tracking-widest text-white/30 ${hideCls} ${col.sortable ? 'cursor-pointer select-none hover:text-white/50' : ''
                    }`}
                  onClick={() => col.sortable && handleSort(col.key)}
                >
                  <span className="flex items-center gap-1">
                    {col.label}
                    {col.sortable && <SortIcon columnKey={col.key} />}
                  </span>
                </th>
              )
            })}
          </tr>
        </thead>

        {/* ── Body ────────────────────────────────── */}
        <tbody>
          {sortedStudents.map((student) => {
            const isSelected = selectedIds.has(student.id)
            const rank = rankMap.get(student.id) ?? '—'
            const isHovered = hoveredRow === student.id

            return (
              <tr
                key={student.id}
                onMouseEnter={() => setHoveredRow(student.id)}
                onMouseLeave={() => setHoveredRow(null)}
                onClick={() => onStudentClick?.(student)}
                className={`
                  cursor-pointer border-b border-white/[0.03] transition-colors
                  ${isSelected ? 'bg-amber-500/5' : 'hover:bg-white/[0.02]'}
                `}
              >
                {/* Checkbox */}
                <td className="w-10 px-3 py-2.5">
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={(e) => {
                      e.stopPropagation()
                      toggleSelect(student.id)
                    }}
                    onClick={(e) => e.stopPropagation()}
                    className="accent-amber-500"
                  />
                </td>

                {/* Rank */}
                <td className="w-10 px-3 py-2.5 font-mono text-xs text-white/30">{rank}</td>

                {/* Name / ID */}
                <td className="px-3 py-2.5">
                  <div className="font-bold text-white">{student.name}</div>
                  <div className="font-mono text-[10px] text-white/30">{student.studentId}</div>
                </td>

                {/* Classroom */}
                <td className="hidden px-3 py-2.5 md:table-cell">
                  {student.classroom ? (
                    <span className="inline-block rounded-md bg-white/5 px-2 py-0.5 text-xs text-white/50">
                      {student.classroom}
                    </span>
                  ) : (
                    <span className="text-xs text-white/20">—</span>
                  )}
                </td>

                {/* Points */}
                <td className="px-3 py-2.5">
                  <div className="flex items-center gap-1.5">
                    <span className="relative flex h-2 w-2">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-400 opacity-40" />
                      <span className="relative inline-flex h-2 w-2 rounded-full bg-amber-500" />
                    </span>
                    <span className="font-mono font-bold text-amber-400">{student.points ?? 0}</span>
                  </div>
                </td>

                {/* Behavior Score */}
                <td className="hidden px-3 py-2.5 md:table-cell">
                  {student.behaviorScore != null ? (
                    <span
                      className={`inline-block rounded-md px-2 py-0.5 font-mono text-xs font-semibold ${behaviorColor(
                        student.behaviorScore
                      )} ${behaviorBg(student.behaviorScore)}`}
                    >
                      {student.behaviorScore}
                    </span>
                  ) : (
                    <span className="text-xs text-white/20">—</span>
                  )}
                </td>

                {/* Quick Actions */}
                <td className="hidden px-3 py-2.5 md:table-cell">
                  <div
                    className={`flex items-center gap-1 transition-opacity ${isHovered ? 'opacity-100' : 'opacity-0'
                      }`}
                  >
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        onQuickPoints?.(student.id, 10)
                      }}
                      className="flex items-center gap-0.5 rounded-lg bg-emerald-500/10 px-2 py-1 text-[10px] font-semibold text-emerald-400 transition-colors hover:bg-emerald-500/20"
                      title="+10 แต้ม"
                    >
                      <Plus size={10} />10
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        onQuickPoints?.(student.id, 50)
                      }}
                      className="flex items-center gap-0.5 rounded-lg bg-emerald-500/10 px-2 py-1 text-[10px] font-semibold text-emerald-400 transition-colors hover:bg-emerald-500/20"
                      title="+50 แต้ม"
                    >
                      <Plus size={10} />50
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        onQuickPoints?.(student.id, -10)
                      }}
                      className="flex items-center gap-0.5 rounded-lg bg-red-500/10 px-2 py-1 text-[10px] font-semibold text-red-400 transition-colors hover:bg-red-500/20"
                      title="-10 แต้ม"
                    >
                      <Minus size={10} />10
                    </button>
                    {onDeleteStudent && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          onDeleteStudent(student)
                        }}
                        className="flex items-center gap-0.5 rounded-lg bg-red-500/20 px-2 py-1 text-[10px] font-semibold text-red-400 transition-colors hover:bg-red-500/30"
                        title="ลบนักเรียน"
                      >
                        <Trash2 size={10} />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
