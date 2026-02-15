import { useRef } from 'react'
import { X, Printer } from 'lucide-react'
import { motion } from 'framer-motion'
import JsBarcode from 'jsbarcode'
import StudentBarcode from './StudentBarcode'

/**
 * สร้าง SVG บาร์โค้ดเป็น string สำหรับใส่ในหน้าพิมพ์
 */
function getBarcodeSvgString(studentId, width = 1.5, height = 36) {
  try {
    const svg = document.createElement('svg')
    JsBarcode(svg, String(studentId), {
      format: 'CODE128',
      width,
      height,
      displayValue: true,
      fontSize: 12,
      margin: 4,
    })
    return svg.outerHTML
  } catch (e) {
    return ''
  }
}

/**
 * โมดัลแสดงบาร์โค้ดของนักเรียนหลายคน — กดพิมพ์จะเปิดหน้าต่างใหม่ที่มีเฉพาะบาร์โค้ดแล้วสั่งพิมพ์
 */
export default function BarcodePrintModal({ isOpen, onClose, students = [] }) {
  const printAreaRef = useRef(null)

  const handlePrint = () => {
    if (students.length === 0) return
    const cards = students.map((s) => {
      const name = (s.name || '').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      const id = (s.studentId || s.id || '').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      const svgStr = getBarcodeSvgString(s.studentId || s.id)
      return `
        <div class="card" style="break-inside:avoid; border:1px solid #333; padding:12px; text-align:center; background:#fff; color:#000;">
          <div style="font-weight:bold; font-size:14px; margin-bottom:4px;">${name}</div>
          <div style="font-size:10px; color:#333; font-family:monospace; margin-bottom:8px;">${id}</div>
          <div style="display:flex; justify-content:center;">${svgStr}</div>
        </div>
      `
    }).join('')
    const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>บาร์โค้ดนักเรียน</title>
      <style>
        body { margin:16px; font-family:sans-serif; background:#fff; color:#000; }
        .grid { display:grid; grid-template-columns: repeat(4, 1fr); gap:16px; }
        @media print { body { margin:12px; } .grid { gap:12px; } }
        svg { display:block; max-width:100%; }
      </style></head><body>
      <div class="grid">${cards}</div>
      <script>window.onload=function(){ setTimeout(function(){ window.print(); }, 400); };<\/script>
      </body></html>`
    const w = window.open('', '_blank', 'width=900,height=700')
    if (!w) {
      alert('กรุณาอนุญาตป๊อปอัปสำหรับหน้าพิมพ์')
      return
    }
    w.document.write(html)
    w.document.close()
  }

  if (!isOpen) return null

  return (
    <>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm print:hidden"
      />
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none print:hidden"
      >
        <div className="relative w-full max-w-4xl max-h-[90vh] overflow-hidden bg-slate-800 rounded-2xl border border-white/10 shadow-2xl pointer-events-auto">
          <div className="p-4 border-b border-white/10 flex items-center justify-between print:hidden">
            <h2 className="text-lg font-bold text-white">บาร์โค้ดนักเรียน (สำหรับสแกนเนอร์)</h2>
            <div className="flex gap-2">
              <button
                onClick={handlePrint}
                className="flex items-center gap-2 px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-900 font-bold rounded-xl"
              >
                <Printer className="w-5 h-5" />
                พิมพ์
              </button>
              <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-lg text-white/60">
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>
          <div id="barcode-print-root" ref={printAreaRef} className="p-4 overflow-y-auto max-h-[calc(90vh-80px)] bg-slate-800">
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 print:grid-cols-4">
              {students.map((s) => (
                <div
                  key={s.id}
                  className="barcode-card border border-white/10 rounded-xl p-4 bg-slate-900/50 text-center break-inside-avoid"
                >
                  <div className="barcode-name font-bold text-white text-sm mb-2 truncate" title={s.name}>
                    {s.name}
                  </div>
                  <div className="barcode-id text-[10px] text-white/50 font-mono mb-2">{s.studentId}</div>
                  <div className="flex justify-center">
                    <StudentBarcode studentId={s.studentId} width={1.5} height={36} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </motion.div>
    </>
  )
}
