import { Download, Users, TrendingUp, Award, BarChart3 } from 'lucide-react'

/**
 * ClassAnalyticsCard - Analytics dashboard card for a classroom
 * @param {Object} props
 * @param {string} props.classroom - Classroom name
 * @param {Object} props.analytics - { totalPointsAwarded, avgPerStudent, topPerformers, trends, studentCount }
 * @param {boolean} props.loading
 * @param {string} props.timeRange - 'today' | 'week' | 'month' | 'all'
 * @param {Function} props.onTimeRangeChange - (range) => void
 * @param {Function} props.onExport - (format) => void
 */
const ClassAnalyticsCard = ({
  classroom,
  analytics,
  loading,
  timeRange,
  onTimeRangeChange,
  onExport
}) => {
  const timeRanges = [
    { value: 'today', label: 'วันนี้' },
    { value: 'week', label: 'สัปดาห์นี้' },
    { value: 'month', label: 'เดือนนี้' },
    { value: 'all', label: 'ทั้งหมด' }
  ]

  // Loading skeleton
  if (loading) {
    return (
      <div className="bg-slate-800 rounded-2xl border border-white/10 p-6 animate-pulse">
        <div className="h-8 bg-white/5 rounded-lg w-1/3 mb-6"></div>
        <div className="grid grid-cols-2 gap-4 mb-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-24 bg-white/5 rounded-xl"></div>
          ))}
        </div>
        <div className="h-32 bg-white/5 rounded-xl"></div>
      </div>
    )
  }

  // Empty state
  if (!analytics || analytics.studentCount === 0) {
    return (
      <div className="bg-slate-800 rounded-2xl border border-white/10 p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-2xl font-bold text-white">{classroom}</h3>
        </div>
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <BarChart3 className="w-16 h-16 text-white/20 mb-4" />
          <p className="text-white/60">ไม่มีข้อมูลที่แสดงผล</p>
          <p className="text-white/30 text-sm mt-2">
            เริ่มบันทึกพฤติกรรมเพื่อดูข้อมูลวิเคราะห์
          </p>
        </div>
      </div>
    )
  }

  const {
    totalPointsAwarded = 0,
    avgPerStudent = 0,
    topPerformers = [],
    studentCount = 0
  } = analytics

  // Calculate positive/negative ratio if available
  const positiveRatio = analytics.positiveCount && analytics.totalCount
    ? Math.round((analytics.positiveCount / analytics.totalCount) * 100)
    : null

  return (
    <div className="bg-slate-800 rounded-2xl border border-white/10 p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-2xl font-bold text-white">{classroom}</h3>

        {/* Time Range Selector */}
        <div className="flex gap-2">
          {timeRanges.map((range) => (
            <button
              key={range.value}
              onClick={() => onTimeRangeChange(range.value)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${timeRange === range.value
                ? 'bg-amber-500 text-slate-900'
                : 'bg-slate-900/40 text-white/60 hover:bg-white/5'
                }`}
            >
              {range.label}
            </button>
          ))}
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        {/* Total Points Awarded */}
        <div className="bg-slate-900/40 rounded-xl p-4 border border-white/5">
          <div className="flex items-center gap-2 mb-2">
            <Award className="w-4 h-4 text-amber-500" />
            <span className="text-[10px] uppercase tracking-widest text-white/60">
              แต้มทั้งหมด
            </span>
          </div>
          <div className="text-3xl font-bold text-amber-500 font-mono">
            {totalPointsAwarded.toLocaleString()}
          </div>
        </div>

        {/* Average per Student */}
        <div className="bg-slate-900/40 rounded-xl p-4 border border-white/5">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp className="w-4 h-4 text-emerald-500" />
            <span className="text-[10px] uppercase tracking-widest text-white/60">
              แต้มเฉลี่ยต่อคน
            </span>
          </div>
          <div className="text-3xl font-bold text-white font-mono">
            {avgPerStudent.toFixed(1)}
          </div>
        </div>

        {/* Student Count */}
        <div className="bg-slate-900/40 rounded-xl p-4 border border-white/5">
          <div className="flex items-center gap-2 mb-2">
            <Users className="w-4 h-4 text-blue-500" />
            <span className="text-[10px] uppercase tracking-widest text-white/60">
              จำนวนนักเรียน
            </span>
          </div>
          <div className="text-3xl font-bold text-white font-mono">
            {studentCount}
          </div>
        </div>

        {/* Behavior Distribution */}
        <div className="bg-slate-900/40 rounded-xl p-4 border border-white/5">
          <div className="flex items-center gap-2 mb-2">
            <BarChart3 className="w-4 h-4 text-purple-500" />
            <span className="text-[10px] uppercase tracking-widest text-white/60">
              อัตราเชิงบวก
            </span>
          </div>
          <div className="text-3xl font-bold text-white font-mono">
            {positiveRatio !== null ? `${positiveRatio}%` : '—'}
          </div>
        </div>
      </div>

      {/* Top Performers */}
      {topPerformers.length > 0 && (
        <div className="mb-6">
          <h4 className="text-[10px] uppercase tracking-widest text-white/60 mb-3">
            นักเรียนผลงานดีเด่น
          </h4>
          <div className="space-y-2">
            {topPerformers.slice(0, 3).map((performer, index) => (
              <div
                key={performer.id || index}
                className="flex items-center gap-3 bg-slate-900/40 rounded-xl p-3 border border-white/5"
              >
                {/* Rank */}
                <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${index === 0 ? 'bg-amber-500 text-slate-900' :
                  index === 1 ? 'bg-slate-400 text-slate-900' :
                    'bg-amber-700 text-white'
                  }`}>
                  {index + 1}
                </div>

                {/* Name */}
                <div className="flex-1 min-w-0">
                  <div className="font-bold text-white truncate">
                    {performer.name}
                  </div>
                  <div className="text-xs text-white/60 font-mono">
                    {performer.studentId}
                  </div>
                </div>

                {/* Points */}
                <div className="flex-shrink-0 text-amber-500 font-mono font-bold">
                  {performer.points?.toLocaleString() || 0}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Export Buttons */}
      <div className="flex gap-2 pt-4 border-t border-white/5">
        <button
          onClick={() => onExport('csv')}
          className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-900/40 hover:bg-white/5 border border-white/10 rounded-xl text-white text-sm font-bold transition-all"
        >
          <Download className="w-4 h-4" />
          ส่งออก CSV
        </button>
        <button
          onClick={() => onExport('json')}
          className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-900/40 hover:bg-white/5 border border-white/10 rounded-xl text-white text-sm font-bold transition-all"
        >
          <Download className="w-4 h-4" />
          ส่งออก JSON
        </button>
      </div>
    </div>
  )
}

export default ClassAnalyticsCard
