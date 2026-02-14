import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
    getAllStudents, updateStudentPoints, deleteStudent, getOrCreateStudent,
    getAllCharacters, addCharacter, updateCharacter, deleteCharacter,
    getActiveBanners, createBanner, updateBanner, deleteBanner, toggleBannerActive,
    // New Phase 4 imports
    getPointTemplates, createPointTemplate, updatePointTemplate, deletePointTemplate,
    getBehaviorCategories, getClassAnalytics, exportClassReport,
    getClassrooms, getStudentsByClassroom
} from '../firebase/services'
import {
    Search, Trash2, Plus, RefreshCw, QrCode, Monitor, X,
    Users, Shield, Flame, Image as ImageIcon, CheckCircle2,
    Sparkles, Clock, Edit, Power, Save, XCircle,
    // New icons
    BarChart3, FileText, Activity, Settings, Award, Download
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

// New Phase 4 components
import ClassroomSelector from '../components/teacher/ClassroomSelector'
import StudentTable from '../components/teacher/StudentTable'
import BulkPointsModal from '../components/teacher/BulkPointsModal'
import BehaviorModal from '../components/teacher/BehaviorModal'
import StudentDetailModal from '../components/teacher/StudentDetailModal'
import QRCodeGenerator from '../components/teacher/QRCodeGenerator'
import PointTemplateCard from '../components/teacher/PointTemplateCard'
import ClassAnalyticsCard from '../components/teacher/ClassAnalyticsCard'
import PointsTrendChart from '../components/teacher/PointsTrendChart'

export default function TeacherDashboard() {
    const { user } = useAuth()
    const [activeTab, setActiveTab] = useState('students')
    const [students, setStudents] = useState([])
    const [characters, setCharacters] = useState([])
    const [banners, setBanners] = useState([])
    const [loading, setLoading] = useState(true)
    const [searchTerm, setSearchTerm] = useState('')
    const [selectedStudentQr, setSelectedStudentQr] = useState(null)
    const navigate = useNavigate()

    // Form states
    const [newStudentId, setNewStudentId] = useState('')
    const [newStudentName, setNewStudentName] = useState('')

    const [newCharName, setNewCharName] = useState('')
    const [newCharRarity, setNewCharRarity] = useState(3)
    const [newCharTheme, setNewCharTheme] = useState('football')
    const [newCharUrl, setNewCharUrl] = useState('')

    // Edit character modal
    const [editingCharacter, setEditingCharacter] = useState(null)
    const [editCharForm, setEditCharForm] = useState({ name: '', rarity: 3, theme: 'football', imageUrl: '' })

    // Banner form states
    const [showBannerForm, setShowBannerForm] = useState(false)
    const [editingBanner, setEditingBanner] = useState(null)
    const [bannerForm, setBannerForm] = useState({
        name: '',
        description: '',
        imageUrl: '',
        theme: 'football',
        type: 'standard',
        startDate: '',
        endDate: '',
        featuredCharacterIds: [],
        rateUpPercent: 50,
        costSingle: 160,
        costTen: 1600,
        active: true,
        sortOrder: 0,
        style: {
            emoji: '⚽',
            bgGradient: 'from-green-900/80 to-green-500/20',
            borderColor: 'border-green-500',
            glowEffect: 'shadow-[0_0_20px_rgba(34,197,94,0.4)]',
            accentColor: 'text-green-400',
        }
    })

    // Phase 4 state
    const [selectedClassroom, setSelectedClassroom] = useState('all')
    const [classrooms, setClassrooms] = useState([])
    const [filteredStudents, setFilteredStudents] = useState([])
    const [selectedStudentIds, setSelectedStudentIds] = useState(new Set())
    const [templates, setTemplates] = useState([])
    const [behaviorCategories, setBehaviorCategories] = useState([])
    const [classAnalytics, setClassAnalytics] = useState(null)
    const [analyticsTimeRange, setAnalyticsTimeRange] = useState('all')
    const [analyticsLoading, setAnalyticsLoading] = useState(false)

    // Modal states
    const [showBulkPointsModal, setShowBulkPointsModal] = useState(false)
    const [showBehaviorModal, setShowBehaviorModal] = useState(false)
    const [showStudentDetail, setShowStudentDetail] = useState(null) // student object or null
    const [showQRGenerator, setShowQRGenerator] = useState(null) // { student?, classroom? } or null

    // Template form
    const [showTemplateForm, setShowTemplateForm] = useState(false)
    const [editingTemplate, setEditingTemplate] = useState(null)
    const [templateForm, setTemplateForm] = useState({
        name: '', nameEn: '', pointValue: 0, category: 'positive',
        description: '', icon: '📝', color: '#10b981'
    })

    useEffect(() => {
        if (!user || user.studentId !== 'T001') {
            navigate('/')
            return
        }
        loadData()
    }, [user, navigate])

    const loadData = async () => {
        setLoading(true)
        try {
            const [sData, cData, bData, clsData, tplData, catData] = await Promise.all([
                getAllStudents(),
                getAllCharacters(),
                getActiveBanners(),
                getClassrooms(),
                getPointTemplates(),
                getBehaviorCategories()
            ])
            sData.sort((a, b) => (b.points || 0) - (a.points || 0))
            setStudents(sData)
            setCharacters(cData)
            setBanners(bData)
            setClassrooms(clsData)
            setTemplates(tplData)
            setBehaviorCategories(catData)
        } catch (error) {
            console.error('Error loading data:', error)
        } finally {
            setLoading(false)
        }
    }

    // Classroom filtering effect
    useEffect(() => {
        if (selectedClassroom === 'all') {
            const filtered = students.filter(s =>
                s.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                s.studentId?.includes(searchTerm)
            )
            setFilteredStudents(filtered)
        } else {
            const filtered = students.filter(s =>
                s.classroom === selectedClassroom &&
                (s.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                    s.studentId?.includes(searchTerm))
            )
            setFilteredStudents(filtered)
        }
    }, [students, selectedClassroom, searchTerm])

    // Analytics loading
    useEffect(() => {
        if (activeTab === 'analytics' && selectedClassroom && selectedClassroom !== 'all') {
            loadAnalytics()
        }
    }, [activeTab, selectedClassroom, analyticsTimeRange])

    const loadAnalytics = async () => {
        if (!selectedClassroom || selectedClassroom === 'all') return
        setAnalyticsLoading(true)
        try {
            const data = await getClassAnalytics(selectedClassroom, analyticsTimeRange)
            setClassAnalytics(data)
        } catch (error) {
            console.error('Error loading analytics:', error)
        } finally {
            setAnalyticsLoading(false)
        }
    }

    const handleDeleteStudent = async (docId, name) => {
        if (!window.confirm(`ลบนักเรียน "${name}"?`)) return
        try {
            await deleteStudent(docId)
            setStudents(prev => prev.filter(s => s.id !== docId))
        } catch (error) { alert(error.message) }
    }

    const handleDeleteChar = async (docId, name) => {
        if (!window.confirm(`ลบตัวละคร "${name}"?`)) return
        try {
            await deleteCharacter(docId)
            setCharacters(prev => prev.filter(c => c.id !== docId))
        } catch (error) { alert(error.message) }
    }

    const handleQuickAddPoints = async (docId, currentPoints, amount) => {
        try {
            await updateStudentPoints(docId, amount)
            setStudents(prev => prev.map(s => s.id === docId ? { ...s, points: Math.max(0, (s.points || 0) + amount) } : s))
        } catch (error) { console.error(error) }
    }

    const handleQuickPoints = async (studentDocId, amount) => {
        try {
            await updateStudentPoints(studentDocId, amount)
            setStudents(prev => prev.map(s =>
                s.id === studentDocId ? { ...s, points: Math.max(0, (s.points || 0) + amount) } : s
            ))
        } catch (error) { console.error(error) }
    }

    const handleBulkSuccess = (results) => {
        loadData() // Refresh all data
        setSelectedStudentIds(new Set())
    }

    const handleExportReport = async (format) => {
        if (!selectedClassroom || selectedClassroom === 'all') {
            alert('โปรดเลือกห้องเรียนที่ต้องการส่งออกข้อมูล')
            return
        }
        try {
            const report = await exportClassReport(selectedClassroom, format)
            const blob = new Blob([report], { type: format === 'csv' ? 'text/csv' : 'application/json' })
            const url = URL.createObjectURL(blob)
            const a = document.createElement('a')
            a.href = url
            a.download = `report-${selectedClassroom}-${new Date().toISOString().slice(0, 10)}.${format}`
            a.click()
            URL.revokeObjectURL(url)
        } catch (error) { alert('การส่งออกข้อมูลล้มเหลว: ' + error.message) }
    }

    const handleCreateTemplate = async (e) => {
        e.preventDefault()
        try {
            const newTemplate = await createPointTemplate(templateForm)
            setTemplates(prev => [...prev, newTemplate])
            setShowTemplateForm(false)
            resetTemplateForm()
        } catch (error) { alert(error.message) }
    }

    const handleUpdateTemplate = async (e) => {
        e.preventDefault()
        if (!editingTemplate) return
        try {
            await updatePointTemplate(editingTemplate.id, templateForm)
            setTemplates(prev => prev.map(t => t.id === editingTemplate.id ? { ...t, ...templateForm } : t))
            setShowTemplateForm(false)
            resetTemplateForm()
        } catch (error) { alert(error.message) }
    }

    const handleDeleteTemplate = async (templateId) => {
        if (!window.confirm('ลบแม่แบบนี้หรือไม่?')) return
        try {
            await deletePointTemplate(templateId)
            setTemplates(prev => prev.filter(t => t.id !== templateId))
        } catch (error) { alert(error.message) }
    }

    const resetTemplateForm = () => {
        setEditingTemplate(null)
        setTemplateForm({ name: '', nameEn: '', pointValue: 0, category: 'positive', description: '', icon: '📝', color: '#10b981' })
    }

    const startEditTemplate = (template) => {
        setEditingTemplate(template)
        setTemplateForm({
            name: template.name || '',
            nameEn: template.nameEn || '',
            pointValue: template.pointValue || 0,
            category: template.category || 'positive',
            description: template.description || '',
            icon: template.icon || '📝',
            color: template.color || '#10b981'
        })
        setShowTemplateForm(true)
    }

    const handleAddStudent = async (e) => {
        e.preventDefault()
        try {
            await getOrCreateStudent(newStudentId.trim(), newStudentName.trim() || `นักเรียน ${newStudentId}`)
            setNewStudentId(''); setNewStudentName('')
            loadData()
        } catch (error) { alert(error.message) }
    }

    const handleAddCharacter = async (e) => {
        e.preventDefault()
        try {
            await addCharacter({
                name: newCharName,
                rarity: Number(newCharRarity),
                theme: newCharTheme,
                imageUrl: newCharUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${newCharName}`
            })
            setNewCharName(''); setNewCharUrl('')
            loadData()
        } catch (error) { alert(error.message) }
    }

    const startEditCharacter = (c) => {
        setEditingCharacter(c)
        setEditCharForm({
            name: c.name,
            rarity: Number(c.rarity) || 3,
            theme: c.theme || 'football',
            imageUrl: c.imageUrl || ''
        })
    }

    const resetEditChar = () => {
        setEditingCharacter(null)
        setEditCharForm({ name: '', rarity: 3, theme: 'football', imageUrl: '' })
    }

    const handleUpdateCharacter = async (e) => {
        e.preventDefault()
        if (!editingCharacter) return
        try {
            await updateCharacter(editingCharacter.id, {
                name: editCharForm.name,
                rarity: Number(editCharForm.rarity),
                theme: editCharForm.theme,
                imageUrl: editCharForm.imageUrl || ''
            })
            resetEditChar()
            loadData()
        } catch (error) { alert(error.message) }
    }

    // Banner CRUD handlers
    const handleCreateBanner = async (e) => {
        e.preventDefault()
        try {
            await createBanner(bannerForm)
            resetBannerForm()
            loadData()
        } catch (error) { alert(error.message) }
    }

    const handleUpdateBanner = async (e) => {
        e.preventDefault()
        if (!editingBanner) return
        try {
            await updateBanner(editingBanner.id, bannerForm)
            resetBannerForm()
            loadData()
        } catch (error) { alert(error.message) }
    }

    const handleDeleteBanner = async (bannerId, name) => {
        if (!window.confirm(`ลบแบนเนอร์ "${name}" หรือไม่?`)) return
        try {
            await deleteBanner(bannerId)
            setBanners(prev => prev.filter(b => b.id !== bannerId))
        } catch (error) { alert(error.message) }
    }

    const handleToggleBannerActive = async (bannerId, currentActive) => {
        try {
            await toggleBannerActive(bannerId, !currentActive)
            setBanners(prev => prev.map(b => b.id === bannerId ? { ...b, active: !currentActive } : b))
        } catch (error) { alert(error.message) }
    }

    const startEditBanner = (banner) => {
        setEditingBanner(banner)
        setBannerForm({
            name: banner.name,
            description: banner.description || '',
            imageUrl: banner.imageUrl || '',
            theme: banner.theme,
            type: banner.type,
            startDate: banner.startDate || '',
            endDate: banner.endDate || '',
            featuredCharacterIds: banner.featuredCharacterIds || [],
            rateUpPercent: banner.rateUpPercent || 50,
            costSingle: banner.costSingle || 160,
            costTen: banner.costTen || 1600,
            active: banner.active,
            sortOrder: banner.sortOrder || 0,
            style: banner.style || {}
        })
        setShowBannerForm(true)
    }

    const resetBannerForm = () => {
        setShowBannerForm(false)
        setEditingBanner(null)
        setBannerForm({
            name: '',
            description: '',
            imageUrl: '',
            theme: 'football',
            type: 'standard',
            startDate: '',
            endDate: '',
            featuredCharacterIds: [],
            rateUpPercent: 50,
            costSingle: 160,
            costTen: 1600,
            active: true,
            sortOrder: 0,
            style: {
                emoji: '⚽',
                bgGradient: 'from-green-900/80 to-green-500/20',
                borderColor: 'border-green-500',
                glowEffect: 'shadow-[0_0_20px_rgba(34,197,94,0.4)]',
                accentColor: 'text-green-400',
            }
        })
    }

    const toggleFeaturedChar = (charId) => {
        setBannerForm(prev => ({
            ...prev,
            featuredCharacterIds: prev.featuredCharacterIds.includes(charId)
                ? prev.featuredCharacterIds.filter(id => id !== charId)
                : [...prev.featuredCharacterIds, charId]
        }))
    }

    const filteredCharacters = characters.filter(c =>
        c.name.toLowerCase().includes(searchTerm.toLowerCase()) || c.theme.includes(searchTerm)
    )

    const filteredBanners = banners.filter(b =>
        b.name.toLowerCase().includes(searchTerm.toLowerCase()) || b.theme.includes(searchTerm)
    )

    const generateQR = (studentId, name) => {
        const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${studentId}`
        setSelectedStudentQr({ url: qrUrl, name, id: studentId })
    }

    const tabs = [
        { id: 'students', label: 'นักเรียน', icon: Users },
        { id: 'characters', label: 'ตัวละคร', icon: Flame },
        { id: 'banners', label: 'แบนเนอร์', icon: Sparkles },
        { id: 'analytics', label: 'วิเคราะห์', icon: BarChart3 },
        { id: 'templates', label: 'แม่แบบ', icon: FileText },
        { id: 'behavior', label: 'พฤติกรรม', icon: Activity },
    ]

    const tabTitles = {
        students: 'จัดการข้อมูลนักเรียน',
        characters: 'ฐานข้อมูลตัวละคร',
        banners: 'จัดการกิจกรรมสุ่ม (Banner)',
        analytics: 'วิเคราะห์ข้อมูลรายห้อง',
        templates: 'แม่แบบการให้แต้ม',
        behavior: 'ติดตามพฤติกรรมนักเรียน'
    }

    if (!user || user.studentId !== 'T001') return null

    return (
        <div className="min-h-screen bg-[#050510] text-white font-sans selection:bg-amber-500/30">
            {/* QR Modal */}
            <AnimatePresence>
                {selectedStudentQr && (
                    <motion.div
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md p-4"
                        onClick={() => setSelectedStudentQr(null)}
                    >
                        <motion.div
                            initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }}
                            className="bg-slate-900 p-8 rounded-3xl border border-amber-500/30 max-w-sm w-full text-center relative shadow-[0_0_50px_rgba(245,158,11,0.2)]"
                            onClick={e => e.stopPropagation()}
                        >
                            <button onClick={() => setSelectedStudentQr(null)} className="absolute top-4 right-4 text-white/40 hover:text-white transition-colors">
                                <X className="w-6 h-6" />
                            </button>
                            <div className="mb-6">
                                <span className="px-3 py-1 bg-amber-500/10 text-amber-500 text-[10px] font-mono tracking-widest uppercase rounded-full border border-amber-500/20">รหัสนักเรียน (Token)</span>
                            </div>
                            <h3 className="text-2xl font-bold mb-1">{selectedStudentQr.name}</h3>
                            <p className="font-mono text-amber-500/60 text-sm mb-8 tracking-tighter">{selectedStudentQr.id}</p>
                            <div className="bg-white p-6 rounded-2xl inline-block mb-8 shadow-inner">
                                <img src={selectedStudentQr.url} alt="QR" className="w-48 h-48" />
                            </div>
                            <p className="text-white/40 text-[11px] leading-relaxed uppercase tracking-wider">
                                สแกนด้วยเครื่องสแกนพกพา<br />เพื่อมอบแต้มสะสม
                            </p>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Edit Character Modal */}
            <AnimatePresence>
                {editingCharacter && (
                    <motion.div
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md p-4 overflow-y-auto"
                        onClick={resetEditChar}
                    >
                        <motion.div
                            initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }}
                            className="bg-slate-900 p-8 rounded-3xl border border-amber-500/30 max-w-md w-full relative shadow-[0_0_50px_rgba(245,158,11,0.2)] my-8"
                            onClick={e => e.stopPropagation()}
                        >
                            <button onClick={resetEditChar} className="absolute top-4 right-4 text-white/40 hover:text-white transition-colors">
                                <X className="w-6 h-6" />
                            </button>
                            <h3 className="text-2xl font-bold mb-6">แก้ไขตัวละคร</h3>
                            <form onSubmit={handleUpdateCharacter} className="space-y-4">
                                <div>
                                    <label className="block text-xs text-white/60 mb-1 uppercase tracking-wider">ชื่อตัวละคร</label>
                                    <input
                                        type="text"
                                        value={editCharForm.name}
                                        onChange={e => setEditCharForm(prev => ({ ...prev, name: e.target.value }))}
                                        className="w-full px-3 py-2 bg-slate-800 border border-white/10 rounded text-sm focus:outline-none focus:border-amber-500/50"
                                        required
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-xs text-white/60 mb-1 uppercase tracking-wider">ความหายาก</label>
                                        <select
                                            value={editCharForm.rarity}
                                            onChange={e => setEditCharForm(prev => ({ ...prev, rarity: Number(e.target.value) }))}
                                            className="w-full px-3 py-2 bg-slate-800 border border-white/10 rounded text-sm focus:outline-none focus:border-amber-500/50"
                                        >
                                            <option value="3">3 ★</option>
                                            <option value="4">4 ★</option>
                                            <option value="5">5 ★</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-xs text-white/60 mb-1 uppercase tracking-wider">ธีม</label>
                                        <select
                                            value={editCharForm.theme}
                                            onChange={e => setEditCharForm(prev => ({ ...prev, theme: e.target.value }))}
                                            className="w-full px-3 py-2 bg-slate-800 border border-white/10 rounded text-sm focus:outline-none focus:border-amber-500/50"
                                        >
                                            <option value="football">ฟุตบอล</option>
                                            <option value="anime">อนิเมะ</option>
                                            <option value="famous">Hall of Fame</option>
                                        </select>
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-xs text-white/60 mb-1 uppercase tracking-wider">URL รูป</label>
                                    <input
                                        type="url"
                                        placeholder="ไม่ใส่ใช้รูปเดิม"
                                        value={editCharForm.imageUrl}
                                        onChange={e => setEditCharForm(prev => ({ ...prev, imageUrl: e.target.value }))}
                                        className="w-full px-3 py-2 bg-slate-800 border border-white/10 rounded text-sm focus:outline-none focus:border-amber-500/50"
                                    />
                                </div>
                                <div className="flex gap-3 pt-4">
                                    <button type="button" onClick={resetEditChar} className="px-6 py-3 bg-slate-800 hover:bg-slate-700 text-white rounded-xl font-bold transition-all">
                                        ยกเลิก
                                    </button>
                                    <button type="submit" className="px-6 py-3 bg-amber-500 hover:bg-amber-400 text-slate-900 rounded-xl font-bold transition-all">
                                        บันทึก
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Banner Form Modal */}
            <AnimatePresence>
                {showBannerForm && (
                    <motion.div
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md p-4 overflow-y-auto"
                        onClick={() => resetBannerForm()}
                    >
                        <motion.div
                            initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }}
                            className="bg-slate-900 p-8 rounded-3xl border border-amber-500/30 max-w-2xl w-full relative shadow-[0_0_50px_rgba(245,158,11,0.2)] my-8"
                            onClick={e => e.stopPropagation()}
                        >
                            <button onClick={resetBannerForm} className="absolute top-4 right-4 text-white/40 hover:text-white transition-colors">
                                <X className="w-6 h-6" />
                            </button>
                            <h3 className="text-2xl font-bold mb-6">{editingBanner ? 'แก้ไขแบนเนอร์' : 'สร้างแบนเนอร์ใหม่'}</h3>

                            <form onSubmit={editingBanner ? handleUpdateBanner : handleCreateBanner} className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-xs text-white/60 mb-1 uppercase tracking-wider">ชื่อแบนเนอร์</label>
                                        <input
                                            type="text"
                                            value={bannerForm.name}
                                            onChange={e => setBannerForm({ ...bannerForm, name: e.target.value })}
                                            required
                                            className="w-full px-3 py-2 bg-slate-800 border border-white/10 rounded text-sm focus:outline-none focus:border-amber-500/50"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs text-white/60 mb-1 uppercase tracking-wider">ธีม</label>
                                        <select
                                            value={bannerForm.theme}
                                            onChange={e => setBannerForm({ ...bannerForm, theme: e.target.value })}
                                            className="w-full px-3 py-2 bg-slate-800 border border-white/10 rounded text-sm focus:outline-none focus:border-amber-500/50"
                                        >
                                            <option value="football">ฟุตบอล</option>
                                            <option value="anime">อนิเมะ</option>
                                            <option value="famous">Hall of Fame</option>
                                            <option value="custom">กำหนดเอง</option>
                                        </select>
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-xs text-white/60 mb-1 uppercase tracking-wider">คำอธิบาย</label>
                                    <input
                                        type="text"
                                        value={bannerForm.description}
                                        onChange={e => setBannerForm({ ...bannerForm, description: e.target.value })}
                                        className="w-full px-3 py-2 bg-slate-800 border border-white/10 rounded text-sm focus:outline-none focus:border-amber-500/50"
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs text-white/60 mb-1 uppercase tracking-wider">URL รูปแบนเนอร์ (แนะนำ 400×280 หรือ 800×560 px)</label>
                                    <input
                                        type="url"
                                        placeholder="https://..."
                                        value={bannerForm.imageUrl}
                                        onChange={e => setBannerForm({ ...bannerForm, imageUrl: e.target.value })}
                                        className="w-full px-3 py-2 bg-slate-800 border border-white/10 rounded text-sm focus:outline-none focus:border-amber-500/50"
                                    />
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-xs text-white/60 mb-1 uppercase tracking-wider">ประเภท</label>
                                        <select
                                            value={bannerForm.type}
                                            onChange={e => setBannerForm({ ...bannerForm, type: e.target.value })}
                                            className="w-full px-3 py-2 bg-slate-800 border border-white/10 rounded text-sm focus:outline-none focus:border-amber-500/50"
                                        >
                                            <option value="standard">มาตรฐาน</option>
                                            <option value="limited">จำกัดเวลา</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-xs text-white/60 mb-1 uppercase tracking-wider">ลำดับการแสดงผล</label>
                                        <input
                                            type="number"
                                            value={bannerForm.sortOrder}
                                            onChange={e => setBannerForm({ ...bannerForm, sortOrder: Number(e.target.value) })}
                                            className="w-full px-3 py-2 bg-slate-800 border border-white/10 rounded text-sm focus:outline-none focus:border-amber-500/50"
                                        />
                                    </div>
                                </div>

                                {bannerForm.type === 'limited' && (
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-xs text-white/60 mb-1 uppercase tracking-wider">วันเริ่มต้น</label>
                                            <input
                                                type="datetime-local"
                                                value={bannerForm.startDate ? new Date(bannerForm.startDate).toISOString().slice(0, 16) : ''}
                                                onChange={e => setBannerForm({ ...bannerForm, startDate: e.target.value ? new Date(e.target.value).toISOString() : '' })}
                                                className="w-full px-3 py-2 bg-slate-800 border border-white/10 rounded text-sm focus:outline-none focus:border-amber-500/50"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs text-white/60 mb-1 uppercase tracking-wider">วันสิ้นสุด</label>
                                            <input
                                                type="datetime-local"
                                                value={bannerForm.endDate ? new Date(bannerForm.endDate).toISOString().slice(0, 16) : ''}
                                                onChange={e => setBannerForm({ ...bannerForm, endDate: e.target.value ? new Date(e.target.value).toISOString() : '' })}
                                                className="w-full px-3 py-2 bg-slate-800 border border-white/10 rounded text-sm focus:outline-none focus:border-amber-500/50"
                                            />
                                        </div>
                                    </div>
                                )}

                                <div className="grid grid-cols-3 gap-4">
                                    <div>
                                        <label className="block text-xs text-white/60 mb-1 uppercase tracking-wider">เพิ่มโอกาส (Rate Up %)</label>
                                        <input
                                            type="number"
                                            min="0"
                                            max="100"
                                            value={bannerForm.rateUpPercent}
                                            onChange={e => setBannerForm({ ...bannerForm, rateUpPercent: Number(e.target.value) })}
                                            className="w-full px-3 py-2 bg-slate-800 border border-white/10 rounded text-sm focus:outline-none focus:border-amber-500/50"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs text-white/60 mb-1 uppercase tracking-wider">ราคาต่อการสุ่ม (Single)</label>
                                        <input
                                            type="number"
                                            value={bannerForm.costSingle}
                                            onChange={e => setBannerForm({ ...bannerForm, costSingle: Number(e.target.value) })}
                                            className="w-full px-3 py-2 bg-slate-800 border border-white/10 rounded text-sm focus:outline-none focus:border-amber-500/50"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs text-white/60 mb-1 uppercase tracking-wider">ราคาสุ่ม 10 ครั้ง (10-Pull)</label>
                                        <input
                                            type="number"
                                            value={bannerForm.costTen}
                                            onChange={e => setBannerForm({ ...bannerForm, costTen: Number(e.target.value) })}
                                            className="w-full px-3 py-2 bg-slate-800 border border-white/10 rounded text-sm focus:outline-none focus:border-amber-500/50"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-xs text-white/60 mb-2 uppercase tracking-wider">ตัวละครหน้าตู้ (Rate-Up Characters)</label>
                                    <div className="max-h-48 overflow-y-auto bg-slate-800 border border-white/10 rounded p-3 space-y-2">
                                        {characters.filter(c => c.theme === bannerForm.theme).map(char => (
                                            <label key={char.id} className="flex items-center gap-3 cursor-pointer hover:bg-white/5 p-2 rounded transition-colors">
                                                <input
                                                    type="checkbox"
                                                    checked={bannerForm.featuredCharacterIds.includes(char.id)}
                                                    onChange={() => toggleFeaturedChar(char.id)}
                                                    className="w-4 h-4"
                                                />
                                                <span className="text-sm">{char.name}</span>
                                                <span className="ml-auto text-xs text-white/40">{char.rarity}★</span>
                                            </label>
                                        ))}
                                    </div>
                                </div>

                                <div className="flex items-center gap-3">
                                    <input
                                        type="checkbox"
                                        id="active"
                                        checked={bannerForm.active}
                                        onChange={e => setBannerForm({ ...bannerForm, active: e.target.checked })}
                                        className="w-4 h-4"
                                    />
                                    <label htmlFor="active" className="text-sm cursor-pointer">เปิดให้ใช้งาน (นักเรียนจะมองเห็น)</label>
                                </div>

                                <div className="flex gap-3 pt-4">
                                    <button
                                        type="submit"
                                        className="flex-1 py-3 bg-emerald-500 hover:bg-emerald-400 text-slate-900 rounded-xl font-bold transition-all flex items-center justify-center gap-2"
                                    >
                                        <Save className="w-5 h-5" />
                                        {editingBanner ? 'อัปเดตแบนเนอร์' : 'สร้างแบนเนอร์'}
                                    </button>
                                    <button
                                        type="button"
                                        onClick={resetBannerForm}
                                        className="px-6 py-3 bg-slate-800 hover:bg-slate-700 text-white rounded-xl font-bold transition-all"
                                    >
                                        ยกเลิก
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Template Form Modal */}
            <AnimatePresence>
                {showTemplateForm && (
                    <motion.div
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md p-4"
                        onClick={() => { setShowTemplateForm(false); resetTemplateForm() }}
                    >
                        <motion.div
                            initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }}
                            className="bg-slate-900 p-8 rounded-3xl border border-amber-500/30 max-w-lg w-full relative"
                            onClick={e => e.stopPropagation()}
                        >
                            <button onClick={() => { setShowTemplateForm(false); resetTemplateForm() }} className="absolute top-4 right-4 text-white/40 hover:text-white">
                                <X className="w-6 h-6" />
                            </button>
                            <h3 className="text-2xl font-bold mb-6">{editingTemplate ? 'แก้ไขแม่แบบ' : 'แม่แบบใหม่'}</h3>
                            <form onSubmit={editingTemplate ? handleUpdateTemplate : handleCreateTemplate} className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-xs text-white/60 mb-1 uppercase tracking-wider">ชื่อ (ภาษาไทย)</label>
                                        <input type="text" value={templateForm.name} onChange={e => setTemplateForm({ ...templateForm, name: e.target.value })} required className="w-full px-3 py-2 bg-slate-800 border border-white/10 rounded text-sm focus:outline-none focus:border-amber-500/50" />
                                    </div>
                                    <div>
                                        <label className="block text-xs text-white/60 mb-1 uppercase tracking-wider">ชื่อ (ภาษาอังกฤษ)</label>
                                        <input type="text" value={templateForm.nameEn} onChange={e => setTemplateForm({ ...templateForm, nameEn: e.target.value })} className="w-full px-3 py-2 bg-slate-800 border border-white/10 rounded text-sm focus:outline-none focus:border-amber-500/50" />
                                    </div>
                                </div>
                                <div className="grid grid-cols-3 gap-4">
                                    <div>
                                        <label className="block text-xs text-white/60 mb-1 uppercase tracking-wider">จำนวนแต้ม</label>
                                        <input type="number" value={templateForm.pointValue} onChange={e => setTemplateForm({ ...templateForm, pointValue: Number(e.target.value) })} required className="w-full px-3 py-2 bg-slate-800 border border-white/10 rounded text-sm focus:outline-none focus:border-amber-500/50" />
                                    </div>
                                    <div>
                                        <label className="block text-xs text-white/60 mb-1 uppercase tracking-wider">หมวดหมู่</label>
                                        <select value={templateForm.category} onChange={e => setTemplateForm({ ...templateForm, category: e.target.value })} className="w-full px-3 py-2 bg-slate-800 border border-white/10 rounded text-sm focus:outline-none focus:border-amber-500/50">
                                            <option value="positive">เชิงบวก</option>
                                            <option value="negative">ควรปรับปรุง</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-xs text-white/60 mb-1 uppercase tracking-wider">ไอคอน</label>
                                        <input type="text" value={templateForm.icon} onChange={e => setTemplateForm({ ...templateForm, icon: e.target.value })} className="w-full px-3 py-2 bg-slate-800 border border-white/10 rounded text-sm text-center focus:outline-none focus:border-amber-500/50" />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-xs text-white/60 mb-1 uppercase tracking-wider">คำอธิบาย</label>
                                    <input type="text" value={templateForm.description} onChange={e => setTemplateForm({ ...templateForm, description: e.target.value })} className="w-full px-3 py-2 bg-slate-800 border border-white/10 rounded text-sm focus:outline-none focus:border-amber-500/50" />
                                </div>
                                <div className="flex gap-3 pt-4">
                                    <button type="submit" className="flex-1 py-3 bg-emerald-500 hover:bg-emerald-400 text-slate-900 rounded-xl font-bold transition-all flex items-center justify-center gap-2">
                                        <Save className="w-5 h-5" />
                                        {editingTemplate ? 'อัปเดต' : 'สร้างแม่แบบ'}
                                    </button>
                                    <button type="button" onClick={() => { setShowTemplateForm(false); resetTemplateForm() }} className="px-6 py-3 bg-slate-800 hover:bg-slate-700 text-white rounded-xl font-bold transition-all">
                                        ยกเลิก
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Side Navigation (Desktop focus) */}
            <div className="flex min-h-screen">
                <aside className="w-64 bg-slate-900 border-r border-white/5 p-6 flex flex-col gap-8 sticky top-0 h-screen">
                    <div className="flex items-center gap-3 px-2">
                        <div className="w-10 h-10 bg-amber-500 rounded-xl flex items-center justify-center shadow-[0_0_15px_rgba(245,158,11,0.4)]">
                            <Shield className="text-slate-900 w-6 h-6" />
                        </div>
                        <div>
                            <h2 className="font-bold text-lg leading-tight tracking-tight">ระบบครู</h2>
                            <p className="text-[10px] font-mono text-white/40 uppercase tracking-widest">แผงควบคุมหลัก</p>
                        </div>
                    </div>

                    <nav className="flex flex-col gap-2">
                        {tabs.map(tab => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === tab.id ? 'bg-amber-500 text-slate-900 font-bold shadow-lg shadow-amber-500/20' : 'text-white/60 hover:bg-white/5'}`}
                            >
                                <tab.icon className="w-5 h-5" />
                                {tab.label}
                            </button>
                        ))}
                    </nav>

                    <div className="mt-auto flex flex-col gap-3">
                        <button onClick={() => navigate('/scanner')} className="w-full py-3 bg-indigo-600/10 hover:bg-indigo-600/20 text-indigo-400 border border-indigo-600/30 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all">
                            <QrCode className="w-4 h-4" /> สแกนเนอร์พกพา
                        </button>
                        <button onClick={() => navigate('/')} className="w-full py-3 bg-white/5 hover:bg-white/10 text-white/60 rounded-xl text-xs font-bold transition-all">
                            กลับสู่แอปนักเรียน
                        </button>
                    </div>
                </aside>

                <main className="flex-1 p-8 lg:p-12 max-w-6xl">
                    <header className="flex flex-wrap items-end justify-between gap-6 mb-12">
                        <div>
                            <h1 className="text-4xl font-bold mb-2 tracking-tight">
                                {tabTitles[activeTab]}
                            </h1>
                            <p className="text-white/40 font-mono text-xs uppercase tracking-[0.2em]">
                                // สถานะระบบ: <span className="text-emerald-400">ออนไลน์</span> // ผู้ใช้: T001
                            </p>
                        </div>
                        <button onClick={loadData} className="p-3 bg-slate-800 hover:bg-slate-700 rounded-xl transition-colors ring-1 ring-white/10">
                            <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
                        </button>
                    </header>

                    {/* Search & Add Bar */}
                    {(activeTab === 'students' || activeTab === 'characters' || activeTab === 'banners') && (
                        <div className="flex flex-col lg:flex-row gap-4 mb-8">
                            <div className="relative flex-1 group">
                                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20 group-focus-within:text-amber-500 transition-colors w-5 h-5" />
                                <input
                                    type="text" placeholder={`ค้นหา ${tabs.find(t => t.id === activeTab)?.label}...`}
                                    value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
                                    className="w-full pl-12 pr-6 py-4 bg-slate-900/50 border border-white/5 rounded-2xl focus:outline-none focus:ring-2 focus:ring-amber-500/20 text-white placeholder-white/20 transition-all font-medium"
                                />
                            </div>

                            {activeTab === 'students' ? (
                                <form onSubmit={handleAddStudent} className="flex gap-2 p-1.5 bg-slate-900/50 rounded-2xl border border-white/5">
                                    <input
                                        type="text" placeholder="รหัสนักเรียน" value={newStudentId}
                                        onChange={(e) => setNewStudentId(e.target.value)} required
                                        className="px-4 py-2 bg-transparent text-sm w-28 focus:outline-none"
                                    />
                                    <input
                                        type="text" placeholder="ชื่อ-นามสกุล" value={newStudentName}
                                        onChange={(e) => setNewStudentName(e.target.value)}
                                        className="px-4 py-2 bg-transparent text-sm w-48 border-l border-white/5 focus:outline-none"
                                    />
                                    <button type="submit" className="p-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-900 rounded-xl transition-all shadow-lg shadow-emerald-500/10">
                                        <Plus className="w-5 h-5" />
                                    </button>
                                </form>
                            ) : activeTab === 'characters' ? (
                                <form onSubmit={handleAddCharacter} className="flex gap-2 p-1.5 bg-slate-900/50 rounded-2xl border border-white/5 overflow-x-auto max-w-full">
                                    <input
                                        type="text" placeholder="ชื่อตัวละคร" value={newCharName}
                                        onChange={(e) => setNewCharName(e.target.value)} required
                                        className="px-4 py-2 bg-transparent text-sm w-32 focus:outline-none shrink-0"
                                    />
                                    <select
                                        value={newCharRarity} onChange={e => setNewCharRarity(e.target.value)}
                                        className="bg-transparent text-sm px-2 focus:outline-none border-l border-white/5 shrink-0"
                                    >
                                        <option value="3">3 ★</option>
                                        <option value="4">4 ★</option>
                                        <option value="5">5 ★</option>
                                    </select>
                                    <select
                                        value={newCharTheme} onChange={e => setNewCharTheme(e.target.value)}
                                        className="bg-transparent text-sm px-2 focus:outline-none border-l border-white/5 shrink-0"
                                    >
                                        <option value="football">ฟุตบอล</option>
                                        <option value="anime">อนิเมะ</option>
                                        <option value="famous">Hall of Fame</option>
                                    </select>
                                    <input
                                        type="url"
                                        placeholder="URL รูป (ไม่ใส่ใช้รูปอัตโนมัติ)"
                                        value={newCharUrl}
                                        onChange={e => setNewCharUrl(e.target.value)}
                                        className="px-4 py-2 bg-transparent text-sm min-w-[140px] focus:outline-none border-l border-white/5 shrink-0 placeholder:text-white/30"
                                    />
                                    <button type="submit" className="p-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-900 rounded-xl transition-all shadow-lg shadow-emerald-500/10 shrink-0">
                                        <Plus className="w-5 h-5" />
                                    </button>
                                </form>
                            ) : (
                                <button
                                    onClick={() => setShowBannerForm(true)}
                                    className="flex items-center gap-2 px-6 py-3 bg-emerald-500 hover:bg-emerald-400 text-slate-900 rounded-xl font-bold transition-all shadow-lg shadow-emerald-500/10"
                                >
                                    <Plus className="w-5 h-5" />
                                    สร้างแบนเนอร์ใหม่
                                </button>
                            )}
                        </div>
                    )}

                    {/* Content Area */}
                    {activeTab === 'students' && (
                        <>
                            {/* Classroom selector + bulk actions toolbar */}
                            <div className="flex flex-wrap items-center gap-4 mb-6">
                                <ClassroomSelector
                                    classrooms={classrooms}
                                    selectedClassroom={selectedClassroom}
                                    onSelect={setSelectedClassroom}
                                />
                                {selectedStudentIds.size > 0 && (
                                    <div className="flex items-center gap-3 px-4 py-2 bg-amber-500/10 border border-amber-500/20 rounded-xl">
                                        <span className="text-amber-500 text-sm font-bold">เลือกอยู่ {selectedStudentIds.size} คน</span>
                                        <button onClick={() => setShowBulkPointsModal(true)} className="px-3 py-1.5 bg-emerald-500 hover:bg-emerald-400 text-slate-900 rounded-lg text-xs font-bold transition-all">
                                            ให้แต้มหลายคน
                                        </button>
                                        <button onClick={() => setShowBehaviorModal(true)} className="px-3 py-1.5 bg-blue-500 hover:bg-blue-400 text-white rounded-lg text-xs font-bold transition-all">
                                            บันทึกพฤติกรรม
                                        </button>
                                        <button onClick={() => setSelectedStudentIds(new Set())} className="text-white/40 hover:text-white text-xs transition-colors">
                                            ล้างที่เลือก
                                        </button>
                                    </div>
                                )}
                            </div>

                            {/* Student Table */}
                            <div className="bg-slate-900/40 rounded-3xl border border-white/5 shadow-2xl overflow-hidden">
                                <StudentTable
                                    students={filteredStudents}
                                    selectedIds={selectedStudentIds}
                                    onSelectionChange={setSelectedStudentIds}
                                    onQuickPoints={handleQuickPoints}
                                    onStudentClick={(student) => setShowStudentDetail(student)}
                                />
                            </div>
                        </>
                    )}

                    {activeTab === 'characters' && (
                        <div className="bg-slate-900/40 rounded-3xl border border-white/5 shadow-2xl overflow-hidden">
                            <div className="overflow-x-auto">
                                <table className="w-full text-left border-collapse">
                                    <thead>
                                        <tr className="bg-slate-900/80 text-white/30 text-[10px] uppercase tracking-widest border-b border-white/5">
                                            <th className="p-6 font-medium">รูปภาพ</th>
                                            <th className="p-6 font-medium">ชื่อตัวละคร</th>
                                            <th className="p-6 font-medium">ธีม</th>
                                            <th className="p-6 font-medium text-center">ระดับความหายาก</th>
                                            <th className="p-6 font-medium text-right">ดำเนินการ</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-white/5">
                                        {filteredCharacters.map(c => (
                                            <tr key={c.id} className="hover:bg-white/[0.02] transition-colors group">
                                                <td className="p-6 w-24">
                                                    <div className="w-12 h-16 bg-slate-800 rounded-lg ring-1 ring-white/10 overflow-hidden group-hover:ring-amber-500/50 transition-all">
                                                        <img src={c.imageUrl} alt={c.name} className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all" />
                                                    </div>
                                                </td>
                                                <td className="p-6">
                                                    <span className="font-bold text-lg group-hover:text-amber-500 transition-colors uppercase tracking-tight">{c.name}</span>
                                                </td>
                                                <td className="p-6">
                                                    <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest ${c.theme === 'football' ? 'bg-green-500/10 text-green-500 border border-green-500/20' :
                                                        c.theme === 'anime' ? 'bg-purple-500/10 text-purple-400 border border-purple-500/20' :
                                                            'bg-amber-500/10 text-amber-500 border border-amber-500/20'
                                                        }`}>
                                                        {c.theme}
                                                    </span>
                                                </td>
                                                <td className="p-6 text-center">
                                                    <div className="flex items-center justify-center gap-0.5">
                                                        {[...Array(Number(c.rarity || 3))].map((_, i) => (
                                                            <CheckCircle2 key={i} className="w-3 h-3 text-amber-500 fill-amber-500/20" />
                                                        ))}
                                                    </div>
                                                </td>
                                                <td className="p-6 text-right">
                                                    <div className="flex items-center justify-end gap-2">
                                                        <button onClick={() => startEditCharacter(c)} className="p-3 bg-amber-500/5 hover:bg-amber-500/20 rounded-xl text-amber-500/60 hover:text-amber-500 ring-1 ring-amber-500/10 transition-all" title="แก้ไข">
                                                            <Edit className="w-5 h-5" />
                                                        </button>
                                                        <button onClick={() => handleDeleteChar(c.id, c.name)} className="p-3 bg-red-500/5 hover:bg-red-500/20 rounded-xl text-red-500/40 hover:text-red-500 ring-1 ring-red-500/10 transition-all">
                                                            <Trash2 className="w-5 h-5" />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    {activeTab === 'banners' && (
                        <div className="bg-slate-900/40 rounded-3xl border border-white/5 shadow-2xl overflow-hidden">
                            <div className="overflow-x-auto">
                                <table className="w-full text-left border-collapse">
                                    <thead>
                                        <tr className="bg-slate-900/80 text-white/30 text-[10px] uppercase tracking-widest border-b border-white/5">
                                            <th className="p-6 font-medium">ชื่อกิจกรรม (Banner)</th>
                                            <th className="p-6 font-medium">ธีม</th>
                                            <th className="p-6 font-medium">ประเภท</th>
                                            <th className="p-6 font-medium text-center">สถานะ</th>
                                            <th className="p-6 font-medium text-right">ดำเนินการ</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-white/5">
                                        {filteredBanners.map(b => (
                                            <tr key={b.id} className="hover:bg-white/[0.02] transition-colors group">
                                                <td className="p-6">
                                                    <div className="flex items-center gap-3">
                                                        <span className="text-2xl">{b.style?.emoji || '🎴'}</span>
                                                        <div>
                                                            <span className="font-bold text-lg group-hover:text-amber-500 transition-colors uppercase tracking-tight block">{b.name}</span>
                                                            {b.description && (
                                                                <span className="text-xs text-white/40">{b.description}</span>
                                                            )}
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="p-6">
                                                    <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest ${b.theme === 'football' ? 'bg-green-500/10 text-green-500 border border-green-500/20' :
                                                        b.theme === 'anime' ? 'bg-purple-500/10 text-purple-400 border border-purple-500/20' :
                                                            b.theme === 'famous' ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20' :
                                                                'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20'
                                                        }`}>
                                                        {b.theme}
                                                    </span>
                                                </td>
                                                <td className="p-6">
                                                    <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest ${b.type === 'limited' ? 'bg-red-500/10 text-red-400 border border-red-500/20' : 'bg-blue-500/10 text-blue-400 border border-blue-500/20'}`}>
                                                        {b.type}
                                                    </span>
                                                </td>
                                                <td className="p-6 text-center">
                                                    <button
                                                        onClick={() => handleToggleBannerActive(b.id, b.active)}
                                                        className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest transition-all ${b.active ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/30' : 'bg-slate-700/50 text-white/40 border border-white/10 hover:bg-slate-700'}`}
                                                    >
                                                        {b.active ? 'เปิดใช้งาน' : 'ปิดใช้งาน'}
                                                    </button>
                                                </td>
                                                <td className="p-6 text-right">
                                                    <div className="flex items-center justify-end gap-3 translate-x-4 opacity-0 group-hover:opacity-100 group-hover:translate-x-0 transition-all">
                                                        <button onClick={() => startEditBanner(b)} title="แก้ไขแบนเนอร์" className="p-3 bg-white/5 hover:bg-white/10 rounded-xl text-white/40 hover:text-white ring-1 ring-white/5 transition-all">
                                                            <Edit className="w-5 h-5" />
                                                        </button>
                                                        <button onClick={() => handleDeleteBanner(b.id, b.name)} title="ลบแบนเนอร์" className="p-3 bg-red-500/5 hover:bg-red-500/20 rounded-xl text-red-500/40 hover:text-red-500 ring-1 ring-red-500/10 transition-all">
                                                            <Trash2 className="w-5 h-5" />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    {activeTab === 'analytics' && (
                        <div className="space-y-8">
                            <div className="flex items-center gap-4 mb-6">
                                <ClassroomSelector
                                    classrooms={classrooms}
                                    selectedClassroom={selectedClassroom}
                                    onSelect={setSelectedClassroom}
                                />
                            </div>

                            {selectedClassroom && selectedClassroom !== 'all' ? (
                                <>
                                    <ClassAnalyticsCard
                                        classroom={selectedClassroom}
                                        analytics={classAnalytics}
                                        loading={analyticsLoading}
                                        timeRange={analyticsTimeRange}
                                        onTimeRangeChange={setAnalyticsTimeRange}
                                        onExport={handleExportReport}
                                    />
                                    {classAnalytics?.trends?.length > 0 && (
                                        <div className="bg-slate-900/40 rounded-3xl border border-white/5 p-6">
                                            <PointsTrendChart
                                                data={classAnalytics.trends}
                                                height={250}
                                                timeRange={analyticsTimeRange}
                                            />
                                        </div>
                                    )}
                                </>
                            ) : (
                                <div className="text-center py-20 text-white/40">
                                    <BarChart3 className="w-16 h-16 mx-auto mb-4 opacity-30" />
                                    <p className="text-lg font-bold mb-2">โปรดเลือกห้องเรียน</p>
                                    <p className="text-sm">เลือกห้องเรียนที่ต้องการเพื่อดูข้อมูลวิเคราะห์</p>
                                </div>
                            )}
                        </div>
                    )}

                    {activeTab === 'templates' && (
                        <div className="space-y-6">
                            <div className="flex items-center justify-between mb-6">
                                <h2 className="text-xl font-bold">แม่แบบการให้แต้ม</h2>
                                <button
                                    onClick={() => { resetTemplateForm(); setShowTemplateForm(true) }}
                                    className="flex items-center gap-2 px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-900 rounded-xl text-sm font-bold transition-all"
                                >
                                    <Plus className="w-4 h-4" /> สร้างแม่แบบใหม่
                                </button>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {templates.map(template => (
                                    <PointTemplateCard
                                        key={template.id}
                                        template={template}
                                        onUse={(t) => {
                                            // If students are selected, open bulk modal with template pre-selected
                                            if (selectedStudentIds.size > 0) {
                                                setShowBulkPointsModal(true)
                                            }
                                        }}
                                        onEdit={startEditTemplate}
                                        onDelete={handleDeleteTemplate}
                                    />
                                ))}
                            </div>

                            {templates.length === 0 && !loading && (
                                <div className="text-center py-20 text-white/40">
                                    <FileText className="w-16 h-16 mx-auto mb-4 opacity-30" />
                                    <p className="text-lg font-bold mb-2">ยังไม่มีแม่แบบ</p>
                                    <p className="text-sm">สร้างแม่แบบแต้มเพื่อความรวดเร็วในการให้แต้ม</p>
                                </div>
                            )}
                        </div>
                    )}

                    {activeTab === 'behavior' && (
                        <div className="space-y-6">
                            <div className="flex items-center justify-between mb-6">
                                <h2 className="text-xl font-bold">หมวดหมู่พฤติกรรม</h2>
                                <button
                                    onClick={() => setShowBehaviorModal(true)}
                                    className="flex items-center gap-2 px-4 py-2 bg-blue-500 hover:bg-blue-400 text-white rounded-xl text-sm font-bold transition-all"
                                >
                                    <Plus className="w-4 h-4" /> บันทึกพฤติกรรม
                                </button>
                            </div>

                            {/* Positive Categories */}
                            <div>
                                <h3 className="text-sm font-bold text-emerald-500 uppercase tracking-widest mb-3">พฤติกรรมเชิงบวก</h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                                    {behaviorCategories.filter(c => c.type === 'positive').map(cat => (
                                        <div key={cat.id} className="p-4 bg-slate-900/40 rounded-xl border border-emerald-500/10 hover:border-emerald-500/30 transition-all">
                                            <div className="flex items-center gap-3">
                                                <span className="text-2xl">{cat.icon}</span>
                                                <div>
                                                    <p className="font-bold text-sm">{cat.name}</p>
                                                    <p className="text-xs text-white/40">{cat.nameTh}</p>
                                                </div>
                                                <span className="ml-auto text-emerald-500 font-mono font-bold text-sm">+{cat.defaultPoints}</span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Negative Categories */}
                            <div>
                                <h3 className="text-sm font-bold text-red-500 uppercase tracking-widest mb-3">พฤติกรรมควรปรับปรุง</h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                                    {behaviorCategories.filter(c => c.type === 'negative').map(cat => (
                                        <div key={cat.id} className="p-4 bg-slate-900/40 rounded-xl border border-red-500/10 hover:border-red-500/30 transition-all">
                                            <div className="flex items-center gap-3">
                                                <span className="text-2xl">{cat.icon}</span>
                                                <div>
                                                    <p className="font-bold text-sm">{cat.name}</p>
                                                    <p className="text-xs text-white/40">{cat.nameTh}</p>
                                                </div>
                                                <span className="ml-auto text-red-500 font-mono font-bold text-sm">{cat.defaultPoints}</span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}
                </main>
            </div>

            {/* Phase 4 Modals */}
            <BulkPointsModal
                isOpen={showBulkPointsModal}
                onClose={() => setShowBulkPointsModal(false)}
                students={filteredStudents}
                templates={templates}
                onSuccess={handleBulkSuccess}
            />

            <BehaviorModal
                isOpen={showBehaviorModal}
                onClose={() => setShowBehaviorModal(false)}
                student={showStudentDetail}
                students={students}
                categories={behaviorCategories}
                onSuccess={() => { setShowBehaviorModal(false); loadData() }}
                teacherId={user?.studentId || 'T001'}
            />

            <StudentDetailModal
                isOpen={!!showStudentDetail}
                onClose={() => setShowStudentDetail(null)}
                student={showStudentDetail}
                onAwardPoints={(student) => {
                    setShowStudentDetail(null)
                    setSelectedStudentIds(new Set([student.id]))
                    setShowBulkPointsModal(true)
                }}
                onLogBehavior={(student) => {
                    setShowBehaviorModal(true)
                }}
                onGenerateQR={(studentId) => {
                    const student = students.find(s => s.studentId === studentId)
                    if (student) setShowQRGenerator({ student })
                }}
            />

            {showQRGenerator && (
                <QRCodeGenerator
                    isOpen={true}
                    onClose={() => setShowQRGenerator(null)}
                    student={showQRGenerator.student || null}
                    classroom={showQRGenerator.classroom || null}
                    students={students}
                />
            )}
        </div>
    )
}
