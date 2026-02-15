import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import Navbar from '../components/layout/Navbar'
import CyberpunkLayout from '../components/layout/CyberpunkLayout'
import ProfileStats from '../components/profile/ProfileStats'
import { useAuth } from '../contexts/AuthContext'
import { getStudentProfile } from '../firebase/services'
import { Loader2, BarChart3 } from 'lucide-react'

export default function StatsPage() {
  const { user } = useAuth()
  const [loading, setLoading] = useState(true)
  const [profile, setProfile] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!user?.id) return
    setLoading(true)
    setError(null)
    getStudentProfile(user.id)
      .then((data) => setProfile(data))
      .catch((e) => setError(e?.message || 'โหลดไม่สำเร็จ'))
      .finally(() => setLoading(false))
  }, [user?.id])

  const stats = profile?.stats
  const totalPulls = stats?.totalPulls ?? 0
  const r3 = stats?.rarityCounts?.[3] ?? 0
  const r4 = stats?.rarityCounts?.[4] ?? 0
  const r5 = stats?.rarityCounts?.[5] ?? 0
  const maxR = Math.max(1, r3, r4, r5)

  if (loading) {
    return (
      <CyberpunkLayout>
        <Navbar />
        <main className="pt-16 md:pt-24 pb-24 md:pb-12 px-3 sm:px-4 max-w-7xl mx-auto flex items-center justify-center min-h-[60vh]">
          <div className="flex flex-col items-center gap-4">
            <Loader2 className="w-10 h-10 animate-spin text-neon-blue" />
            <p className="text-white/60 font-mono">กำลังโหลดสถิติ...</p>
          </div>
        </main>
      </CyberpunkLayout>
    )
  }

  if (error || !profile) {
    return (
      <CyberpunkLayout>
        <Navbar />
        <main className="pt-16 md:pt-24 pb-24 md:pb-12 px-3 sm:px-4 max-w-7xl mx-auto">
          <div className="text-center py-20">
            <p className="text-red-400 font-mono">{error || 'ไม่พบข้อมูล'}</p>
          </div>
        </main>
      </CyberpunkLayout>
    )
  }

  return (
    <CyberpunkLayout>
      <Navbar />
      <main className="pt-16 md:pt-24 pb-24 md:pb-12 px-3 sm:px-4 max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-2xl md:text-3xl font-display font-bold text-white flex items-center gap-2">
            <BarChart3 className="w-8 h-8 text-neon-blue" />
            สถิติการเล่น
          </h1>
          <p className="text-white/50 text-sm mt-1">คำนวณจากคลังตัวละครและกิจกรรมของคุณ</p>
        </motion.div>

        <ProfileStats
          stats={stats}
          ranks={profile.ranks}
          isOwnProfile={true}
          className="mb-10"
        />

        {/* Simple bar chart: จำนวนตัวละครตามความหายาก */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="p-6 bg-cyber-dark/30 border border-white/10 rounded-xl"
        >
          <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-neon-yellow" />
            จำนวนตัวละครตามความหายาก
          </h2>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-blue-400">★★★ (3 ดาว)</span>
                <span className="text-white/70 font-mono">{r3}</span>
              </div>
              <div className="h-6 bg-slate-800 rounded overflow-hidden">
                <div
                  className="h-full bg-blue-500/80 rounded transition-all duration-500"
                  style={{ width: `${(r3 / maxR) * 100}%` }}
                />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-purple-400">★★★★ (4 ดาว)</span>
                <span className="text-white/70 font-mono">{r4}</span>
              </div>
              <div className="h-6 bg-slate-800 rounded overflow-hidden">
                <div
                  className="h-full bg-purple-500/80 rounded transition-all duration-500"
                  style={{ width: `${(r4 / maxR) * 100}%` }}
                />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-yellow-400">★★★★★ (5 ดาว)</span>
                <span className="text-white/70 font-mono">{r5}</span>
              </div>
              <div className="h-6 bg-slate-800 rounded overflow-hidden">
                <div
                  className="h-full bg-yellow-500/80 rounded transition-all duration-500"
                  style={{ width: `${(r5 / maxR) * 100}%` }}
                />
              </div>
            </div>
          </div>
          <p className="text-white/40 text-xs mt-3 font-mono">รวมการสุ่มทั้งหมด: {totalPulls} ครั้ง</p>
        </motion.div>
      </main>
    </CyberpunkLayout>
  )
}
