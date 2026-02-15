import { motion } from 'framer-motion'

/**
 * ป๊อปอัปสไตล์ Solo Leveling — กรอบนีออนน้ำเงิน หัวข้อ NOTIFICATION พร้อมไอคอน !
 * ใช้กับข้อความระบบ เช่น รางวัลรายวัน, ยืนยันการเป็น Player
 *
 * @param {boolean} isOpen
 * @param {() => void} onClose
 * @param {string} [title='NOTIFICATION']
 * @param {React.ReactNode} children - เนื้อหา (ข้อความหรือปุ่มยืนยัน)
 * @param {React.ReactNode} [footer] - ปุ่ม Accept/Decline ฯลฯ
 */
export default function SoloLevelingModal({
  isOpen,
  onClose,
  title = 'NOTIFICATION',
  children,
  footer,
}) {
  if (!isOpen) return null

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        transition={{ type: 'spring', damping: 20 }}
        className="solo-panel-border w-full max-w-md overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="solo-notification-title">
          <div className="solo-icon">!</div>
          <span className="solo-label">{title}</span>
        </div>
        <div className="p-6 text-white/90 text-center leading-relaxed">
          {children}
        </div>
        {footer && (
          <div className="px-6 pb-6 flex justify-center gap-3">
            {footer}
          </div>
        )}
      </motion.div>
    </motion.div>
  )
}
