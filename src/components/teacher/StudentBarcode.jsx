import { useEffect, useRef } from 'react'
import JsBarcode from 'jsbarcode'

/**
 * แสดงบาร์โค้ดรหัสนักเรียน (สำหรับสแกนเนอร์ยิงใส่ระบบ)
 * ค่าในบาร์โค้ด = studentId เพื่อให้สแกนแล้วได้รหัสมาใส่ช่องล็อกอิน
 */
export default function StudentBarcode({ studentId, width = 2, height = 40, className = '' }) {
  const svgRef = useRef(null)

  useEffect(() => {
    if (!studentId || !svgRef.current) return
    try {
      JsBarcode(svgRef.current, String(studentId), {
        format: 'CODE128',
        width,
        height,
        displayValue: true,
        fontSize: 12,
        margin: 4,
      })
    } catch (e) {
      console.warn('JsBarcode error', e)
    }
  }, [studentId, width, height])

  if (!studentId) return null
  return <svg ref={svgRef} className={className} style={{ minHeight: height, display: 'block' }} />
}
