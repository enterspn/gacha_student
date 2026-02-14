import { motion } from 'framer-motion'
import { Sparkles, ShoppingCart } from 'lucide-react'
import { CyberCard, CyberButton } from '../ui/CyberComponents'

const ShopItemCard = ({ item, onPurchase, userStardust, loading }) => {
  const isSoldOut = item.stock === 0
  const canAfford = userStardust >= item.cost
  const isDisabled = isSoldOut || !canAfford || loading

  // Determine rarity glow based on cost
  const getRarityGlow = () => {
    if (item.cost >= 1000) return 'shadow-[0_0_20px_rgba(250,204,21,0.5)]' // gold
    if (item.cost >= 500) return 'shadow-[0_0_20px_rgba(168,85,247,0.5)]' // purple
    return ''
  }

  return (
    <motion.div
      whileHover={!isDisabled ? { scale: 1.05 } : {}}
      whileTap={!isDisabled ? { scale: 0.95 } : {}}
      className={`${getRarityGlow()}`}
    >
      <CyberCard className={`relative h-full ${isSoldOut ? 'opacity-50' : ''}`}>
        {/* Stock Badge */}
        {item.stock !== -1 && (
          <div className="absolute top-2 right-2 bg-cyber-dark/90 px-2 py-1 rounded text-xs font-mono">
            {isSoldOut ? (
              <span className="text-red-400">หมด</span>
            ) : (
              <span className="text-neon-blue">เหลือ {item.stock}</span>
            )}
          </div>
        )}

        {/* Item Icon */}
        <div className="flex justify-center mb-4">
          <div className="text-6xl">{item.icon}</div>
        </div>

        {/* Item Name */}
        <h3 className="font-display text-lg text-neon-blue mb-2 text-center">
          {item.name}
        </h3>

        {/* Description */}
        <p className="text-slate-400 text-sm mb-4 text-center min-h-[40px]">
          {item.description}
        </p>

        {/* Cost Display */}
        <div className="flex items-center justify-center gap-2 mb-4">
          <Sparkles className="w-5 h-5 text-neon-yellow" />
          <span className="font-mono text-xl text-neon-yellow font-bold">
            {item.cost.toLocaleString()}
          </span>
        </div>

        {/* Stock Indicator */}
        {item.stock === -1 && (
          <div className="text-center text-xs text-neon-purple mb-2 font-mono">
            ∞ ไม่จำกัด
          </div>
        )}

        {/* Buy Button */}
        <CyberButton
          onClick={() => onPurchase(item)}
          disabled={isDisabled}
          className="w-full"
          variant={canAfford ? 'primary' : 'secondary'}
        >
          <ShoppingCart className="w-4 h-4 mr-2" />
          {isSoldOut ? 'หมด' : !canAfford ? 'แต้มไม่พอ' : 'ซื้อ'}
        </CyberButton>
      </CyberCard>
    </motion.div>
  )
}

export default ShopItemCard
