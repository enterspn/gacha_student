import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useAuth } from '../contexts/AuthContext'
import CyberpunkLayout from '../components/layout/CyberpunkLayout'
import { CyberCard, CyberButton } from '../components/ui/CyberComponents'
import { Navigate } from 'react-router-dom'

/**
 * หน้า Register ปิดการสมัครเอง — บัญชีสร้างโดยครูหรือ seed เท่านั้น
 */
export default function RegisterPage() {
  const { user } = useAuth()
  if (user) return <Navigate to="/" replace />

  return (
    <CyberpunkLayout>
      <div className="min-h-screen flex items-center justify-center p-4 py-20">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full max-w-md"
        >
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-neon-blue/20 rounded-full blur-[80px] pointer-events-none" />

          <CyberCard className="w-full border-neon-blue/30 text-center">
            <h1 className="text-2xl font-display font-bold text-white mb-3">
              ลงทะเบียนสมาชิก
            </h1>
            <p className="text-white/70 font-mono text-sm mb-6 leading-relaxed">
              บัญชีนักเรียนสร้างโดยครูหรือผู้ดูแลเท่านั้น<br />
              ไม่เปิดให้สมัครด้วยตนเอง
            </p>
            <p className="text-white/50 font-mono text-xs mb-6">
              ถ้ายังไม่มีบัญชี กรุณาติดต่อครูหรือผู้ดูแลระบบ
            </p>
            <Link to="/login">
              <CyberButton variant="primary" className="w-full">
                กลับไปเข้าสู่ระบบ
              </CyberButton>
            </Link>
          </CyberCard>
        </motion.div>
      </div>
    </CyberpunkLayout>
  )
}
