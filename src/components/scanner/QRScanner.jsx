import { useEffect, useRef, useState } from 'react'
import { Html5QrcodeScanner } from 'html5-qrcode'
import { Search, Clock, Zap, Layers } from 'lucide-react'

const CONTAINER_ID = 'qr-reader'

/**
 * Enhanced QR Scanner with template selection, recent scans, manual search, and batch mode
 * @param {{
 *   onScan: (decodedText: string) => void,
 *   onError?: (err: string) => void,
 *   templates?: Array<{id: string, name: string, nameEn: string, pointValue: number, icon: string}>,
 *   onTemplateSelect?: (template: any) => void,
 *   recentScans?: Array<{studentId: string, name: string, timestamp: number}>,
 *   batchMode?: boolean
 * }} props
 */
export default function QRScanner({ 
  onScan, 
  onError, 
  templates, 
  onTemplateSelect,
  recentScans,
  batchMode = false
}) {
  const onScanRef = useRef(onScan)
  const onErrorRef = useRef(onError)
  const scannerRef = useRef(null)
  
  const [selectedTemplate, setSelectedTemplate] = useState(null)
  const [manualId, setManualId] = useState('')

  onScanRef.current = onScan
  onErrorRef.current = onError

  useEffect(() => {
    const el = document.getElementById(CONTAINER_ID)
    if (!el) return

    const scanner = new Html5QrcodeScanner(
      CONTAINER_ID,
      {
        fps: 10,
        qrbox: { width: 250, height: 250 },
        aspectRatio: 1,
      },
      false
    )

    scannerRef.current = scanner

    scanner.render(
      (decodedText) => {
        onScanRef.current?.(decodedText)
        // In batch mode, don't clear the scanner after each scan
        if (!batchMode) {
          scanner.clear().catch(() => {})
        }
      },
      (err) => onErrorRef.current?.(err) || console.warn(err)
    )

    return () => {
      scanner.clear().catch(() => {})
    }
  }, [batchMode])

  const handleTemplateChange = (e) => {
    const templateId = e.target.value
    if (!templateId) {
      setSelectedTemplate(null)
      onTemplateSelect?.(null)
      return
    }
    const template = templates?.find(t => t.id === templateId)
    if (template) {
      setSelectedTemplate(template)
      onTemplateSelect?.(template)
    }
  }

  const handleManualSearch = (e) => {
    e.preventDefault()
    if (manualId.trim()) {
      onScanRef.current?.(manualId.trim())
      setManualId('')
    }
  }

  const formatTimeAgo = (timestamp) => {
    const seconds = Math.floor((Date.now() - timestamp) / 1000)
    if (seconds < 60) return `${seconds}s ago`
    const minutes = Math.floor(seconds / 60)
    if (minutes < 60) return `${minutes}m ago`
    const hours = Math.floor(minutes / 60)
    return `${hours}h ago`
  }

  return (
    <div className="space-y-6">
      {/* Template Quick-Select Dropdown */}
      {templates && templates.length > 0 && (
        <div className="bg-slate-900/40 rounded-2xl border border-white/5 p-4">
          <label className="block text-xs text-white/60 mb-2 uppercase tracking-wider flex items-center gap-2">
            <Zap className="w-4 h-4" />
            Quick Template
          </label>
          <select
            value={selectedTemplate?.id || ''}
            onChange={handleTemplateChange}
            className="w-full px-4 py-3 bg-slate-800 border border-white/10 rounded-xl text-sm focus:outline-none focus:border-amber-500/50 transition-all"
          >
            <option value="">No template selected</option>
            {templates.map(template => (
              <option key={template.id} value={template.id}>
                {template.icon} {template.name || template.nameEn} ({template.pointValue > 0 ? '+' : ''}{template.pointValue} pts)
              </option>
            ))}
          </select>
          {selectedTemplate && (
            <div className="mt-3 p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl">
              <p className="text-xs text-emerald-400 font-bold">
                Selected: {selectedTemplate.icon} {selectedTemplate.name || selectedTemplate.nameEn} 
                <span className="ml-2 text-emerald-300">({selectedTemplate.pointValue > 0 ? '+' : ''}{selectedTemplate.pointValue} points)</span>
              </p>
            </div>
          )}
        </div>
      )}

      {/* Batch Mode Indicator */}
      {batchMode && (
        <div className="bg-blue-500/10 border border-blue-500/20 rounded-2xl p-4 flex items-center gap-3">
          <Layers className="w-5 h-5 text-blue-400" />
          <div>
            <p className="text-sm font-bold text-blue-400">Batch Mode Active</p>
            <p className="text-xs text-white/40">Scanner will remain active after each scan</p>
          </div>
        </div>
      )}

      {/* QR Scanner Container */}
      <div className="bg-slate-900/40 rounded-2xl border border-white/5 p-4 overflow-hidden">
        <div id={CONTAINER_ID} className="w-full max-w-md mx-auto" />
      </div>

      {/* Manual Search Fallback */}
      <div className="bg-slate-900/40 rounded-2xl border border-white/5 p-4">
        <label className="block text-xs text-white/60 mb-2 uppercase tracking-wider flex items-center gap-2">
          <Search className="w-4 h-4" />
          Manual Student ID Entry
        </label>
        <form onSubmit={handleManualSearch} className="flex gap-2">
          <input
            type="text"
            value={manualId}
            onChange={(e) => setManualId(e.target.value)}
            placeholder="Enter student ID..."
            className="flex-1 px-4 py-3 bg-slate-800 border border-white/10 rounded-xl text-sm focus:outline-none focus:border-amber-500/50 transition-all"
          />
          <button
            type="submit"
            className="px-6 py-3 bg-amber-500 hover:bg-amber-400 text-slate-900 rounded-xl font-bold text-sm transition-all flex items-center gap-2"
          >
            <Search className="w-4 h-4" />
            Search
          </button>
        </form>
      </div>

      {/* Recent Scans History */}
      {recentScans && recentScans.length > 0 && (
        <div className="bg-slate-900/40 rounded-2xl border border-white/5 p-4">
          <label className="block text-xs text-white/60 mb-3 uppercase tracking-wider flex items-center gap-2">
            <Clock className="w-4 h-4" />
            Recent Scans
          </label>
          <div className="space-y-2">
            {recentScans.slice(0, 5).map((scan, idx) => (
              <div
                key={`${scan.studentId}-${scan.timestamp}-${idx}`}
                className="flex items-center justify-between p-3 bg-slate-800/50 rounded-xl border border-white/5 hover:border-amber-500/20 transition-all"
              >
                <div>
                  <p className="text-sm font-bold text-white">{scan.name}</p>
                  <p className="text-xs text-white/40 font-mono">{scan.studentId}</p>
                </div>
                <span className="text-xs text-white/30">{formatTimeAgo(scan.timestamp)}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
