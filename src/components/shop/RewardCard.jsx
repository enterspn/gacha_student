import { useState } from 'react'
import { motion } from 'framer-motion'
import { Star, Gift, Copy, Check } from 'lucide-react'
import { CyberCard, CyberButton } from '../ui/CyberComponents'

const RewardCard = ({ reward, onRedeem, userPoints, loading }) => {
  const [redemptionCode, setRedemptionCode] = useState(null)
  const [copied, setCopied] = useState(false)

  const isSoldOut = reward.stock === 0
  const canAfford = userPoints >= reward.cost
  const isDisabled = isSoldOut || !canAfford || loading

  const getCategoryColor = () => {
    switch (reward.category) {
      case 'stationery': return 'bg-neon-blue/20 text-neon-blue'
      case 'collectible': return 'bg-neon-purple/20 text-neon-purple'
      case 'privilege': return 'bg-neon-yellow/20 text-neon-yellow'
      case 'food': return 'bg-neon-pink/20 text-neon-pink'
      default: return 'bg-slate-700/20 text-slate-400'
    }
  }

  const handleRedeem = async () => {
    const result = await onRedeem(reward)
    if (result && result.redemptionCode) {
      setRedemptionCode(result.redemptionCode)
    }
  }

  const handleCopyCode = () => {
    if (redemptionCode) {
      navigator.clipboard.writeText(redemptionCode)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  return (
    <motion.div
      whileHover={!isDisabled ? { scale: 1.05 } : {}}
      whileTap={!isDisabled ? { scale: 0.95 } : {}}
    >
      <CyberCard className={`relative h-full ${isSoldOut ? 'opacity-50' : ''}`}>
        {/* Category Badge */}
        <div className={`absolute top-2 right-2 px-2 py-1 rounded text-xs font-mono uppercase ${getCategoryColor()}`}>
          {reward.category}
        </div>

        {/* Stock Badge */}
        {reward.stock !== -1 && (
          <div className="absolute top-2 left-2 bg-cyber-dark/90 px-2 py-1 rounded text-xs font-mono">
            {isSoldOut ? (
              <span className="text-red-400">หมด</span>
            ) : (
              <span className="text-neon-blue">{reward.stock}</span>
            )}
          </div>
        )}

        {/* Reward Icon */}
        <div className="flex justify-center mb-4 mt-8">
          <div className="text-6xl">{reward.icon}</div>
        </div>

        {/* Reward Name */}
        <h3 className="font-display text-lg text-neon-blue mb-2 text-center">
          {reward.name}
        </h3>

        {/* Description */}
        <p className="text-slate-400 text-sm mb-4 text-center min-h-[40px]">
          {reward.description}
        </p>

        {/* Cost Display */}
        <div className="flex items-center justify-center gap-2 mb-4">
          <Star className="w-5 h-5 text-neon-yellow fill-neon-yellow" />
          <span className="font-mono text-xl text-white font-bold">
            {reward.cost.toLocaleString()}
          </span>
          <span className="text-sm text-slate-400 font-mono">แต้ม</span>
        </div>

        {/* Redemption Code Display */}
        {redemptionCode ? (
          <div className="mb-4 p-3 bg-cyber-black rounded border border-neon-blue">
            <div className="text-xs text-slate-400 font-mono mb-1 text-center">
              รหัสสำหรับการแลกรับ
            </div>
            <div className="flex items-center justify-between gap-2">
              <code className="font-mono text-neon-blue text-lg flex-1 text-center">
                {redemptionCode}
              </code>
              <button
                onClick={handleCopyCode}
                className="text-neon-blue hover:text-neon-pink transition-colors"
                title="คัดลอกรหัส"
              >
                {copied ? (
                  <Check className="w-5 h-5" />
                ) : (
                  <Copy className="w-5 h-5" />
                )}
              </button>
            </div>
          </div>
        ) : (
          /* Redeem Button */
          <CyberButton
            onClick={handleRedeem}
            disabled={isDisabled}
            className="w-full"
            variant={canAfford ? 'primary' : 'secondary'}
          >
            <Gift className="w-4 h-4 mr-2" />
            {isSoldOut ? 'สินค้าหมด' : !canAfford ? 'แต้มไม่พอ' : 'แลกรางวัล'}
          </CyberButton>
        )}

        {/* Show success message after redemption */}
        {redemptionCode && (
          <div className="mt-2 text-center text-xs text-neon-blue font-mono">
            ✓ แลกสำเร็จ! แสดงรหัสนี้ให้ครูดู
          </div>
        )}
      </CyberCard>
    </motion.div>
  )
}

export default RewardCard
