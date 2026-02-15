import { useState } from 'react'
import { motion } from 'framer-motion'
import QRScanner from '../components/scanner/QRScanner'
import CyberpunkLayout from '../components/layout/CyberpunkLayout'
import { CyberCard, CyberButton, CyberInput } from '../components/ui/CyberComponents'
import { getStudent, getOrCreateStudent, updateStudentPoints } from '../firebase/services'

export default function ScannerPage() {
  const [scannedId, setScannedId] = useState('')
  const [student, setStudent] = useState(null)
  const [pointsToAdd, setPointsToAdd] = useState(50)
  const [status, setStatus] = useState('') // '' | 'success' | 'error'
  const [message, setMessage] = useState('')
  const [scannerKey, setScannerKey] = useState(0)

  const handleScan = async (decodedText) => {
    const id = String(decodedText).trim()
    setScannedId(id)
    setStudent(null)
    setStatus('')
    setMessage('')
    try {
      const s = await getStudent(id)
      if (s) {
        const pts = Math.max(0, Number(pointsToAdd) || 0)
        if (pts > 0) {
          await updateStudentPoints(s.id, pts)
          const newPoints = (s.points ?? 0) + pts
          setStudent({ ...s, points: newPoints })
          setMessage(`เพิ่มคะแนนสำเร็จ: ${s.name} +${pts} (รวม ${newPoints} แต้ม)`)
          setStatus('success')
        } else {
          setStudent(s)
          setMessage(`ตรวจพบนักเรียน: ${s.name} — กรุณากรอกจำนวนคะแนนที่ต้องการให้แล้วสแกนใหม่`)
          setStatus('')
        }
      } else {
        setMessage('ไม่พบข้อมูลนักเรียน ต้องการสร้างข้อมูลใหม่หรือไม่?')
        setStatus('error')
      }
    } catch (e) {
      setMessage(e.message ?? 'ระบบขัดข้อง')
      setStatus('error')
    }
  }

  const handleAddPoints = async () => {
    if (!student || pointsToAdd <= 0) return
    setStatus('')
    setMessage('')
    try {
      await updateStudentPoints(student.id, pointsToAdd)
      setMessage(`เพิ่มแต้มสำเร็จ: +${pointsToAdd}. แต้มทั้งหมด: ${(student.points ?? 0) + pointsToAdd}`)
      setStatus('success')
      setStudent((prev) => (prev ? { ...prev, points: (prev.points ?? 0) + pointsToAdd } : null))
    } catch (e) {
      setMessage(e.message ?? 'การทำรายการล้มเหลว')
      setStatus('error')
    }
  }

  const [newStudentName, setNewStudentName] = useState('')
  const handleCreateAndAddPoints = async () => {
    if (!scannedId.trim() || pointsToAdd <= 0) return
    setStatus('')
    setMessage('')
    try {
      const name = newStudentName.trim() || `นักเรียน-${scannedId}`
      const s = await getOrCreateStudent(scannedId.trim(), name)
      await updateStudentPoints(s.id, pointsToAdd)
      setStudent({ ...s, points: pointsToAdd })
      setMessage(`สร้างข้อมูล "${name}" (${scannedId}) สำเร็จ และเพิ่มแต้ม: +${pointsToAdd}`)
      setStatus('success')
      setNewStudentName('')
    } catch (e) {
      setMessage(e.message ?? 'การสร้างข้อมูลล้มเหลว')
      setStatus('error')
    }
  }

  const handleReset = () => {
    setScannedId('')
    setStudent(null)
    setStatus('')
    setMessage('')
    setScannerKey((k) => k + 1)
  }

  return (
    <CyberpunkLayout>
      <div className="p-3 sm:p-4 pt-16 md:pt-24 pb-8 max-w-xl mx-auto" style={{ paddingTop: 'max(env(safe-area-inset-top), 4rem)' }}>
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8 text-center"
          >
            <h1 className="text-3xl font-display font-bold text-white mb-2 glitch" data-text="ระบบสแกนเนอร์">
              ระบบสแกนเนอร์
            </h1>
            <p className="font-mono text-neon-blue text-xs tracking-widest uppercase">
              // สำหรับครูเท่านั้น
            </p>
          </motion.div>

          <CyberCard className="mb-4 relative overflow-hidden">
            <div className="mb-4 flex flex-wrap items-center gap-3">
              <label className="font-mono text-white/70 text-sm">คะแนนที่จะให้เมื่อสแกน:</label>
              <input
                type="number"
                min="0"
                value={pointsToAdd}
                onChange={(e) => setPointsToAdd(Number(e.target.value) || 0)}
                className="w-24 px-3 py-2 bg-slate-800 border border-white/10 rounded-lg text-white font-mono text-lg"
              />
              <span className="text-white/40 text-sm">แต้ม</span>
            </div>
            <div className="absolute top-0 right-0 p-2 font-mono text-[10px] text-white/30">CAM_01</div>
            <QRScanner key={scannerKey} onScan={handleScan} />
          </CyberCard>

          {message && (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className={`mb-4 p-4 border-l-4 font-mono text-xs ${status === 'success'
                ? 'bg-green-500/10 border-green-500 text-green-400'
                : status === 'error'
                  ? 'bg-red-500/10 border-red-500 text-red-400'
                  : 'bg-neon-blue/10 border-neon-blue text-neon-blue'
                }`}
            >
              {message}
            </motion.div>
          )}

          {student && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <CyberCard className="mb-6 border-green-500/50">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-xl font-display font-bold text-white">{student.name}</h3>
                    <p className="font-mono text-white/50 text-xs">ID: {student.studentId}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-mono text-neon-yellow text-xl font-bold">{student.points ?? 0} PTS</p>
                  </div>
                </div>
                <p className="text-white/60 text-sm mb-4">เพิ่มคะแนนให้คนนี้แล้ว — เปลี่ยนจำนวนด้านบนแล้วสแกนคนถัดไปได้เลย</p>
                <div className="grid gap-4">
                  <div className="flex gap-2 items-center">
                    <CyberInput
                      className="w-24"
                      type="number"
                      min="0"
                      value={pointsToAdd}
                      onChange={(e) => setPointsToAdd(Number(e.target.value) || 0)}
                    />
                    <span className="text-white/40 text-sm">แต้มสำหรับการสแกนครั้งถัดไป</span>
                  </div>
                  <CyberButton onClick={handleAddPoints} variant="primary" className="w-full">
                    ให้คะแนนเพิ่มอีก (คนนี้)
                  </CyberButton>
                  <CyberButton onClick={handleReset} variant="secondary" className="w-full">
                    สแกนคนถัดไป
                  </CyberButton>
                </div>
              </CyberCard>
            </motion.div>
          )}

          {!student && scannedId && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <CyberCard className="mb-6 border-red-500/50">
                <h3 className="text-lg font-display font-bold text-white mb-4">เพิ่มข้อมูลนักเรียนใหม่</h3>

                <div className="space-y-4">
                  <CyberInput
                    label="ชื่อนักเรียน"
                    value={newStudentName}
                    onChange={(e) => setNewStudentName(e.target.value)}
                    placeholder={`เช่น นักเรียน ${scannedId}`}
                  />

                  <div className="flex gap-2 items-end">
                    <CyberInput
                      label="แต้ม"
                      className="w-24"
                      type="number"
                      min="1"
                      value={pointsToAdd}
                      onChange={(e) => setPointsToAdd(Number(e.target.value) || 0)}
                    />
                    <CyberButton onClick={handleCreateAndAddPoints} variant="primary" className="flex-1">
                      สร้างข้อมูล & เพิ่มแต้ม
                    </CyberButton>
                  </div>

                  <CyberButton onClick={handleReset} variant="secondary" className="w-full">
                    ยกเลิก
                  </CyberButton>
                </div>
              </CyberCard>
            </motion.div>
          )}

          <div className="text-center mt-8">
            <div className="flex gap-4 justify-center mt-6 text-sm">
              <a href="/" className="text-amber-400 hover:text-amber-300">
                ← กลับไปแอป (นักเรียน)
              </a>
              <a href="/teacher/dashboard" className="text-emerald-400 hover:text-emerald-300">
                ไปหน้าจัดการ (Dashboard) →
              </a>
            </div>
          </div>
      </div>
    </CyberpunkLayout>
  )
}
