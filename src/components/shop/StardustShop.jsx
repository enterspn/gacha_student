import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Sparkles, X, Check } from 'lucide-react'
import { getShopItems, purchaseShopItem } from '../../firebase/services'
import { CyberCard, CyberButton } from '../ui/CyberComponents'
import ShopItemCard from './ShopItemCard'

const StardustShop = ({ stardust, onStardustChange }) => {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [purchasing, setPurchasing] = useState(false)
  const [selectedCategory, setSelectedCategory] = useState('ทั้งหมด')
  const [confirmModal, setConfirmModal] = useState(null)
  const [successFlash, setSuccessFlash] = useState(false)

  const categories = ['ทั้งหมด', 'ตัวละคร', 'ตั๋ว', 'ตัวช่วย', 'ของตกแต่ง']

  useEffect(() => {
    loadShopItems()
  }, [])

  const loadShopItems = async () => {
    try {
      setLoading(true)
      const shopItems = await getShopItems()
      setItems(shopItems)
    } catch (error) {
      console.error('Error loading shop items:', error)
    } finally {
      setLoading(false)
    }
  }

  const handlePurchaseClick = (item) => {
    setConfirmModal(item)
  }

  const handleConfirmPurchase = async () => {
    if (!confirmModal) return

    try {
      setPurchasing(true)
      const result = await purchaseShopItem(
        localStorage.getItem('studentId'),
        confirmModal.id
      )

      if (result.success) {
        // Update stardust balance
        onStardustChange(result.newStardustBalance)

        // Show success animation
        setSuccessFlash(true)
        setTimeout(() => setSuccessFlash(false), 500)

        // Reload shop items to update stock
        await loadShopItems()

        setConfirmModal(null)
      }
    } catch (error) {
      console.error('Error purchasing item:', error)
      alert('การซื้อล้มเหลว: ' + error.message)
    } finally {
      setPurchasing(false)
    }
  }

  const filteredItems = items.filter(item => {
    if (selectedCategory === 'ทั้งหมด') return true

    // Map Thai categories to database types
    const typeMap = {
      'ตัวละคร': ['character_selector'],
      'ตั๋ว': ['gacha_ticket'],
      'ตัวช่วย': ['pity_shield', 'double_points', 'luck_boost'],
      'ของตกแต่ง': ['profile_frame']
    }

    const allowedTypes = typeMap[selectedCategory] || []
    return allowedTypes.includes(item.type)
  })

  return (
    <div className="space-y-6">
      {/* Stardust Balance Header */}
      <motion.div
        animate={successFlash ? { scale: [1, 1.1, 1] } : {}}
        className="relative"
      >
        <CyberCard className="bg-gradient-to-r from-cyber-dark to-cyber-black">
          <div className="flex items-center justify-center gap-3">
            <Sparkles className="w-8 h-8 text-neon-yellow animate-pulse" />
            <div>
              <div className="text-sm text-slate-400 font-mono">เศษดาวของคุณ</div>
              <div className="text-3xl font-display text-neon-yellow">
                {stardust.toLocaleString()}
              </div>
            </div>
            <Sparkles className="w-8 h-8 text-neon-yellow animate-pulse" />
          </div>
        </CyberCard>
      </motion.div>

      {/* Category Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        {categories.map(category => (
          <button
            key={category}
            onClick={() => setSelectedCategory(category)}
            className={`px-4 py-2 rounded font-mono text-sm whitespace-nowrap transition-all ${selectedCategory === category
              ? 'bg-neon-blue text-cyber-black'
              : 'bg-cyber-dark text-slate-400 hover:text-neon-blue'
              }`}
          >
            {category}
          </button>
        ))}
      </div>

      {/* Shop Items Grid */}
      {loading ? (
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-neon-blue border-t-transparent"></div>
          <p className="text-slate-400 mt-4 font-mono">กำลังโหลดร้านค้า...</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {filteredItems.map(item => (
            <ShopItemCard
              key={item.id}
              item={item}
              onPurchase={handlePurchaseClick}
              userStardust={stardust}
              loading={purchasing}
            />
          ))}
        </div>
      )}

      {filteredItems.length === 0 && !loading && (
        <div className="text-center py-12">
          <p className="text-slate-400 font-mono">ไม่มีสินค้าในหมวดหมู่นี้</p>
        </div>
      )}

      {/* Confirmation Modal */}
      <AnimatePresence>
        {confirmModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4"
            onClick={() => !purchasing && setConfirmModal(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="max-w-md w-full"
            >
              <CyberCard>
                <div className="flex justify-between items-start mb-4">
                  <h3 className="font-display text-xl text-neon-blue">
                    ยืนยันการซื้อ
                  </h3>
                  <button
                    onClick={() => !purchasing && setConfirmModal(null)}
                    className="text-slate-400 hover:text-neon-pink"
                    disabled={purchasing}
                  >
                    <X className="w-6 h-6" />
                  </button>
                </div>

                <div className="text-center mb-6">
                  <div className="text-6xl mb-4">{confirmModal.icon}</div>
                  <h4 className="font-display text-lg text-white mb-2">
                    {confirmModal.name}
                  </h4>
                  <p className="text-slate-400 text-sm mb-4">
                    {confirmModal.description}
                  </p>

                  <div className="flex items-center justify-center gap-2 mb-4">
                    <Sparkles className="w-6 h-6 text-neon-yellow" />
                    <span className="font-mono text-2xl text-neon-yellow font-bold">
                      {confirmModal.cost.toLocaleString()}
                    </span>
                  </div>

                  <div className="text-sm text-slate-400 font-mono">
                    เศษดาวคงเหลือหลังซื้อ: {(stardust - confirmModal.cost).toLocaleString()}
                  </div>
                </div>

                <div className="flex gap-3">
                  <CyberButton
                    onClick={() => setConfirmModal(null)}
                    variant="secondary"
                    className="flex-1"
                    disabled={purchasing}
                  >
                    ยกเลิก
                  </CyberButton>
                  <CyberButton
                    onClick={handleConfirmPurchase}
                    className="flex-1"
                    disabled={purchasing}
                  >
                    {purchasing ? (
                      <>
                        <div className="inline-block animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2"></div>
                        กำลังซื้อ...
                      </>
                    ) : (
                      <>
                        <Check className="w-4 h-4 mr-2" />
                        ยืนยัน
                      </>
                    )}
                  </CyberButton>
                </div>
              </CyberCard>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default StardustShop
