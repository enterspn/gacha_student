import { useState } from 'react'
import { BarChart3 } from 'lucide-react'

/**
 * PointsTrendChart - Simple SVG bar chart showing points awarded over time
 * @param {Object} props
 * @param {Array} props.data - [{ date, total }] array of date/total pairs
 * @param {number} props.height - Chart height in pixels (default 200)
 * @param {string} props.timeRange - Time range label to display
 */
const PointsTrendChart = ({ data = [], height = 200, timeRange = '' }) => {
  const [hoveredBar, setHoveredBar] = useState(null)

  // Empty state
  if (!data || data.length === 0) {
    return (
      <div className="bg-slate-800 rounded-2xl border border-white/10 p-6">
        <div className="flex items-center gap-2 mb-4">
          <BarChart3 className="w-5 h-5 text-amber-500" />
          <h3 className="text-lg font-bold text-white">
            แนวโน้มการมอบแต้ม {timeRange && `(${timeRange === 'today' ? 'วันนี้' : timeRange === 'week' ? 'สัปดาห์นี้' : timeRange === 'month' ? 'เดือนนี้' : timeRange === 'all' ? 'ทั้งหมด' : timeRange})`}
          </h3>
        </div>
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <BarChart3 className="w-16 h-16 text-white/20 mb-4" />
          <p className="text-white/60">ไม่มีข้อมูล</p>
        </div>
      </div>
    )
  }

  // Chart dimensions
  const width = 800
  const padding = { top: 20, right: 20, bottom: 40, left: 60 }
  const chartWidth = width - padding.left - padding.right
  const chartHeight = height - padding.top - padding.bottom

  // Calculate scales
  const maxValue = Math.max(...data.map(d => d.total), 1)
  const yScale = (value) => chartHeight - (value / maxValue) * chartHeight
  const barWidth = chartWidth / data.length - 10
  const barSpacing = chartWidth / data.length

  // Format date
  const formatDate = (dateStr) => {
    const date = new Date(dateStr)
    return date.toLocaleDateString('th-TH', { month: 'short', day: 'numeric' })
  }

  // Y-axis ticks
  const yTicks = 5
  const yTickValues = Array.from({ length: yTicks }, (_, i) =>
    Math.round((maxValue / (yTicks - 1)) * i)
  )

  return (
    <div className="bg-slate-800 rounded-2xl border border-white/10 p-6">
      {/* Header */}
      <div className="flex items-center gap-2 mb-4">
        <BarChart3 className="w-5 h-5 text-amber-500" />
        <h3 className="text-lg font-bold text-white">
          แนวโน้มการมอบแต้ม {timeRange && `(${timeRange === 'today' ? 'วันนี้' : timeRange === 'week' ? 'สัปดาห์นี้' : timeRange === 'month' ? 'เดือนนี้' : timeRange === 'all' ? 'ทั้งหมด' : timeRange})`}
        </h3>
      </div>

      {/* Chart */}
      <div className="relative">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full"
          style={{ maxHeight: `${height}px` }}
        >
          {/* Y-axis grid lines */}
          {yTickValues.map((value, i) => (
            <g key={i}>
              <line
                x1={padding.left}
                y1={padding.top + yScale(value)}
                x2={width - padding.right}
                y2={padding.top + yScale(value)}
                stroke="rgba(255, 255, 255, 0.05)"
                strokeWidth="1"
              />
              <text
                x={padding.left - 10}
                y={padding.top + yScale(value)}
                textAnchor="end"
                dominantBaseline="middle"
                fill="rgba(255, 255, 255, 0.4)"
                fontSize="12"
                fontFamily="monospace"
              >
                {value}
              </text>
            </g>
          ))}

          {/* Bars */}
          {data.map((item, index) => {
            const x = padding.left + index * barSpacing + 5
            const barHeight = chartHeight - yScale(item.total)
            const y = padding.top + yScale(item.total)
            const isHovered = hoveredBar === index

            return (
              <g key={index}>
                {/* Bar with gradient */}
                <defs>
                  <linearGradient id={`gradient-${index}`} x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.8" />
                    <stop offset="100%" stopColor="#10b981" stopOpacity="0.6" />
                  </linearGradient>
                </defs>
                <rect
                  x={x}
                  y={y}
                  width={barWidth}
                  height={barHeight}
                  fill={`url(#gradient-${index})`}
                  rx="4"
                  className="transition-opacity cursor-pointer"
                  opacity={isHovered ? 1 : 0.8}
                  onMouseEnter={() => setHoveredBar(index)}
                  onMouseLeave={() => setHoveredBar(null)}
                />

                {/* X-axis label */}
                <text
                  x={x + barWidth / 2}
                  y={height - padding.bottom + 20}
                  textAnchor="middle"
                  fill="rgba(255, 255, 255, 0.6)"
                  fontSize="11"
                >
                  {formatDate(item.date)}
                </text>

                {/* Hover tooltip */}
                {isHovered && (
                  <>
                    <rect
                      x={x + barWidth / 2 - 30}
                      y={y - 35}
                      width="60"
                      height="28"
                      fill="rgba(0, 0, 0, 0.9)"
                      rx="6"
                      stroke="rgba(245, 158, 11, 0.5)"
                      strokeWidth="1"
                    />
                    <text
                      x={x + barWidth / 2}
                      y={y - 20}
                      textAnchor="middle"
                      fill="#f59e0b"
                      fontSize="14"
                      fontWeight="bold"
                      fontFamily="monospace"
                    >
                      {item.total}
                    </text>
                  </>
                )}
              </g>
            )
          })}

          {/* X-axis line */}
          <line
            x1={padding.left}
            y1={height - padding.bottom}
            x2={width - padding.right}
            y2={height - padding.bottom}
            stroke="rgba(255, 255, 255, 0.1)"
            strokeWidth="2"
          />

          {/* Y-axis line */}
          <line
            x1={padding.left}
            y1={padding.top}
            x2={padding.left}
            y2={height - padding.bottom}
            stroke="rgba(255, 255, 255, 0.1)"
            strokeWidth="2"
          />
        </svg>

        {/* Legend */}
        <div className="mt-4 flex items-center justify-center gap-4 text-xs text-white/60">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-sm bg-gradient-to-b from-amber-500 to-emerald-500"></div>
            <span>แต้มที่มอบให้</span>
          </div>
        </div>
      </div>
    </div>
  )
}

export default PointsTrendChart
