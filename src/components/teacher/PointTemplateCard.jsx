import { Edit, Trash2, Zap } from 'lucide-react'
import { motion } from 'framer-motion'

/**
 * PointTemplateCard — displays a single point template with quick-use, edit, and delete actions.
 *
 * @param {{ template: object, onUse: function, onEdit: function, onDelete: function, isSelected: boolean }} props
 */
export default function PointTemplateCard({ template, onUse, onEdit, onDelete, isSelected = false }) {
  const isPositive = template.pointValue >= 0

  return (
    <motion.div
      layout
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      className={`
        relative flex flex-col gap-3 rounded-xl border p-4 transition-colors
        bg-slate-800/80 backdrop-blur
        ${isSelected
          ? 'border-amber-500/60 ring-1 ring-amber-500/30 shadow-lg shadow-amber-500/10'
          : 'border-white/5 hover:border-white/10'}
      `}
    >
      {/* Top row — icon, info, action buttons */}
      <div className="flex items-start gap-3">
        {/* Large emoji icon */}
        <div
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg text-2xl"
          style={{ backgroundColor: template.color ? `${template.color}20` : 'rgba(251,191,36,0.1)' }}
        >
          {template.icon || '⭐'}
        </div>

        {/* Center — name + point value */}
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-sm font-bold text-white">{template.name}</h3>
          {template.nameEn && (
            <p className="truncate text-[10px] uppercase tracking-widest text-white/30">
              {template.nameEn}
            </p>
          )}
          <span
            className={`mt-1 inline-block rounded-md px-2 py-0.5 text-xs font-mono font-semibold ${isPositive
                ? 'bg-emerald-500/10 text-emerald-400'
                : 'bg-red-500/10 text-red-400'
              }`}
          >
            {isPositive ? '+' : ''}{template.pointValue} แต้ม
          </span>
        </div>

        {/* Right — edit / delete */}
        <div className="flex shrink-0 gap-1">
          <button
            onClick={(e) => { e.stopPropagation(); onEdit?.(template) }}
            className="rounded-lg p-1.5 text-white/30 transition-colors hover:bg-white/5 hover:text-white/60"
            title="แก้ไข"
          >
            <Edit size={14} />
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); onDelete?.(template.id) }}
            className="rounded-lg p-1.5 text-white/30 transition-colors hover:bg-red-500/10 hover:text-red-400"
            title="ลบ"
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>

      {/* Description (if any) */}
      {template.description && (
        <p className="line-clamp-2 text-xs text-white/40">{template.description}</p>
      )}

      {/* Category + usage badge row */}
      <div className="flex items-center gap-2">
        {template.category && (
          <span className="rounded-md bg-white/5 px-2 py-0.5 text-[10px] uppercase tracking-widest text-white/40">
            {template.category === 'positive' ? 'เชิงบวก' : template.category === 'negative' ? 'ควรปรับปรุง' : template.category}
          </span>
        )}
        {typeof template.usageCount === 'number' && (
          <span className="ml-auto text-[10px] text-white/25 font-mono">
            ใช้แล้ว {template.usageCount} ครั้ง
          </span>
        )}
      </div>

      {/* Use button */}
      <button
        onClick={(e) => { e.stopPropagation(); onUse?.(template) }}
        className={`
          flex w-full items-center justify-center gap-2 rounded-xl py-2 text-sm font-semibold
          transition-all active:scale-95
          ${isPositive
            ? 'bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20'
            : 'bg-red-500/10 text-red-400 hover:bg-red-500/20'}
        `}
      >
        <Zap size={14} />
        ใช้แม่แบบนี้
      </button>
    </motion.div>
  )
}
