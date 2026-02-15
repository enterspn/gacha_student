import { useState, useRef } from 'react'
import { X, Download, Upload, ImageIcon } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import * as XLSX from 'xlsx'
import { addCharacters } from '../../firebase/services'

const THEMES = { football: 'football', anime: 'anime', famous: 'famous' }
const THEME_MAP = {
  ฟุตบอล: 'football', football: 'football',
  อนิเมะ: 'anime', anime: 'anime',
  'hall of fame': 'famous', famous: 'famous', halloffame: 'famous',
}

const TEMPLATE_HEADERS = ['ชื่อ', 'ความหายาก', 'ธีม', 'รูปURL(ไม่บังคับ)']
const TEMPLATE_SAMPLE = [
  ['นักเตะ A', 3, 'football', ''],
  ['ตัวละคร B', 4, 'anime', ''],
  ['บุคคลมีชื่อ C', 5, 'famous', 'https://example.com/image.jpg'],
]

function downloadCharacterTemplate() {
  const wb = XLSX.utils.book_new()
  const wsData = [TEMPLATE_HEADERS, ...TEMPLATE_SAMPLE]
  const ws = XLSX.utils.aoa_to_sheet(wsData)
  ws['!cols'] = [{ wch: 20 }, { wch: 10 }, { wch: 12 }, { wch: 40 }]
  XLSX.utils.book_append_sheet(wb, ws, 'ตัวละคร')
  XLSX.writeFile(wb, 'template-tualak-karak-namkhaw.xlsx')
}

function sheetToCharacterRows(sheet) {
  const data = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '' })
  if (!data.length) return []
  const header = data[0].map((h) => String(h || '').trim().toLowerCase())
  const nameCol = header.findIndex((h) => h.includes('ชื่อ') || h === 'name')
  const rarityCol = header.findIndex((h) => h.includes('หายาก') || h.includes('rarity') || h === 'ระดับ')
  const themeCol = header.findIndex((h) => h.includes('ธีม') || h === 'theme')
  const urlCol = header.findIndex((h) => h.includes('รูป') || h.includes('url') || h.includes('image'))
  if (nameCol < 0) return []
  const rows = []
  for (let i = 1; i < data.length; i++) {
    const row = data[i]
    const name = String(row[nameCol] ?? '').trim()
    if (!name) continue
    let rarity = 3
    if (rarityCol >= 0) {
      const r = row[rarityCol]
      rarity = typeof r === 'number' ? Math.min(5, Math.max(3, r)) : parseInt(r, 10) || 3
    }
    let theme = 'football'
    if (themeCol >= 0) {
      const t = String(row[themeCol] ?? '').trim().toLowerCase()
      theme = THEME_MAP[t] || THEMES[t] || 'football'
    }
    const imageUrl = urlCol >= 0 ? String(row[urlCol] ?? '').trim() : ''
    rows.push({ name, rarity, theme, imageUrl })
  }
  return rows
}

export default function CharacterExcelImport({ isOpen, onClose, onSuccess }) {
  const [file, setFile] = useState(null)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const inputRef = useRef(null)

  const handleDownloadTemplate = () => {
    downloadCharacterTemplate()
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
      const rows = sheetToCharacterRows(firstSheet)
      if (rows.length === 0) {
        setResult({ ok: 0, errors: ['ไม่พบแถวข้อมูล (ต้องมีคอลัมน์ชื่อ)'] })
        setLoading(false)
        return
      }
      await addCharacters(rows)
      setResult({ ok: rows.length, errors: [] })
      onSuccess?.()
    } catch (err) {
      const msg = err?.message || 'เกิดข้อผิดพลาด'
      const isPerm = msg.includes('permission') || msg.includes('Permission')
      setResult({
        ok: 0,
        errors: [isPerm ? 'ไม่มีสิทธิ์เขียน Firestore — กรุณา deploy: firebase deploy --only firestore:rules' : msg],
      })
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
              <ImageIcon className="w-6 h-6 text-purple-500" />
              <h2 className="text-xl font-bold text-white">นำเข้าตัวละครจาก Excel</h2>
            </div>
            <button onClick={handleClose} className="p-2 hover:bg-white/10 rounded-lg text-white/60 hover:text-white">
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="p-6 space-y-4">
            <p className="text-white/70 text-sm">
              ดาวน์โหลดเทมเพลต กรอกชื่อ/ความหายาก/ธีม (football, anime, famous) รูปใส่ทีหลังได้ — แก้ไขจากตารางตัวละคร
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleDownloadTemplate}
                className="flex items-center gap-2 px-4 py-3 bg-purple-500 hover:bg-purple-400 text-white font-bold rounded-xl transition-all"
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
                className="block w-full text-sm text-white/80 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-purple-500 file:text-white file:font-bold"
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
                  นำเข้าตัวละคร
                </>
              )}
            </button>
            {result && (
              <div
                className={`p-4 rounded-xl border text-sm ${
                  result.errors?.length ? 'bg-red-500/10 border-red-500/30 text-red-400' : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                }`}
              >
                {result.ok > 0 && <p>นำเข้าตัวละคร {result.ok} ตัวเรียบร้อย — แก้ไขใส่รูปได้จากตาราง</p>}
                {result.errors?.length > 0 && (
                  <ul className="mt-2 list-disc list-inside text-red-300">
                    {result.errors.map((e, i) => (
                      <li key={i}>{e}</li>
                    ))}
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
