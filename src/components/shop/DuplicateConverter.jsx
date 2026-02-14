import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Sparkles, Trash2, Zap } from 'lucide-react'
import {
  convertDuplicateToStardust,
  convertAllDuplicates,
  getDuplicateCount,
  getCharacterById
} from '../../firebase/services'
import { useAuth } from '../../contexts/AuthContext'
import { CyberCard, CyberButton } from '../ui/CyberComponents'

const DuplicateConverter = ({ inventory, onConvert }) => {
  const { user, refreshUser } = useAuth()
  const [duplicates, setDuplicates] = useState([])
  const [loading, setLoading] = useState(true)
  const [converting, setConverting] = useState(null)
  const [convertingAll, setConvertingAll] = useState(false)

  // Stardust values by rarity
  const STARDUST_VALUES = {
    3: 15,
    4: 50,
    5: 200
  }

  useEffect(() => {
    loadDuplicates()
  }, [inventory])

  const loadDuplicates = async () => {
    try {
      setLoading(true)
      const duplicateCount = getDuplicateCount(inventory)

      if (duplicateCount === 0) {
        setDuplicates([])
        setLoading(false)
        return
      }

      // Find duplicate characters
      const charCounts = {}
      inventory.forEach((item, index) => {
        if (!charCounts[item.charId]) {
          charCounts[item.charId] = []
        }
        charCounts[item.charId].push({ ...item, inventoryIndex: index })
      })

      // Get duplicates (keep first, mark rest as duplicates)
      const duplicateItems = []
      for (const charId in charCounts) {
        const items = charCounts[charId]
        if (items.length > 1) {
          // Skip first occurrence, add rest as duplicates
          for (let i = 1; i < items.length; i++) {
            duplicateItems.push(items[i])
          }
        }
      }

      // Load character details for each duplicate
      const duplicatesWithDetails = await Promise.all(
        duplicateItems.map(async (item) => {
          const char = await getCharacterById(item.charId)
          return {
            ...item,
            character: char,
            stardustValue: STARDUST_VALUES[char.rarity] || 15
          }
        })
      )

      setDuplicates(duplicatesWithDetails)
    } catch (error) {
      console.error('Error loading duplicates:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleConvertSingle = async (duplicate) => {
    try {
      setConverting(duplicate.inventoryIndex)
      const result = await convertDuplicateToStardust(
        user.studentId,
        duplicate.inventoryIndex
      )

      if (result.success) {
        await refreshUser()
        onConvert && onConvert(result.newBalance)
      }
    } catch (error) {
      console.error('Error converting duplicate:', error)
      alert('การเปลี่ยนตัวซ้ำล้มเหลว: ' + error.message)
    } finally {
      setConverting(null)
    }
  }

  const handleConvertAll = async () => {
    if (duplicates.length === 0) return

    try {
      setConvertingAll(true)
      const result = await convertAllDuplicates(user.studentId)

      if (result.success) {
        await refreshUser()
        onConvert && onConvert(result.newBalance)
      }
    } catch (error) {
      console.error('Error converting all duplicates:', error)
      alert('การเปลี่ยนตัวซ้ำทั้งหมดล้มเหลว: ' + error.message)
    } finally {
      setConvertingAll(false)
    }
  }

  const getTotalStardust = () => {
    return duplicates.reduce((sum, dup) => sum + dup.stardustValue, 0)
  }

  const getRarityColor = (rarity) => {
    switch (rarity) {
      case 5: return 'text-neon-yellow'
      case 4: return 'text-neon-purple'
      case 3: return 'text-slate-400'
      default: return 'text-slate-400'
    }
  }

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-neon-blue border-t-transparent"></div>
        <p className="text-slate-400 mt-4 font-mono">กำลังโหลดตัวซ้ำ...</p>
      </div>
    )
  }

  if (duplicates.length === 0) {
    return (
      <CyberCard className="text-center py-12">
        <div className="text-6xl mb-4">✨</div>
        <h3 className="font-display text-xl text-neon-blue mb-2">
          ไม่พบตัวละครซ้ำ
        </h3>
        <p className="text-slate-400 font-mono">
          คุณไม่มีตัวละครซ้ำสำหรับเปลี่ยนเป็นเศษดาวในขณะนี้
        </p>
      </CyberCard>
    )
  }

  return (
    <div className="space-y-6">
      {/* Summary Card */}
      <CyberCard className="bg-gradient-to-r from-cyber-dark to-cyber-black">
        <div className="flex items-center justify-between mb-4">
          <div>
            <div className="text-sm text-slate-400 font-mono">พบตัวละครซ้ำ</div>
            <div className="text-3xl font-display text-neon-pink">
              {duplicates.length}
            </div>
          </div>
          <div className="text-right">
            <div className="text-sm text-slate-400 font-mono">มูลค่ารวม</div>
            <div className="flex items-center justify-end gap-2">
              <Sparkles className="w-6 h-6 text-neon-yellow" />
              <span className="text-3xl font-display text-neon-yellow">
                {getTotalStardust().toLocaleString()}
              </span>
            </div>
          </div>
        </div>

        <CyberButton
          onClick={handleConvertAll}
          disabled={convertingAll}
          className="w-full"
          variant="primary"
        >
          {convertingAll ? (
            <>
              <div className="inline-block animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2"></div>
              กำลังเปลี่ยน...
            </>
          ) : (
            <>
              <Zap className="w-4 h-4 mr-2" />
              เปลี่ยนตัวซ้ำทั้งหมดเป็นเศษดาว
            </>
          )}
        </CyberButton>
      </CyberCard>

      {/* Duplicates List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <AnimatePresence>
          {duplicates.map((duplicate) => (
            <motion.div
              key={`${duplicate.charId}-${duplicate.inventoryIndex}`}
              initial={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              layout
            >
              <CyberCard className="flex items-center gap-4">
                {/* Character Image */}
                <div className="w-20 h-20 rounded-lg overflow-hidden bg-cyber-black flex-shrink-0">
                  <img
                    src={duplicate.character.imageUrl}
                    alt={duplicate.character.name}
                    className="w-full h-full object-cover"
                  />
                </div>

                {/* Character Info */}
                <div className="flex-1 min-w-0">
                  <h4 className="font-display text-white truncate">
                    {duplicate.character.name}
                  </h4>
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`font-mono text-sm ${getRarityColor(duplicate.character.rarity)}`}>
                      {'★'.repeat(duplicate.character.rarity)}
                    </span>
                    <span className="text-xs text-slate-400 font-mono">
                      {duplicate.character.theme}
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Sparkles className="w-4 h-4 text-neon-yellow" />
                    <span className="font-mono text-sm text-neon-yellow">
                      +{duplicate.stardustValue}
                    </span>
                  </div>
                </div>

                {/* Convert Button */}
                <CyberButton
                  onClick={() => handleConvertSingle(duplicate)}
                  disabled={converting !== null || convertingAll}
                  variant="secondary"
                  className="flex-shrink-0"
                >
                  {converting === duplicate.inventoryIndex ? (
                    <div className="inline-block animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                  ) : (
                    <Trash2 className="w-4 h-4" />
                  )}
                </CyberButton>
              </CyberCard>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  )
}

export default DuplicateConverter
