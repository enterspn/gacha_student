import { useState, useRef } from 'react'
import { X, Download, Upload, FileSpreadsheet } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import * as XLSX from 'xlsx'
import { importStudents } from '../../firebase/services'

const TEMPLATE_HEADERS = ['รหัสประจำตัว', 'ชื่อ', 'ห้อง', 'วันเดือนปีเกิด']
const TEMPLATE_SAMPLE = [
  ['2026001', 'สมชาย ใจดี', '1/1', '01022532'],
  ['2026002', 'สมหญิง รักเรียน', '1/1', '15022532'],
  ['2026003', 'วิชัย เก่งกีฬา', '1/2', '20032532'],
]

/**
 * สร้างไฟล์ Excel template สำหรับนำเข้านักเรียน (เรียงตามห้อง)
 */
function downloadStudentTemplate() {
  const wb = XLSX.utils.book_new()
  const wsData = [TEMPLATE_HEADERS, ...TEMPLATE_SAMPLE]
  const ws = XLSX.utils.aoa_to_sheet(wsData)
  ws['!cols'] = [{ wch: 14 }, { wch: 22 }, { wch: 10 }, { wch: 12 }]
  XLSX.utils.book_append_sheet(wb, ws, 'นักเรียน')
  XLSX.writeFile(wb, 'template-nakrian-namkhaw.xlsx')
}

/**
 * แปลงแถวจาก Excel เป็น array of { studentId, name, classroom, dob }
 */
function sheetToRows(sheet) {
  const data = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '' })
  if (!data.length) return []
  const header = data[0].map((h) => String(h || '').trim().toLowerCase())
  const idCol = header.findIndex((h) => h.includes('รหัส') || h === 'studentid' || h === 'id')
  const nameCol = header.findIndex((h) => h.includes('ชื่อ') || h === 'name')
  const roomCol = header.findIndex((h) => h.includes('ห้อง') || h === 'classroom' || h === 'room')
  const dobCol = header.findIndex((h) => h.includes('วันเดือนปี') || h.includes('เกิด') || h === 'dob' || h === 'password')
  if (idCol < 0) return []
  const rows = []
  for (let i = 1; i < data.length; i++) {
    const row = data[i]
    const studentId = String(row[idCol] ?? '').trim()
    if (!studentId) continue
    rows.push({
      studentId,
      name: nameCol >= 0 ? String(row[nameCol] ?? '').trim() : '',
      classroom: roomCol >= 0 ? String(row[roomCol] ?? '').trim() : '',
      dob: dobCol >= 0 ? String(row[dobCol] ?? '').trim() : '',
    })
  }
  return rows
}

export default function StudentExcelImport({ isOpen, onClose, onSuccess }) {
  const [file, setFile] = useState(null)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const inputRef = useRef(null)

  const handleDownloadTemplate = () => {
    downloadStudentTemplate()
  }

  const handleFileChange = (e) => {
    const f = e.target.files?.[0]
    setFile(f || null)
    setResult(null)
  }

  const handleImport = async () => {
    if (!file) return
    setLoading(true)
    setResult(null)
    try {
      const buf = await file.arrayBuffer()
      const wb = XLSX.read(buf, { type: 'array' })
      const firstSheet = wb.Sheets[wb.SheetNames[0]]
      const rows = sheetToRows(firstSheet)
      if (rows.length === 0) {
        setResult({ created: 0, updated: 0, errors: ['ไม่พบแถวข้อมูล (ต้องมีคอลัมน์รหัสประจำตัว)'] })
        setLoading(false)
        return
      }
      // เรียงตามห้อง แล้วตามรหัส
      rows.sort((a, b) => {
        const roomA = (a.classroom || '').localeCompare(b.classroom || '', 'th')
        if (roomA !== 0) return roomA
        return (a.studentId || '').localeCompare(b.studentId || '', 'th')
      })
      const res = await importStudents(rows)
      setResult(res)
      if (res.errors.length === 0) onSuccess?.()
    } catch (err) {
      setResult({ created: 0, updated: 0, errors: [err.message || 'เกิดข้อผิดพลาด'] })
    } finally {
      setLoading(false)
    }
  }

  const handleClose = () => {
    setFile(null)
    setResult(null)
    if (inputRef.current) inputRef.current.value = ''
    onClose()
  }

  if (!isOpen) return null

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={handleClose}
          className="absolute inset-0 bg-black/80 backdrop-blur-sm"
        />
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="relative w-full max-w-md bg-slate-800 rounded-2xl border border-white/10 shadow-2xl overflow-hidden"
        >
          <div className="p-6 border-b border-white/10 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FileSpreadsheet className="w-6 h-6 text-amber-500" />
              <h2 className="text-xl font-bold text-white">นำเข้านักเรียนจาก Excel</h2>
            </div>
            <button onClick={handleClose} className="p-2 hover:bg-white/10 rounded-lg text-white/60 hover:text-white">
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="p-6 space-y-4">
            <p className="text-white/70 text-sm">
              ดาวน์โหลดเทมเพลต Excel กรอกข้อมูลแล้วอัปโหลดกลับ ระบบจะเรียงตามห้องให้
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleDownloadTemplate}
                className="flex items-center gap-2 px-4 py-3 bg-emerald-500 hover:bg-emerald-400 text-slate-900 font-bold rounded-xl transition-all"
              >
                <Download className="w-5 h-5" />
                ดาวน์โหลดเทมเพลต
              </button>
            </div>
            <div className="border border-white/10 rounded-xl p-4 bg-slate-900/50">
              <label className="block text-white/60 text-sm mb-2">เลือกไฟล์ Excel (.xlsx, .xls)</label>
              <input
                ref={inputRef}
                type="file"
                accept=".xlsx,.xls"
                onChange={handleFileChange}
                className="block w-full text-sm text-white/80 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-amber-500 file:text-slate-900 file:font-bold"
              />
              {file && (
                <p className="mt-2 text-white/50 text-xs">
                  {file.name} ({(file.size / 1024).toFixed(1)} KB)
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={handleImport}
              disabled={!file || loading}
              className="w-full flex items-center justify-center gap-2 py-3 bg-amber-500 hover:bg-amber-400 disabled:opacity-50 disabled:cursor-not-allowed text-slate-900 font-bold rounded-xl transition-all"
            >
              {loading ? (
                <>
                  <span className="w-5 h-5 border-2 border-slate-900/30 border-t-slate-900 rounded-full animate-spin" />
                  กำลังนำเข้า...
                </>
              ) : (
                <>
                  <Upload className="w-5 h-5" />
                  นำเข้าข้อมูล
                </>
              )}
            </button>
            {result && (
              <div className={`p-4 rounded-xl border text-sm ${result.errors.length > 0 ? 'bg-red-500/10 border-red-500/30 text-red-400' : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'}`}>
                <p>สร้างใหม่ {result.created} คน · อัปเดต {result.updated} คน</p>
                {result.errors.length > 0 && (
                  <ul className="mt-2 list-disc list-inside text-red-300">
                    {result.errors.slice(0, 5).map((e, i) => (
                      <li key={i}>{e}</li>
                    ))}
                    {result.errors.length > 5 && <li>... และอีก {result.errors.length - 5} รายการ</li>}
                  </ul>
                )}
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
