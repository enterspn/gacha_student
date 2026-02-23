import { useState, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Trophy, BookOpen, ArrowLeftRight, ShoppingBag, Gamepad2, Menu, X, Home, User, BarChart3, Gift } from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'
import LoginStreakBadge, { QuestNotificationBadge } from '../login/LoginStreakBadge'
import { getStudentQuests, getDailyGameStatus, getTeachers, getStudentTradeNotifications } from '../../firebase/services'

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [claimableQuests, setClaimableQuests] = useState(0)
  const [availableGames, setAvailableGames] = useState(0)
  const [pendingTradeCount, setPendingTradeCount] = useState(0)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [teacherIds, setTeacherIds] = useState([])

  // Fetch claimable quests count and available games
  useEffect(() => {
    if (!user?.id) return

    const fetchData = async () => {
      try {
        // Fetch quests
        const progress = await getStudentQuests(user.id)
        const claimable = Object.values(progress).filter((p) => {
          const isCompleted = p.isCompleted || (p.currentValue >= 100)
          return isCompleted && !p.claimedAt
        }).length
        setClaimableQuests(claimable)

        // Fetch game status
        const gameStatus = await getDailyGameStatus(user.id)
        const available = Object.values(gameStatus).filter(g => !g.played).length
        setAvailableGames(available)

        // Fetch unread trade notifications
        const tradeNotifs = await getStudentTradeNotifications(user.id)
        setPendingTradeCount(tradeNotifs.length)
      } catch (err) {
        console.error('Error fetching data:', err)
      }
    }

    fetchData()
    const interval = setInterval(fetchData, 30000) // Refresh every 30 seconds
    return () => clearInterval(interval)
  }, [user?.id])

  // Load teacher/admin list to show "สำหรับครู" link
  useEffect(() => {
    if (!user) return
    getTeachers().then((list) => setTeacherIds(list.map((t) => t.id || t.teacherId))).catch(() => {})
  }, [user?.id])

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const closeDrawer = () => setDrawerOpen(false)
  const go = (path) => { navigate(path); closeDrawer() }

  const navLinks = user ? [
    { to: '/quests', icon: Trophy, label: 'ภารกิจ', badge: claimableQuests },
    { to: '/games', icon: Gamepad2, label: 'เกม', badge: availableGames },
    { to: '/leaderboard', icon: Trophy, label: 'อันดับ' },
    { to: '/album', icon: BookOpen, label: 'อัลบั้ม' },
    { to: '/use-card', icon: Gift, label: 'ใช้การ์ด' },
    { to: '/trading', icon: ArrowLeftRight, label: 'แลกเปลี่ยน', badge: pendingTradeCount },
    { to: '/shop', icon: ShoppingBag, label: 'ร้านค้า' },
    { to: '/stats', icon: BarChart3, label: 'สถิติ' },
    { to: '/profile', icon: User, label: 'โปรไฟล์' },
    { to: '/inventory', icon: BookOpen, label: 'คลังละคร' },
    ...((user.studentId === 'T001' || teacherIds.includes(user.studentId)) ? [{ to: '/teacher/dashboard', icon: null, label: 'สำหรับครู' }] : []),
  ] : []

  return (
    <>
      <nav className="fixed top-0 left-0 right-0 z-50 bg-cyber-black/90 backdrop-blur-md border-b border-white/10 safe-area-top">
        <div className="max-w-7xl mx-auto px-3 sm:px-4 h-14 md:h-16 flex items-center justify-between gap-2">
          <Link to="/" className="text-white font-display font-bold text-lg md:text-2xl tracking-widest text-shadow-neon-blue shrink-0 min-w-0">
            <span className="hidden md:inline group-hover:text-neon-blue transition-colors">CLASSROOM LEGENDS</span>
            <span className="md:hidden truncate">LEGENDS</span>
          </Link>

          {/* Mobile: points + hamburger */}
          <div className="flex items-center gap-2 md:hidden shrink-0">
            {user && (
              <>
                <div className="flex items-center gap-1.5 px-2 py-1 rounded bg-cyber-dark border border-neon-yellow/30 text-neon-yellow text-sm">
                  <span>★</span>
                  <span className="font-bold tabular-nums">{user.points ?? 0}</span>
                </div>
                {user.stardust > 0 && (
                  <div className="flex items-center gap-1 px-2 py-1 rounded bg-cyber-dark border border-neon-purple/30 text-neon-purple text-sm">
                    <span>✨</span>
                    <span className="font-bold">{user.stardust}</span>
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => setDrawerOpen(true)}
                  className="p-2 rounded-lg border border-white/20 hover:border-neon-pink/50 text-white"
                  aria-label="เมนู"
                >
                  <Menu className="w-5 h-5" />
                </button>
              </>
            )}
          </div>

          {/* Desktop: full nav */}
          <div className="hidden md:flex items-center gap-3 font-mono flex-wrap justify-end">
            {user && (
              <>
                <div className="flex items-center gap-2 px-3 py-1 rounded bg-cyber-dark border border-neon-yellow/30 text-neon-yellow">
                  <span className="text-lg">★</span>
                  <span className="font-bold">{user.points ?? 0} แต้ม</span>
                </div>
                {user.stardust > 0 && (
                  <div className="flex items-center gap-2 px-3 py-1 rounded bg-cyber-dark border border-neon-purple/30 text-neon-purple">
                    <span className="text-lg">✨</span>
                    <span className="font-bold">{user.stardust}</span>
                  </div>
                )}
                <Link to="/quests" className="flex items-center gap-2 px-3 py-1 rounded bg-cyber-dark border border-white/10 hover:border-neon-blue/50 transition-colors group">
                  <div className="relative">
                    <Trophy className="w-4 h-4 text-white/60 group-hover:text-neon-blue" />
                    <QuestNotificationBadge count={claimableQuests} />
                  </div>
                  <span className="text-white/60 group-hover:text-neon-blue text-sm uppercase tracking-wider">ภารกิจ</span>
                </Link>
                <Link to="/games" className="flex items-center gap-2 px-3 py-1 rounded bg-cyber-dark border border-white/10 hover:border-neon-pink/50 transition-colors group relative">
                  <div className="relative">
                    <Gamepad2 className="w-4 h-4 text-white/60 group-hover:text-neon-pink" />
                    {availableGames > 0 && (
                      <span className="absolute -top-1 -right-1 w-4 h-4 bg-neon-pink rounded-full text-[10px] font-bold flex items-center justify-center text-white animate-pulse">{availableGames}</span>
                    )}
                  </div>
                  <span className="text-white/60 group-hover:text-neon-pink text-sm uppercase tracking-wider">เกม</span>
                </Link>
                <LoginStreakBadge studentDocId={user.id} compact={false} onClick={() => navigate('/quests?tab=login')} />
                <Link to="/leaderboard" className="flex items-center gap-2 px-3 py-1 rounded bg-cyber-dark border border-white/10 hover:border-neon-yellow/50 transition-colors group">
                  <Trophy className="w-4 h-4 text-white/60 group-hover:text-neon-yellow" />
                  <span className="text-white/60 group-hover:text-neon-yellow text-sm uppercase tracking-wider">อันดับ</span>
                </Link>
                <Link to="/album" className="flex items-center gap-2 px-3 py-1 rounded bg-cyber-dark border border-white/10 hover:border-neon-purple/50 transition-colors group">
                  <BookOpen className="w-4 h-4 text-white/60 group-hover:text-neon-purple" />
                  <span className="text-white/60 group-hover:text-neon-purple text-sm uppercase tracking-wider">อัลบั้ม</span>
                </Link>
                <Link to="/trading" className="flex items-center gap-2 px-3 py-1 rounded bg-cyber-dark border border-white/10 hover:border-neon-pink/50 transition-colors group">
                  <div className="relative">
                    <ArrowLeftRight className="w-4 h-4 text-white/60 group-hover:text-neon-pink" />
                    {pendingTradeCount > 0 && (
                      <span className="absolute -top-1 -right-1 w-4 h-4 bg-neon-pink rounded-full text-[10px] font-bold flex items-center justify-center text-white animate-pulse">{pendingTradeCount}</span>
                    )}
                  </div>
                  <span className="text-white/60 group-hover:text-neon-pink text-sm uppercase tracking-wider">แลกเปลี่ยน</span>
                </Link>
                <Link to="/shop" className="flex items-center gap-2 px-3 py-1 rounded bg-cyber-dark border border-white/10 hover:border-neon-yellow/50 transition-colors group">
                  <ShoppingBag className="w-4 h-4 text-white/60 group-hover:text-neon-yellow" />
                  <span className="text-white/60 group-hover:text-neon-yellow text-sm uppercase tracking-wider">ร้านค้า</span>
                </Link>
                <Link to="/profile" className="flex items-center gap-2 px-3 py-1 rounded bg-cyber-dark border border-white/10 hover:border-neon-blue/50 transition-colors group">
                  <div className="w-6 h-6 rounded-full bg-gradient-to-br from-neon-blue to-neon-purple flex items-center justify-center text-xs text-white font-bold">{user?.name?.charAt(0) || '?'}</div>
                  <span className="text-white/60 group-hover:text-neon-blue text-sm uppercase tracking-wider">โปรไฟล์</span>
                </Link>
                <Link to="/inventory" className="text-white/70 hover:text-neon-pink text-sm uppercase tracking-wider">คลังละคร</Link>
                {(user.studentId === 'T001' || teacherIds.includes(user.studentId)) && (
                  <Link to="/teacher/dashboard" className="text-amber-400 hover:text-amber-300 font-bold text-sm uppercase tracking-wider">สำหรับครู</Link>
                )}
                <button onClick={handleLogout} className="text-white/50 hover:text-red-500 text-sm uppercase tracking-wider">ออกจากระบบ</button>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Mobile drawer */}
      <AnimatePresence>
        {drawerOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 z-[60] md:hidden"
              onClick={closeDrawer}
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'tween', duration: 0.2 }}
              className="fixed top-0 right-0 bottom-0 w-[min(320px,85vw)] bg-cyber-dark border-l border-white/10 z-[70] md:hidden flex flex-col shadow-2xl"
              style={{ paddingTop: 'env(safe-area-inset-top)' }}
            >
              <div className="flex items-center justify-between p-4 border-b border-white/10">
                <span className="font-display font-bold text-neon-blue">เมนู</span>
                <button type="button" onClick={closeDrawer} className="p-2 rounded-lg hover:bg-white/10 text-white" aria-label="ปิด">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <nav className="flex-1 overflow-y-auto p-4 space-y-1">
                {navLinks.map(({ to, icon: Icon, label, badge }) => (
                  <button
                    key={to}
                    type="button"
                    onClick={() => go(to)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left font-mono text-sm transition-colors ${location.pathname === to ? 'bg-neon-blue/20 text-neon-blue border border-neon-blue/40' : 'text-white/80 hover:bg-white/10 border border-transparent'}`}
                  >
                    {Icon ? <Icon className="w-5 h-5 shrink-0" /> : <span className="w-5 h-5 shrink-0" />}
                    <span className="flex-1">{label}</span>
                    {badge > 0 && <span className="w-5 h-5 rounded-full bg-neon-pink text-[10px] font-bold flex items-center justify-center text-white">{badge}</span>}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => { handleLogout(); closeDrawer() }}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left font-mono text-sm text-red-400 hover:bg-red-500/10 mt-4"
                >
                  ออกจากระบบ
                </button>
              </nav>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Mobile bottom nav */}
      {user && (
        <div
          className="fixed bottom-0 left-0 right-0 z-50 md:hidden bg-cyber-black/95 backdrop-blur border-t border-white/10 safe-area-bottom"
          style={{ paddingBottom: 'max(env(safe-area-inset-bottom), 8px)' }}
        >
          <div className="flex items-center justify-around h-14">
            <Link to="/" className="flex flex-col items-center justify-center gap-0.5 py-2 px-3 min-w-[64px] text-white/70 hover:text-neon-blue transition-colors" onClick={closeDrawer}>
              <Home className="w-5 h-5" />
              <span className="text-[10px] uppercase tracking-wider">หน้าหลัก</span>
            </Link>
            <Link to="/quests" className="flex flex-col items-center justify-center gap-0.5 py-2 px-3 min-w-[64px] text-white/70 hover:text-neon-blue transition-colors relative" onClick={closeDrawer}>
              <Trophy className="w-5 h-5" />
              {claimableQuests > 0 && <span className="absolute top-1 right-1/4 w-4 h-4 bg-neon-pink rounded-full text-[9px] font-bold flex items-center justify-center text-white">{claimableQuests}</span>}
              <span className="text-[10px] uppercase tracking-wider">ภารกิจ</span>
            </Link>
            <Link to="/games" className="flex flex-col items-center justify-center gap-0.5 py-2 px-3 min-w-[64px] text-white/70 hover:text-neon-pink transition-colors relative" onClick={closeDrawer}>
              <Gamepad2 className="w-5 h-5" />
              {availableGames > 0 && <span className="absolute top-1 right-1/4 w-4 h-4 bg-neon-pink rounded-full text-[9px] font-bold flex items-center justify-center text-white">{availableGames}</span>}
              <span className="text-[10px] uppercase tracking-wider">เกม</span>
            </Link>
            <Link to="/leaderboard" className="flex flex-col items-center justify-center gap-0.5 py-2 px-3 min-w-[64px] text-white/70 hover:text-neon-yellow transition-colors" onClick={closeDrawer}>
              <Trophy className="w-5 h-5" />
              <span className="text-[10px] uppercase tracking-wider">อันดับ</span>
            </Link>
            <button type="button" onClick={() => setDrawerOpen(true)} className="flex flex-col items-center justify-center gap-0.5 py-2 px-3 min-w-[64px] text-white/70 hover:text-neon-pink transition-colors">
              <Menu className="w-5 h-5" />
              <span className="text-[10px] uppercase tracking-wider">เมนู</span>
            </button>
          </div>
        </div>
      )}
    </>
  )
}
