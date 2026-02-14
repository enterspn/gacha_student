import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Sparkles, Star, Repeat, History } from 'lucide-react'
import Navbar from '../components/layout/Navbar'
import CyberpunkLayout from '../components/layout/CyberpunkLayout'
import { CyberCard } from '../components/ui/CyberComponents'
import { useAuth } from '../contexts/AuthContext'
import StardustShop from '../components/shop/StardustShop'
import DuplicateConverter from '../components/shop/DuplicateConverter'
import RewardCard from '../components/shop/RewardCard'
import RedemptionHistory from '../components/shop/RedemptionHistory'
import { getRedeemableRewards, redeemReward } from '../firebase/services'

const ShopPage = () => {
  const { user, refreshUser } = useAuth()
  const [activeTab, setActiveTab] = useState('shop')
  const [rewards, setRewards] = useState([])
  const [loadingRewards, setLoadingRewards] = useState(false)
  const [redeemingReward, setRedeemingReward] = useState(null)
  const [selectedCategory, setSelectedCategory] = useState('All')

  const tabs = [
    { id: 'shop', label: 'ร้านค้า', icon: Sparkles },
    { id: 'duplicates', label: 'ตัวซ้ำ', icon: Repeat },
    { id: 'rewards', label: 'รางวัลสารพัด', icon: Star },
    { id: 'history', label: 'ประวัติ', icon: History }
  ]

  const rewardCategories = ['ทั้งหมด', 'เครื่องเขียน', 'ของสะสม', 'สิทธิพิเศษ', 'อาหาร']

  useEffect(() => {
    if (activeTab === 'rewards') {
      loadRewards()
    }
  }, [activeTab])

  const loadRewards = async () => {
    try {
      setLoadingRewards(true)
      const rewardsList = await getRedeemableRewards()
      setRewards(rewardsList)
    } catch (error) {
      console.error('Error loading rewards:', error)
    } finally {
      setLoadingRewards(false)
    }
  }

  const handleStardustChange = async (newBalance) => {
    await refreshUser()
  }

  const handleConvert = async (newBalance) => {
    await refreshUser()
  }

  const handleRedeemReward = async (reward) => {
    try {
      setRedeemingReward(reward.id)
      const result = await redeemReward(user.studentId, reward.id)

      if (result.success) {
        await refreshUser()
        await loadRewards() // Reload to update stock
        return result
      }
    } catch (error) {
      console.error('Error redeeming reward:', error)
      alert('การแลกรางวัลล้มเหลว: ' + error.message)
      return null
    } finally {
      setRedeemingReward(null)
    }
  }

  const filteredRewards = rewards.filter(reward => {
    if (selectedCategory === 'ทั้งหมด') return true
    return reward.category === selectedCategory.toLowerCase()
  })

  return (
    <div className="min-h-screen bg-cyber-black">
      <Navbar />
      <CyberpunkLayout>
        <div className="space-y-6">
          {/* Header with Balances */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="grid grid-cols-1 md:grid-cols-2 gap-4"
          >
            {/* Stardust Balance */}
            <CyberCard className="bg-gradient-to-br from-neon-yellow/10 to-cyber-dark">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm text-slate-400 font-mono mb-1">
                    เศษดาว
                  </div>
                  <div className="text-3xl font-display text-neon-yellow">
                    {user?.stardust?.toLocaleString() || 0}
                  </div>
                </div>
                <motion.div
                  animate={{ rotate: [0, 360] }}
                  transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
                >
                  <Sparkles className="w-12 h-12 text-neon-yellow" />
                </motion.div>
              </div>
            </CyberCard>

            {/* Points Balance */}
            <CyberCard className="bg-gradient-to-br from-neon-blue/10 to-cyber-dark">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm text-slate-400 font-mono mb-1">
                    แต้ม
                  </div>
                  <div className="text-3xl font-display text-white">
                    {user?.points?.toLocaleString() || 0}
                  </div>
                </div>
                <Star className="w-12 h-12 text-neon-yellow fill-neon-yellow" />
              </div>
            </CyberCard>
          </motion.div>

          {/* Tabs */}
          <div className="flex gap-2 overflow-x-auto pb-2">
            {tabs.map((tab) => {
              const Icon = tab.icon
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-6 py-3 rounded font-mono text-sm whitespace-nowrap transition-all ${activeTab === tab.id
                      ? 'bg-neon-blue text-cyber-black'
                      : 'bg-cyber-dark text-slate-400 hover:text-neon-blue'
                    }`}
                >
                  <Icon className="w-4 h-4" />
                  {tab.label}
                </button>
              )
            })}
          </div>

          {/* Tab Content */}
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3 }}
          >
            {activeTab === 'shop' && (
              <StardustShop
                stardust={user?.stardust || 0}
                onStardustChange={handleStardustChange}
              />
            )}

            {activeTab === 'duplicates' && (
              <DuplicateConverter
                inventory={user?.inventory || []}
                onConvert={handleConvert}
              />
            )}

            {activeTab === 'rewards' && (
              <div className="space-y-6">
                {/* Category Filter */}
                <div className="flex gap-2 overflow-x-auto pb-2">
                  {rewardCategories.map(category => (
                    <button
                      key={category}
                      onClick={() => setSelectedCategory(category)}
                      className={`px-4 py-2 rounded font-mono text-sm whitespace-nowrap transition-all ${selectedCategory === category
                          ? 'bg-neon-purple text-cyber-black'
                          : 'bg-cyber-dark text-slate-400 hover:text-neon-purple'
                        }`}
                    >
                      {category}
                    </button>
                  ))}
                </div>

                {/* Rewards Grid */}
                {loadingRewards ? (
                  <div className="text-center py-12">
                    <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-neon-blue border-t-transparent"></div>
                    <p className="text-slate-400 mt-4 font-mono">กำลังโหลดรางวัล...</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                    {filteredRewards.map(reward => (
                      <RewardCard
                        key={reward.id}
                        reward={reward}
                        onRedeem={handleRedeemReward}
                        userPoints={user?.points || 0}
                        loading={redeemingReward === reward.id}
                      />
                    ))}
                  </div>
                )}

                {filteredRewards.length === 0 && !loadingRewards && (
                  <div className="text-center py-12">
                    <CyberCard>
                      <div className="text-6xl mb-4">🎁</div>
                      <p className="text-slate-400 font-mono">
                        ไม่มีรางวัลในหมวดหมู่นี้
                      </p>
                    </CyberCard>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'history' && (
              <RedemptionHistory studentId={user?.studentId} />
            )}
          </motion.div>
        </div>
      </CyberpunkLayout>
    </div>
  )
}

export default ShopPage
