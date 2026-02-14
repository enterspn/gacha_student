import { useState, useEffect, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronLeft, ChevronRight, Check, Lock, Gift, Flame, Star } from 'lucide-react'
import { getDailyLoginInfo } from '../../firebase/services'
import { useAuth } from '../../contexts/AuthContext'

const DAYS_OF_WEEK = ['อา.', 'จ.', 'อ.', 'พ.', 'พฤ.', 'ศ.', 'ส.']

const DAILY_REWARDS = [
  { day: 1, type: 'points', value: 100, icon: '★' },
  { day: 2, type: 'stardust', value: 25, icon: '✨' },
  { day: 3, type: 'points', value: 150, icon: '★' },
  { day: 4, type: 'stardust', value: 50, icon: '✨' },
  { day: 5, type: 'points', value: 200, icon: '★' },
  { day: 6, type: 'mystery', value: 100, icon: '🎁' },
  { day: 7, type: 'ticket', value: 1, item: 'ตั๋วสุ่ม 4★', icon: '🎫' },
]

function DayCell({
  day,
  status,
  reward,
  streakDay,
  onHover
}) {
  const isToday = day === new Date().getDate()

  const statusStyles = {
    claimed: {
      bg: 'bg-neon-green/20 border-neon-green',
      icon: <Check className="w-5 h-5 text-neon-green" />,
    },
    available: {
      bg: 'bg-neon-yellow/20 border-neon-yellow animate-pulse',
      icon: <Gift className="w-5 h-5 text-neon-yellow" />,
    },
    missed: {
      bg: 'bg-red-500/10 border-red-500/30 opacity-50',
      icon: <span className="text-red-500 text-lg font-bold">×</span>,
    },
    future: {
      bg: 'bg-white/5 border-white/10',
      icon: <Lock className="w-4 h-4 text-white/30" />,
    },
    locked: {
      bg: 'bg-black/40 border-white/5',
      icon: <Lock className="w-4 h-4 text-white/20" />,
    },
  }

  const currentStyle = statusStyles[status] || statusStyles.future

  return (
    <motion.div
      whileHover={status !== 'locked' ? { scale: 1.05 } : {}}
      className={`
        relative aspect-square rounded-lg border-2 flex flex-col items-center justify-center cursor-pointer
        ${currentStyle.bg} ${status === 'locked' ? '' : 'transition-all'}
      `}
      onMouseEnter={() => onHover?.(reward)}
    >
      {/* Day number */}
      <span className={`
        text-sm font-mono
        ${status === 'locked' ? 'text-white/20' : 'text-white/80'}
        ${isToday ? 'font-bold text-neon-yellow' : ''}
      `}>
        {day}
      </span>

      {/* Status icon */}
      <div className="mt-1">
        {currentStyle.icon}
      </div>

      {/* Reward preview on hover */}
      {reward && status !== 'locked' && (
        <div className="absolute -top-8 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity">
          <span className="text-lg">{reward.icon}</span>
        </div>
      )}

      {/* Today indicator */}
      {isToday && (
        <div className="absolute inset-0 rounded-lg border-2 border-neon-yellow pointer-events-none" />
      )}
    </motion.div>
  )
}

function RewardPreview({ reward, visible }) {
  if (!visible || !reward) return null

  const formatReward = () => {
    if (reward.type === 'points') {
      return `+${reward.value} แต้ม`
    } else if (reward.type === 'stardust') {
      return `+${reward.value} เศษดาว`
    } else if (reward.type === 'ticket') {
      return `+ตั๋วสุ่ม 4★`
    } else if (reward.type === 'mystery') {
      return `+รางวัลปริศนา`
    }
    return ''
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 10 }}
      className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-2 bg-cyber-dark border border-neon-yellow/30 rounded-lg whitespace-nowrap z-20"
    >
      <div className="flex items-center gap-2">
        <span className="text-xl">{reward.icon}</span>
        <span className="text-neon-yellow font-mono text-sm font-bold">{formatReward()}</span>
      </div>
      {/* Arrow */}
      <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-cyber-dark" />
    </motion.div>
  )
}

