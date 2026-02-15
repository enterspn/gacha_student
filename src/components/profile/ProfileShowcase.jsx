import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Star, Crown, Edit2, X, GripVertical } from 'lucide-react'
import { updateShowcase } from '../../firebase/services'
import { CyberButton } from '../ui/CyberComponents'

export default function ProfileShowcase({
  studentDocId,
  showcase = [],
  allCharacters = [],
  isOwnProfile = false,
  onShowcaseChange,
  className = ''
}) {
  const [isEditing, setIsEditing] = useState(false)
  const [selectedSlot, setSelectedSlot] = useState(null)

  const MAX_SLOTS = 5

  // Pad showcase with nulls
  const displayShowcase = [...showcase]
  while (displayShowcase.length < MAX_SLOTS) {
    displayShowcase.push(null)
  }

  const getCharacter = (charId) => {
    return allCharacters.find(c => c.id === charId) || null
  }

  const handleRemove = async (index) => {
    if (!studentDocId) return
    const newShowcase = showcase.filter((_, i) => i !== index)
    await updateShowcase(studentDocId, newShowcase)
    onShowcaseChange?.(newShowcase)
  }

  const handleSelectCharacter = async (character) => {
    if (!isOwnProfile) return

    let newShowcase
    if (selectedSlot !== null) {
      // Replace slot
      newShowcase = [...showcase]
      if (newShowcase[selectedSlot]) {
        // Remove from showcase if already there
        const existingIndex = newShowcase.indexOf(character.id)
        if (existingIndex !== -1) {
          newShowcase.splice(existingIndex, 1)
        }
      }
      newShowcase[selectedSlot] = character.id
    } else {
      // Add to next available slot
      newShowcase = [...showcase, character.id].slice(0, MAX_SLOTS)
    }

    if (studentDocId) await updateShowcase(studentDocId, newShowcase)
    onShowcaseChange?.(newShowcase)
    setSelectedSlot(null)
  }

  const availableCharacters = allCharacters.filter(
    c => c.isCollected && !showcase.includes(c.id)
  )

  return (
    <div className={className}>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Crown className="w-5 h-5 text-neon-yellow" />
          <h2 className="text-xl font-display font-bold text-white">ตู้โชว์ตัวละคร</h2>
        </div>

        {isOwnProfile && (
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setIsEditing(!isEditing)}
            className="flex items-center gap-2 px-3 py-1.5 bg-white/5 border border-white/10 rounded-lg text-white/60 hover:text-white hover:bg-white/10 transition-colors text-sm"
          >
            <Edit2 className="w-4 h-4" />
            {isEditing ? 'เสร็จสิ้น' : 'แก้ไข'}
          </motion.button>
        )}
      </div>

      {/* Showcase Grid */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {displayShowcase.map((charId, index) => {
          const character = getCharacter(charId)
          const isFilled = character !== null

          return (
            <motion.div
              key={charId || `empty-${index}`}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.1 }}
              className={`
                relative aspect-[3/4] rounded-lg overflow-hidden
                ${isFilled
                  ? 'bg-gradient-to-br from-neon-blue/20 to-neon-purple/20 border border-neon-yellow/30'
                  : 'bg-cyber-dark/30 border border-white/10 border-dashed'
                }
              `}
              onClick={() => {
                if (isOwnProfile && isEditing) {
                  setSelectedSlot(index)
                }
              }}
            >
              {isFilled ? (
                <>
                  {/* Character Image */}
                  <img
                    src={character.imageUrl}
                    alt={character.name}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.target.src = 'https://placehold.co/200x260/1e293b/94a3b8?text=' + character.name?.charAt(0)
                    }}
                  />

                  {/* Gradient Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-cyber-black via-transparent to-transparent opacity-60" />

                  {/* Rarity Badge */}
                  <div className="absolute top-2 right-2">
                    <div className={`
                      px-2 py-0.5 rounded text-xs font-bold
                      ${character.rarity === 5 ? 'bg-yellow-500/80 text-black' : ''}
                      ${character.rarity === 4 ? 'bg-purple-500/80 text-white' : ''}
                      ${character.rarity === 3 ? 'bg-blue-500/80 text-white' : ''}
                    `}>
                      {'★'.repeat(character.rarity)}
                    </div>
                  </div>

                  {/* Main Badge (first slot) */}
                  {index === 0 && (
                    <div className="absolute -top-1 -left-1">
                      <div className="w-8 h-8 bg-neon-yellow rounded-full flex items-center justify-center shadow-lg">
                        <Crown className="w-4 h-4 text-black" />
                      </div>
                    </div>
                  )}

                  {/* Remove Button */}
                  {isOwnProfile && isEditing && (
                    <motion.button
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      whileHover={{ scale: 1.1 }}
                      onClick={(e) => {
                        e.stopPropagation()
                        handleRemove(index)
                      }}
                      className="absolute top-2 left-2 w-6 h-6 bg-red-500/80 rounded-full flex items-center justify-center text-white opacity-0 hover:opacity-100 transition-opacity"
                    >
                      <X className="w-4 h-4" />
                    </motion.button>
                  )}

                  {/* Name */}
                  <div className="absolute bottom-0 left-0 right-0 p-2 bg-gradient-to-t from-cyber-black to-transparent">
                    <p className="text-white font-bold text-sm truncate">{character.name}</p>
                    <p className="text-white/40 text-xs capitalize">
                      {character.theme === 'football' ? 'ฟุตบอล' : character.theme === 'anime' ? 'อนิเมะ' : character.theme === 'famous' ? 'คนดัง' : character.theme}
                    </p>
                  </div>
                </>
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center text-white/20">
                  <GripVertical className="w-8 h-8 mb-2" />
                  <span className="text-xs font-mono">ช่อง {index + 1}</span>
                </div>
              )}
            </motion.div>
          )
        })}
      </div>

      {/* Character Picker Modal */}
      <AnimatePresence>
        {selectedSlot !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
            onClick={() => setSelectedSlot(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-cyber-dark border border-white/20 rounded-lg max-w-2xl w-full max-h-[80vh] overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="p-4 border-b border-white/10 flex items-center justify-between">
                <h3 className="text-white font-display font-bold">
                  เลือกตัวละครสำหรับช่อง {selectedSlot + 1}
                </h3>
                <button
                  onClick={() => setSelectedSlot(null)}
                  className="w-8 h-8 bg-white/10 rounded-full flex items-center justify-center text-white hover:bg-white/20"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Character Grid */}
              <div className="p-4 overflow-y-auto max-h-[60vh]">
                {availableCharacters.length === 0 ? (
                  <div className="text-center py-8 text-white/40">
                    <p>ไม่มีตัวละครเพิ่มเติมให้แสดง</p>
                    <p className="text-sm mt-2">สะสมตัวละครเพิ่มได้จากในสมุดสะสม!</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-4">
                    {availableCharacters.map((character) => (
                      <motion.div
                        key={character.id}
                        whileHover={{ scale: 1.05 }}
                        onClick={() => handleSelectCharacter(character)}
                        className="aspect-[3/4] rounded-lg overflow-hidden cursor-pointer bg-cyber-black border border-white/10 hover:border-neon-blue/50 transition-colors"
                      >
                        <img
                          src={character.imageUrl}
                          alt={character.name}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            e.target.src = 'https://placehold.co/200x260/1e293b/94a3b8?text=' + character.name?.charAt(0)
                          }}
                        />
                        <div className="absolute bottom-0 left-0 right-0 p-2 bg-gradient-to-t from-cyber-black to-transparent">
                          <p className="text-white text-xs truncate">{character.name}</p>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Instructions */}
      {isOwnProfile && !isEditing && showcase.length < MAX_SLOTS && (
        <p className="mt-4 text-white/40 text-sm text-center">
          {showcase.length === 0
            ? 'เลือกตัวละครที่ชอบมาใส่ในตู้โชว์ได้สูงสุด 5 ตัว!'
            : 'แก้ไขตู้โชว์เพื่อเพิ่มตัวละครเพิ่มเติม'}
        </p>
      )}
    </div>
  )
}
