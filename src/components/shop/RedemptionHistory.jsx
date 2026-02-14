import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Copy, Check, Clock, CheckCircle } from 'lucide-react'
import { getRedemptionHistory } from '../../firebase/services'
import { CyberCard } from '../ui/CyberComponents'

const RedemptionHistory = ({ studentId }) => {
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(true)
  const [copiedCode, setCopiedCode] = useState(null)

  useEffect(() => {
    loadHistory()
  }, [studentId])

  const loadHistory = async () => {
    try {
      setLoading(true)
      const redemptions = await getRedemptionHistory(studentId)
      setHistory(redemptions)
    } catch (error) {
      console.error('Error loading redemption history:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCopyCode = (code) => {
    navigator.clipboard.writeText(code)
    setCopiedCode(code)
    setTimeout(() => setCopiedCode(null), 2000)
  }

  const formatDate = (timestamp) => {
    if (!timestamp) return 'N/A'
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp)
    return date.toLocaleDateString('th-TH', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const getStatusBadge = (status) => {
    switch (status) {
      case 'verified':
        return (
          <div className="flex items-center gap-1 text-green-400 text-xs font-mono">
            <CheckCircle className="w-4 h-4" />
            ตรวจสอบแล้ว
          </div>
        )
      case 'pending':
      default:
        return (
          <div className="flex items-center gap-1 text-neon-yellow text-xs font-mono">
            <Clock className="w-4 h-4" />
            รอดำเนินการ
          </div>
        )
    }
  }

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-neon-blue border-t-transparent"></div>
        <p className="text-slate-400 mt-4 font-mono">กำลังโหลดประวัติ...</p>
      </div>
    )
  }

  if (history.length === 0) {
    return (
      <CyberCard className="text-center py-12">
        <div className="text-6xl mb-4">📦</div>
        <h3 className="font-display text-xl text-neon-blue mb-2">
          ยังไม่มีการแลกรางวัล
        </h3>
        <p className="text-slate-400 font-mono">
          ประวัติการแลกรางวัลของคุณจะปรากฏที่นี่
        </p>
      </CyberCard>
    )
  }

  return (
    <div className="space-y-4">
      {history.map((redemption) => (
        <motion.div
          key={redemption.id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <CyberCard>
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              {/* Reward Info */}
              <div className="flex-1">
                <div className="flex items-start justify-between mb-2">
                  <h4 className="font-display text-lg text-white">
                    {redemption.rewardName}
                  </h4>
                  {getStatusBadge(redemption.status)}
                </div>

                {/* Redemption Code */}
                <div className="flex items-center gap-2 mb-2">
                  <div className="bg-cyber-black px-3 py-2 rounded border border-neon-blue/50 flex-1">
                    <div className="text-xs text-slate-400 font-mono mb-1">
                      รหัส
                    </div>
                    <code className="font-mono text-neon-blue text-sm">
                      {redemption.redemptionCode}
                    </code>
                  </div>
                  <button
                    onClick={() => handleCopyCode(redemption.redemptionCode)}
                    className="p-2 text-neon-blue hover:text-neon-pink transition-colors"
                    title="คัดลอกรหัส"
                  >
                    {copiedCode === redemption.redemptionCode ? (
                      <Check className="w-5 h-5" />
                    ) : (
                      <Copy className="w-5 h-5" />
                    )}
                  </button>
                </div>

                {/* Date */}
                <div className="text-xs text-slate-400 font-mono">
                  แลกเมื่อ: {formatDate(redemption.redeemedAt)}
                </div>
              </div>

              {/* Status Info */}
              <div className="text-right">
                {redemption.status === 'pending' && (
                  <div className="text-xs text-slate-400 font-mono">
                    แสดงรหัสนี้ให้ครูดู
                  </div>
                )}
                {redemption.status === 'verified' && redemption.verifiedAt && (
                  <div className="text-xs text-green-400 font-mono">
                    ตรวจสอบเมื่อ: {formatDate(redemption.verifiedAt)}
                  </div>
                )}
              </div>
            </div>
          </CyberCard>
        </motion.div>
      ))}
    </div>
  )
}

export default RedemptionHistory