export default function DailyLoginCalendar({ studentDocId }) {
  const { user } = useAuth()
  const [loginInfo, setLoginInfo] = useState(null)
  const [loading, setLoading] = useState(true)
  const [currentDate, setCurrentDate] = useState(new Date())
  const [hoveredReward, setHoveredReward] = useState(null)

  // Fetch login info
  useEffect(() => {
    if (!studentDocId) return

    const fetchLoginInfo = async () => {
      try {
        setLoading(true)
        const info = await getDailyLoginInfo(studentDocId)
        setLoginInfo(info)
      } catch (err) {
        console.error('Error fetching login info:', err)
      } finally {
        setLoading(false)
      }
    }

    fetchLoginInfo()
  }, [studentDocId])

  // Get calendar days for current month
  const calendarDays = useMemo(() => {
    const year = currentDate.getFullYear()
    const month = currentDate.getMonth()
    const firstDay = new Date(year, month, 1)
    const lastDay = new Date(year, month + 1, 0)
    const startDayOfWeek = firstDay.getDay()

    const days = []

    // Previous month days (empty cells)
    for (let i = 0; i < startDayOfWeek; i++) {
      days.push({ day: null, type: 'empty' })
    }

    // Current month days
    for (let i = 1; i <= lastDay.getDate(); i++) {
      days.push({ day: i, type: 'current' })
    }

    return days
  }, [currentDate])

  // Navigate months
  const prevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1))
  }

  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1))
  }

  const formatMonthYear = () => {
    return currentDate.toLocaleDateString('th-TH', { month: 'long', year: 'numeric' })
  }

  // Get day status for calendar
  const getDayStatus = (day) => {
    if (!day || !loginInfo) return 'locked'

    const today = new Date().getDate()
    const currentMonth = new Date().getMonth()
    const currentYear = new Date().getFullYear()
    const calendarMonth = currentDate.getMonth()
    const calendarYear = currentDate.getFullYear()

    // Future month
    if (calendarYear > currentYear || (calendarYear === currentYear && calendarMonth > currentMonth)) {
      return 'locked'
    }

    // Past days in current month
    if (calendarYear === currentYear && calendarMonth === currentMonth && day < today) {
      const dayIndex = day - 1
      if (loginInfo.rewardsClaimed?.includes(dayIndex)) {
        return 'claimed'
      }
      return 'missed'
    }

    // Today
    if (day === today && calendarYear === currentYear && calendarMonth === currentMonth) {
      return 'available'
    }

    // Future days
    return 'future'
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="w-8 h-8 border-2 border-neon-blue border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Streak header */}
      <div className="bg-gradient-to-r from-orange-900/40 to-red-900/20 border border-orange-500/30 rounded-lg p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Flame className="w-8 h-8 text-orange-500 fill-orange-500" />
              <div>
                <p className="text-2xl font-bold text-white">{loginInfo?.current || 0}</p>
                <p className="text-orange-400 text-xs uppercase tracking-wider">วันต่อเนื่อง</p>
              </div>
            </div>
            {loginInfo?.longest > 0 && (
              <div className="px-3 py-1 bg-white/5 rounded-full">
                <span className="text-white/40 text-xs">ดีที่สุด: </span>
                <span className="text-neon-yellow text-sm font-mono">{loginInfo.longest} วัน</span>
              </div>
            )}
          </div>
          <div className="text-right">
            <p className="text-white/40 text-xs uppercase tracking-wider">รางวัลถัดไป</p>
            <p className="text-neon-yellow font-mono">
              วันที่ {((loginInfo?.current || 0) % 7) + 1} • {DAILY_REWARDS[((loginInfo?.current || 0) % 7)].icon}
            </p>
          </div>
        </div>
      </div>

      {/* Calendar */}
      <div className="bg-cyber-dark/40 border border-white/10 rounded-lg p-4">
        {/* Month navigation */}
        <div className="flex items-center justify-between mb-4">
          <button
            onClick={prevMonth}
            className="p-2 hover:bg-white/5 rounded-lg transition-colors"
          >
            <ChevronLeft className="w-5 h-5 text-white/60" />
          </button>
          <h3 className="font-bold text-white uppercase tracking-wider">
            {formatMonthYear()}
          </h3>
          <button
            onClick={nextMonth}
            className="p-2 hover:bg-white/5 rounded-lg transition-colors"
          >
            <ChevronRight className="w-5 h-5 text-white/60" />
          </button>
        </div>

        {/* Day headers */}
        <div className="grid grid-cols-7 gap-2 mb-2">
          {DAYS_OF_WEEK.map((day) => (
            <div
              key={day}
              className="text-center text-xs font-mono text-white/40 uppercase tracking-wider py-2"
            >
              {day}
            </div>
          ))}
        </div>

        {/* Calendar grid */}
        <div className="grid grid-cols-7 gap-2 relative">
          {calendarDays.map((dayData, index) => {
            if (dayData.type === 'empty') {
              return <div key={`empty-${index}`} className="aspect-square" />
            }

            const status = getDayStatus(dayData.day)
            const reward = DAILY_REWARDS[dayData.day - 1]

            return (
              <div
                key={dayData.day}
                className="group"
                onMouseEnter={() => setHoveredReward(reward)}
                onMouseLeave={() => setHoveredReward(null)}
              >
                <DayCell
                  day={dayData.day}
                  status={status}
                  reward={reward}
                  onHover={(r) => setHoveredReward(r)}
                />
                <AnimatePresence>
                  {hoveredReward?.day === dayData.day && (
                    <RewardPreview reward={hoveredReward} visible={true} />
                  )}
                </AnimatePresence>
              </div>
            )
          })}
        </div>
      </div>

      {/* Upcoming rewards legend */}
      <div className="bg-cyber-dark/20 border border-white/5 rounded-lg p-4">
        <h4 className="text-white/60 text-xs uppercase tracking-wider mb-3">รางวัลรอบ 7 วัน</h4>
        <div className="grid grid-cols-7 gap-2">
          {DAILY_REWARDS.map((reward) => (
            <div
              key={reward.day}
              className={`
                text-center p-2 rounded border
                ${loginInfo?.rewardsClaimed?.includes(reward.day - 1)
                  ? 'bg-neon-green/10 border-neon-green/30'
                  : 'bg-white/5 border-white/10'
                }
              `}
            >
              <div className="flex items-center justify-center gap-1 mb-1">
                <span className="text-lg">{reward.icon}</span>
              </div>
              <p className="text-[10px] text-white/60 font-mono">
                {reward.type === 'points' ? `${reward.value} แต้ม` :
                  reward.type === 'stardust' ? `${reward.value} ✨` :
                    reward.type === 'ticket' ? 'ตั๋ว 4★' :
                      `${reward.value}?`}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
