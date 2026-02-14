import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Download, Printer, QrCode } from 'lucide-react'
import { generateStudentQRCode, bulkGenerateQRCodes } from '../../firebase/services'

/**
 * QRCodeGenerator - Component for generating and displaying student QR codes
 * @param {Object} props
 * @param {boolean} props.isOpen
 * @param {Function} props.onClose
 * @param {Object} props.student - { studentId, name, classroom } or null (single mode)
 * @param {string} props.classroom - Classroom name or null (bulk mode)
 * @param {Array} props.students - Array of students (for bulk mode)
 */
const QRCodeGenerator = ({
  isOpen,
  onClose,
  student,
  classroom,
  students = []
}) => {
  const [qrCodes, setQrCodes] = useState([])
  const [loading, setLoading] = useState(true)
  const mode = student ? 'single' : 'bulk'

  // Generate QR codes when modal opens
  useEffect(() => {
    if (isOpen) {
      generateQRCodes()
    }
  }, [isOpen, student, classroom])

  const generateQRCodes = async () => {
    setLoading(true)
    try {
      if (mode === 'single' && student) {
        // Single student mode
        const qrUrl = await generateStudentQRCode(student.studentId)
        setQrCodes([{
          studentId: student.studentId,
          name: student.name,
          qrUrl
        }])
      } else if (mode === 'bulk' && classroom) {
        // Bulk mode
        const codes = await bulkGenerateQRCodes(classroom)
        setQrCodes(codes || [])
      }
    } catch (error) {
      console.error('Error generating QR codes:', error)
      alert('การสร้าง QR Code ล้มเหลว กรุณาลองใหม่อีกครั้ง')
    } finally {
      setLoading(false)
    }
  }

  const handleDownload = (qrUrl, studentId) => {
    const link = document.createElement('a')
    link.href = qrUrl
    link.download = `qr-${studentId}.png`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const handleDownloadAll = () => {
    qrCodes.forEach((qr) => {
      setTimeout(() => handleDownload(qr.qrUrl, qr.studentId), 100)
    })
  }

  const handlePrint = () => {
    window.print()
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/90 backdrop-blur-md"
          />

          {/* Modal Content */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="relative w-full max-w-4xl bg-slate-800 rounded-2xl shadow-2xl border border-white/10 max-h-[90vh] overflow-y-auto"
          >
            {/* Header */}
            <div className="sticky top-0 bg-slate-800 border-b border-white/10 p-6 flex items-center justify-between z-10">
              <div className="flex items-center gap-3">
                <QrCode className="w-6 h-6 text-amber-500" />
                <h2 className="text-2xl font-bold text-white">
                  {mode === 'single' ? 'QR Code นักเรียน' : `QR Code - ${classroom}`}
                </h2>
              </div>
              <button
                onClick={onClose}
                className="p-2 hover:bg-white/10 rounded-lg transition-colors"
              >
                <X className="w-6 h-6 text-white/60" />
              </button>
            </div>

            <div className="p-6">
              {loading ? (
                // Loading State
                <div className="flex flex-col items-center justify-center py-12">
                  <div className="w-16 h-16 border-4 border-amber-500/20 border-t-amber-500 rounded-full animate-spin mb-4"></div>
                  <p className="text-white/60">กำลังสร้าง QR Code...</p>
                </div>
              ) : mode === 'single' && qrCodes.length > 0 ? (
                // Single Student Mode
                <div className="flex flex-col items-center">
                  <div className="bg-white p-8 rounded-2xl mb-6">
                    <img
                      src={qrCodes[0].qrUrl}
                      alt={`QR Code for ${qrCodes[0].name}`}
                      className="w-64 h-64"
                    />
                  </div>

                  <div className="text-center mb-6">
                    <h3 className="text-2xl font-bold text-white mb-2">
                      {qrCodes[0].name}
                    </h3>
                    <p className="text-white/60 font-mono">
                      {qrCodes[0].studentId}
                    </p>
                  </div>

                  <div className="flex gap-3">
                    <button
                      onClick={() => handleDownload(qrCodes[0].qrUrl, qrCodes[0].studentId)}
                      className="flex items-center gap-2 px-6 py-3 bg-amber-500 hover:bg-amber-600 text-slate-900 font-bold rounded-xl transition-all"
                    >
                      <Download className="w-5 h-5" />
                      ดาวน์โหลด
                    </button>
                    <button
                      onClick={handlePrint}
                      className="flex items-center gap-2 px-6 py-3 bg-slate-900/40 hover:bg-white/5 border border-white/10 text-white font-bold rounded-xl transition-all"
                    >
                      <Printer className="w-5 h-5" />
                      พิมพ์
                    </button>
                  </div>
                </div>
              ) : mode === 'bulk' && qrCodes.length > 0 ? (
                // Bulk Mode
                <>
                  {/* Action Buttons */}
                  <div className="flex gap-3 mb-6">
                    <button
                      onClick={handleDownloadAll}
                      className="flex items-center gap-2 px-6 py-3 bg-amber-500 hover:bg-amber-600 text-slate-900 font-bold rounded-xl transition-all"
                    >
                      <Download className="w-5 h-5" />
                      ดาวน์โหลดทั้งหมด
                    </button>
                    <button
                      onClick={handlePrint}
                      className="flex items-center gap-2 px-6 py-3 bg-slate-900/40 hover:bg-white/5 border border-white/10 text-white font-bold rounded-xl transition-all"
                    >
                      <Printer className="w-5 h-5" />
                      พิมพ์ทั้งหมด
                    </button>
                    <div className="flex-1"></div>
                    <div className="text-white/60 text-sm self-center">
                      สร้าง QR Code สำเร็จ {qrCodes.length} รายการ
                    </div>
                  </div>

                  {/* QR Code Grid */}
                  <div className="grid grid-cols-3 gap-4">
                    {qrCodes.map((qr) => (
                      <div
                        key={qr.studentId}
                        className="bg-slate-900/40 rounded-xl p-4 border border-white/10 hover:border-amber-500/50 transition-all"
                      >
                        <div className="bg-white p-4 rounded-lg mb-3">
                          <img
                            src={qr.qrUrl}
                            alt={`QR Code for ${qr.name}`}
                            className="w-full h-auto"
                          />
                        </div>
                        <div className="text-center">
                          <h4 className="font-bold text-white text-sm mb-1 truncate">
                            {qr.name}
                          </h4>
                          <p className="text-white/60 text-xs font-mono">
                            {qr.studentId}
                          </p>
                        </div>
                        <button
                          onClick={() => handleDownload(qr.qrUrl, qr.studentId)}
                          className="w-full mt-3 flex items-center justify-center gap-2 px-3 py-2 bg-slate-900/40 hover:bg-white/5 border border-white/10 text-white text-xs font-bold rounded-lg transition-all"
                        >
                          <Download className="w-3 h-3" />
                          ดาวน์โหลด
                        </button>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                // Empty State
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <QrCode className="w-16 h-16 text-white/20 mb-4" />
                  <p className="text-white/60">ไม่มีข้อมูล QR Code</p>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}

export default QRCodeGenerator
