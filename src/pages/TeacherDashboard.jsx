import { useState, useEffect, useRef, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
    getAllStudents, updateStudentPoints, deleteStudent, getOrCreateStudent, updateStudentPassword,
    getAllCharacters, addCharacter, updateCharacter, deleteCharacter,
    getAllBanners, createBanner, updateBanner, deleteBanner, toggleBannerActive,
    // New Phase 4 imports
    getPointTemplates, createPointTemplate, updatePointTemplate, deletePointTemplate,
    getBehaviorCategories, getClassAnalytics, exportClassReport,
    getClassrooms, getStudentsByClassroom,
    getAllQuizQuestions, addQuizQuestion, addQuizQuestionsBulk, deleteQuizQuestion,
    getAllQuests, createQuest, updateQuest, deleteQuest,
    getShopItems, createShopItem, updateShopItem, deleteShopItem,
    getAllAnnouncements, createAnnouncement, updateAnnouncement, deleteAnnouncement,
    getTeachers, addTeacher, deleteTeacher,
    getCardRedemptions, resolveCardRedemption,
    getRequests, updateRequestStatus,
    getAdminAbilityNotifications, markAdminNotificationRead,
    uploadImage,
    giveCardToStudent,
    addRareCard, getAllRareCards, updateRareCard, deleteRareCard, giveRareCardToStudent,
    resetAllStudentsResources
} from '../firebase/services'
import {
    Search, Trash2, Plus, RefreshCw, QrCode, Monitor, X, Menu,
    Users, Shield, Flame, Image as ImageIcon, CheckCircle2,
    Sparkles, Clock, Edit, Power, Save, XCircle,
    BarChart3, FileText, Activity, Settings, Award, Download,
    FileSpreadsheet, Barcode as BarcodeIcon, Gamepad2, ShoppingBag, Megaphone, UserPlus, Gift, Bell, Star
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
import StudentExcelImport from '../components/teacher/StudentExcelImport'
import BarcodePrintModal from '../components/teacher/BarcodePrintModal'
import CharacterExcelImport from '../components/teacher/CharacterExcelImport'

export default function TeacherDashboard() {
    const { user } = useAuth()
    const [activeTab, setActiveTab] = useState('students')
    const [students, setStudents] = useState([])
    const [characters, setCharacters] = useState([])
    const [banners, setBanners] = useState([])
    const [cardRedemptions, setCardRedemptions] = useState([])
    const [requests, setRequests] = useState([]) // Admin Notifications (Use Card requests)
    const [abilityNotifications, setAbilityNotifications] = useState([]) // Ability System: ใช้การ์ดแล้ว
    const [loading, setLoading] = useState(true)
    const [searchTerm, setSearchTerm] = useState('')
    const [selectedStudentQr, setSelectedStudentQr] = useState(null)
    const navigate = useNavigate()

    // Form states
    const [newStudentId, setNewStudentId] = useState('')
    const [newStudentName, setNewStudentName] = useState('')
    const [newStudentDob, setNewStudentDob] = useState('') // วันเดือนปีเกิด ใช้เป็นรหัสผ่านล็อกอิน
    const [newStudentClassroom, setNewStudentClassroom] = useState('')

    const [newCharName, setNewCharName] = useState('')
    const [newCharRarity, setNewCharRarity] = useState(3)
    const [newCharTheme, setNewCharTheme] = useState('football')
    const [newCharUrl, setNewCharUrl] = useState('')
    const [imageUploading, setImageUploading] = useState(false)
    const charImageInputRef = useRef(null)
    const editCharImageInputRef = useRef(null)
    const bannerImageInputRef = useRef(null)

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
    const [showStudentDetail, setShowStudentDetail] = useState(null)
    const [showGiveCardForStudent, setShowGiveCardForStudent] = useState(null)
    const [showQRGenerator, setShowQRGenerator] = useState(null)
    const [showExcelImport, setShowExcelImport] = useState(false)
    const [showBarcodePrint, setShowBarcodePrint] = useState(null)
    const [showCharacterImport, setShowCharacterImport] = useState(false)
    const [quizQuestions, setQuizQuestions] = useState([])
    const [quizForm, setQuizForm] = useState({ question: '', options: ['', ''], correctIndex: 0, category: 'general' })
    const [quests, setQuests] = useState([])
    const [shopItems, setShopItems] = useState([])
    const [questForm, setQuestForm] = useState({
        name: '', description: '', type: 'daily', requirementType: 'pull', requirementCount: 1, requirementRarity: 4,
        rewardType: 'points', rewardValue: 50, isActive: true, isClaimable: false, sortOrder: 0
    })
    const [shopForm, setShopForm] = useState({
        name: '', description: '', cost: 100, costType: 'stardust', type: 'gacha_ticket', icon: '🎁', stock: -1,
        rarity: 3, pulls: 1, duration: 24
    })
    const [announcements, setAnnouncements] = useState([])
    const [announcementForm, setAnnouncementForm] = useState({ title: '', body: '', isActive: true })
    const [teachersList, setTeachersList] = useState([])
    const [isTeacher, setIsTeacher] = useState(false)
    const [adminFormId, setAdminFormId] = useState('')
    const [resettingResources, setResettingResources] = useState(false)
    const [sidebarOpen, setSidebarOpen] = useState(false)

    // Rare Cards state
    const [rareCards, setRareCards] = useState([])
    const [rareCardForm, setRareCardForm] = useState({ name: '', description: '', imageUrl: '', ability_name: '', ability_description: '' })
    const [editingRareCard, setEditingRareCard] = useState(null)
    const [showRareCardForm, setShowRareCardForm] = useState(false)
    const rareCardImageRef = useRef(null)

    // Template form
    const [showTemplateForm, setShowTemplateForm] = useState(false)
    const [editingTemplate, setEditingTemplate] = useState(null)
    const [templateForm, setTemplateForm] = useState({
        name: '', nameEn: '', pointValue: 0, category: 'positive',
        description: '', icon: '📝', color: '#10b981'
    })

    useEffect(() => {
        if (!user) {
            navigate('/')
            return
        }
        let cancelled = false
        setLoading(true)
        getTeachers()
            .then((list) => {
                if (cancelled) return
                const isTeacher = user.studentId === 'T001' || list.some((t) => t.id === user.studentId || t.teacherId === user.studentId)
                if (!isTeacher) {
                    navigate('/')
                    return
                }
                setIsTeacher(true)
                setTeachersList(list)
                return loadData()
            })
            .catch((err) => {
                if (!cancelled) console.error('Error loading teachers:', err)
                navigate('/')
            })
            .finally(() => {
                if (!cancelled) setLoading(false)
            })
        return () => { cancelled = true }
    }, [user, navigate])

    const loadData = async () => {
        setLoading(true)
        try {
            const results = await Promise.allSettled([
                getAllStudents(),
                getAllCharacters(),
                getAllBanners(),
                getClassrooms(),
                getPointTemplates(),
                getBehaviorCategories(),
                getAllRareCards()
            ])
            const [sData, cData, bData, clsData, tplData, catData, rcData] = results.map((r) => (r.status === 'fulfilled' ? r.value : []))
            let sortedStudents = []
            if (Array.isArray(sData) && sData.length >= 0) {
                sortedStudents = [...sData].sort((a, b) => {
                    const room = (a.classroom || '').localeCompare(b.classroom || '', 'th')
                    if (room !== 0) return room
                    return (b.points || 0) - (a.points || 0)
                })
                setStudents(sortedStudents)
            }
            if (Array.isArray(cData)) setCharacters(cData)
            if (Array.isArray(bData)) setBanners(bData)
            if (Array.isArray(clsData)) setClassrooms(clsData)
            if (Array.isArray(tplData)) setTemplates(tplData)
            if (Array.isArray(catData)) setBehaviorCategories(catData)
            if (Array.isArray(rcData)) setRareCards(rcData)
            results.forEach((r, i) => {
                if (r.status === 'rejected') console.error('Load failed:', ['students', 'characters', 'banners', 'classrooms', 'templates', 'categories', 'rareCards'][i], r.reason)
            })
            return sortedStudents
        } catch (error) {
            console.error('Error loading data:', error)
            return []
        } finally {
            setLoading(false)
        }
    }

    // Load card redemptions when tab is cardRequests
    useEffect(() => {
        if (activeTab === 'cardRequests') {
            getCardRedemptions().then(setCardRedemptions).catch(() => setCardRedemptions([]))
        }
    }, [activeTab])

    // Load requests (Admin Notifications) when tab is notifications
    useEffect(() => {
        if (activeTab === 'notifications') {
            getRequests().then(setRequests).catch(() => setRequests([]))
            getAdminAbilityNotifications().then(setAbilityNotifications).catch(() => setAbilityNotifications([]))
        }
    }, [activeTab])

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

    // นักเรียนที่มีการ์ด 5★ มากที่สุด (สำหรับแดชบอร์ด)
    const top5StarStudent = useMemo(() => {
        if (!students.length || !characters.length) return null
        const charRarity = new Map(characters.map(c => [c.id, c.rarity]))
        const withCount = students
            .map(s => ({
                ...s,
                fiveStarCount: (s.inventory || []).filter(i => charRarity.get(i.charId) === 5).length
            }))
            .filter(s => s.fiveStarCount > 0)
            .sort((a, b) => b.fiveStarCount - a.fiveStarCount)
        return withCount[0] || null
    }, [students, characters])

    // Analytics loading
    useEffect(() => {
        if (activeTab === 'analytics' && selectedClassroom && selectedClassroom !== 'all') {
            loadAnalytics()
        }
    }, [activeTab, selectedClassroom, analyticsTimeRange])

    useEffect(() => {
        if (activeTab === 'games') getAllQuizQuestions().then(setQuizQuestions).catch(console.error)
        if (activeTab === 'quests') getAllQuests().then(setQuests).catch(console.error)
        if (activeTab === 'shop') getShopItems().then(setShopItems).catch(console.error)
        if (activeTab === 'announcements') getAllAnnouncements().then(setAnnouncements).catch(console.error)
        if (activeTab === 'admin') getTeachers().then(setTeachersList).catch(console.error)
        if (activeTab === 'rareCards') getAllRareCards().then(setRareCards).catch(console.error)
    }, [activeTab])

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
        } catch (error) {
            const msg = error?.message || ''
            if (msg.includes('permission') || msg.includes('Permission')) {
                alert('ระบบไม่มีสิทธิ์ลบข้อมูล (Firestore rules) กรุณา deploy: firebase deploy --only firestore:rules')
            } else {
                alert(msg || 'เกิดข้อผิดพลาด')
            }
        }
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

    const handleAddQuizQuestion = async (e) => {
        e.preventDefault()
        const { question, options, correctIndex, category } = quizForm
        const opts = options.filter(Boolean)
        if (!question.trim() || opts.length < 2) {
            alert('กรุณากรอกคำถามและตัวเลือกอย่างน้อย 2 ข้อ')
            return
        }
        try {
            await addQuizQuestion({ question: question.trim(), options: opts, correctIndex: Math.min(correctIndex, opts.length - 1), category: category || 'general' })
            setQuizForm({ question: '', options: ['', ''], correctIndex: 0, category: 'general' })
            const list = await getAllQuizQuestions()
            setQuizQuestions(list)
        } catch (error) { alert(error?.message || 'เกิดข้อผิดพลาด') }
    }

    const handleDeleteQuizQuestion = async (id) => {
        if (!window.confirm('ลบคำถามนี้?')) return
        try {
            await deleteQuizQuestion(id)
            setQuizQuestions(prev => prev.filter(q => q.id !== id))
        } catch (error) { alert(error?.message) }
    }

    const [quizBulkPaste, setQuizBulkPaste] = useState('')
    const handleBulkQuizImport = async (e) => {
        e.preventDefault()
        const text = quizBulkPaste.trim()
        if (!text) { alert('กรุณาวางข้อความ (รูปแบบ: คำถาม<TAB>ตัวเลือก1<TAB>ตัวเลือก2<TAB>...<TAB>เลขข้อที่ถูก)'); return }
        const lines = text.split(/\n/).map(l => l.trim()).filter(Boolean)
        const list = []
        for (const line of lines) {
            const parts = line.split(/[\t|]/).map(p => p.trim()).filter(Boolean)
            if (parts.length < 3) continue
            const last = parts[parts.length - 1]
            const numVal = parseInt(last, 10)
            const lastIsCorrectIndex = !Number.isNaN(numVal) && numVal >= 0
            const options = lastIsCorrectIndex ? parts.slice(1, parts.length - 1) : parts.slice(1)
            if (options.length < 2) continue
            const correctIndex = lastIsCorrectIndex ? Math.min(numVal, options.length - 1) : 0
            list.push({ question: parts[0], options, correctIndex, category: 'general' })
        }
        if (list.length === 0) { alert('ไม่พบคำถามที่ใช้ได้ (ต้องมีคำถาม + ตัวเลือกอย่างน้อย 2 ข้อ + เลขข้อที่ถูกต่อบรรทัด)'); return }
        try {
            await addQuizQuestionsBulk(list)
            setQuizBulkPaste('')
            const q = await getAllQuizQuestions()
            setQuizQuestions(q)
            alert(`นำเข้า ${list.length} คำถามแล้ว`)
        } catch (err) { alert(err?.message || 'นำเข้าล้มเหลว') }
    }

    const handleAddQuest = async (e) => {
        e.preventDefault()
        const { name, description, type, requirementType, requirementCount, requirementRarity, rewardType, rewardValue, isActive, isClaimable, sortOrder } = questForm
        const requirementValue = requirementType === 'collect_rarity' ? { rarity: Number(requirementRarity), count: Number(requirementCount) } : { count: Number(requirementCount) }
        try {
            await createQuest({ name: name.trim(), description: description.trim(), type, requirementType, requirementValue, rewardType, rewardValue: Number(rewardValue), isActive, isClaimable, sortOrder: Number(sortOrder) })
            setQuestForm({ name: '', description: '', type: 'daily', requirementType: 'pull', requirementCount: 1, requirementRarity: 4, rewardType: 'points', rewardValue: 50, isActive: true, isClaimable: false, sortOrder: quests.length })
            const list = await getAllQuests()
            setQuests(list)
        } catch (err) { alert(err?.message || 'เพิ่มภารกิจไม่สำเร็จ') }
    }

    const handleAddAdmin = async (e) => {
        e.preventDefault()
        const id = adminFormId.trim().toUpperCase()
        if (!id) { alert('กรุณาระบุรหัสแอดมิน'); return }
        if (id === 'T001') { alert('T001 เป็นครูหลักอยู่แล้ว'); return }
        if (teachersList.some((t) => (t.id || t.teacherId) === id)) { alert('รหัสนี้เป็นแอดมินแล้ว'); return }
        try {
            await addTeacher(id)
            setAdminFormId('')
            const list = await getTeachers()
            setTeachersList(list)
        } catch (err) { alert(err?.message || 'เพิ่มแอดมินไม่สำเร็จ') }
    }

    const handleAddAnnouncement = async (e) => {
        e.preventDefault()
        const { title, body, isActive } = announcementForm
        if (!title.trim()) { alert('กรุณาใส่หัวข้อ'); return }
        try {
            await createAnnouncement({ title: title.trim(), body: (body || '').trim(), isActive })
            setAnnouncementForm({ title: '', body: '', isActive: true })
            const list = await getAllAnnouncements()
            setAnnouncements(list)
        } catch (err) { alert(err?.message || 'เพิ่มประกาศไม่สำเร็จ') }
    }

    const handleAddShopItem = async (e) => {
        e.preventDefault()
        const { name, description, cost, costType, type, icon, stock, rarity, pulls, duration } = shopForm
        const payload = { name: name.trim(), description: description.trim(), cost: Number(cost), costType, type, icon: icon || '🎁', stock: stock === '' || stock === -1 ? -1 : Number(stock) }
        if (type === 'character_selector') payload.rarity = Number(rarity)
        if (type === 'gacha_ticket') payload.pulls = Number(pulls)
        if (type === 'double_points') payload.duration = Number(duration) || 24
        try {
            await createShopItem(payload)
            setShopForm({ name: '', description: '', cost: 100, costType: 'stardust', type: 'gacha_ticket', icon: '🎁', stock: -1, rarity: 3, pulls: 1, duration: 24 })
            const list = await getShopItems()
            setShopItems(list)
        } catch (err) { alert(err?.message || 'เพิ่มสินค้าไม่สำเร็จ') }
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
        if (!newStudentId?.trim()) {
            alert('กรุณากรอกรหัสนักเรียน')
            return
        }
        try {
            const addedId = newStudentId.trim()
            const pwd = newStudentDob.trim() || addedId
            await getOrCreateStudent(
                addedId,
                newStudentName.trim() || `นักเรียน ${addedId}`,
                pwd,
                newStudentDob.trim(),
                newStudentClassroom.trim()
            )
            setNewStudentId(''); setNewStudentName(''); setNewStudentDob(''); setNewStudentClassroom('')
            const list = await loadData()
            const added = list.find((s) => s.studentId === addedId)
            if (added) setShowStudentDetail(added)
        } catch (error) {
            const msg = error?.message || ''
            if (msg.includes('permission') || msg.includes('Permission')) {
                alert('ระบบไม่มีสิทธิ์เขียนข้อมูล (Firestore) กรุณา deploy กฎ: firebase deploy --only firestore:rules')
            } else {
                alert(msg || 'เกิดข้อผิดพลาด')
            }
        }
    }

    const handleAddCharacter = async (e) => {
        e.preventDefault()
        if (!newCharName?.trim()) {
            alert('กรุณากรอกชื่อตัวละคร')
            return
        }
        try {
            await addCharacter({
                name: newCharName.trim(),
                rarity: Number(newCharRarity),
                theme: newCharTheme,
                imageUrl: newCharUrl?.trim() || `https://api.dicebear.com/7.x/avataaars/svg?seed=${newCharName}`
            })
            setNewCharName(''); setNewCharUrl('')
            loadData()
        } catch (error) {
            const msg = error?.message || ''
            if (msg.includes('permission') || msg.includes('Permission')) {
                alert('ระบบไม่มีสิทธิ์เขียนข้อมูล (Firestore rules) กรุณา deploy กฎ: firebase deploy --only firestore:rules')
            } else {
                alert(msg || 'เกิดข้อผิดพลาด')
            }
        }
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
        if (!editCharForm.name?.trim()) {
            alert('กรุณากรอกชื่อตัวละคร')
            return
        }
        try {
            await updateCharacter(editingCharacter.id, {
                name: editCharForm.name.trim(),
                rarity: Number(editCharForm.rarity),
                theme: editCharForm.theme,
                imageUrl: editCharForm.imageUrl?.trim() || ''
            })
            resetEditChar()
            loadData()
        } catch (error) {
            const msg = error?.message || ''
            if (msg.includes('permission') || msg.includes('Permission')) {
                alert('ระบบไม่มีสิทธิ์เขียนข้อมูล (Firestore rules) กรุณา deploy: firebase deploy --only firestore:rules')
            } else {
                alert(msg || 'เกิดข้อผิดพลาด')
            }
        }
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
        { id: 'rareCards', label: 'การ์ดแรร์ 6★', icon: Star },
        { id: 'banners', label: 'แบนเนอร์', icon: Sparkles },
        { id: 'cardRequests', label: 'คำขอใช้การ์ด', icon: Gift },
        { id: 'games', label: 'เกมรายวัน', icon: Gamepad2 },
        { id: 'quests', label: 'ภารกิจ', icon: Award },
        { id: 'shop', label: 'ร้านค้า', icon: ShoppingBag },
        { id: 'announcements', label: 'ประกาศ', icon: Megaphone },
        { id: 'admin', label: 'แอดมิน', icon: UserPlus },
        { id: 'notifications', label: 'การแจ้งเตือน', icon: Bell },
        { id: 'analytics', label: 'วิเคราะห์', icon: BarChart3 },
        { id: 'templates', label: 'แม่แบบ', icon: FileText },
        { id: 'behavior', label: 'พฤติกรรม', icon: Activity },
    ]

    const tabTitles = {
        students: 'จัดการข้อมูลนักเรียน',
        characters: 'ฐานข้อมูลตัวละคร',
        rareCards: 'การ์ดแรร์พิเศษ 6★ — ครูสร้างและมอบให้นักเรียน',
        banners: 'จัดการกิจกรรมสุ่ม (Banner)',
        cardRequests: 'คำขอใช้การ์ด (R แลกของ / SR เลื่อนส่งงาน / SSR ช่วยชีวิต)',
        games: 'เกมรายวัน — คำถามควิซ',
        quests: 'จัดการภารกิจ',
        shop: 'จัดการร้านค้า',
        announcements: 'ประกาศจากครู',
        admin: 'จัดการแอดมิน',
        notifications: 'การแจ้งเตือน — คำขอใช้การ์ด (อนุมัติ/ปฏิเสธ)',
        analytics: 'วิเคราะห์ข้อมูลรายห้อง',
        templates: 'แม่แบบการให้แต้ม',
        behavior: 'ติดตามพฤติกรรมนักเรียน'
    }

    if (!user || !isTeacher) return null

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
                                    <label className="block text-xs text-white/60 mb-1 uppercase tracking-wider">URL รูป หรืออัพโหลด</label>
                                    <div className="flex gap-2">
                                        <input
                                            type="url"
                                            placeholder="ไม่ใส่ใช้รูปเดิม"
                                            value={editCharForm.imageUrl}
                                            onChange={e => setEditCharForm(prev => ({ ...prev, imageUrl: e.target.value }))}
                                            className="flex-1 px-3 py-2 bg-slate-800 border border-white/10 rounded text-sm focus:outline-none focus:border-amber-500/50"
                                        />
                                        <input
                                            ref={editCharImageInputRef}
                                            type="file"
                                            accept="image/*"
                                            className="hidden"
                                            onChange={async (e) => {
                                                const file = e.target.files?.[0]
                                                if (!file) return
                                                setImageUploading(true)
                                                try {
                                                    const url = await uploadImage(file, 'characters')
                                                    setEditCharForm(prev => ({ ...prev, imageUrl: url }))
                                                } catch (err) {
                                                    alert(err?.message || 'อัพโหลดไม่สำเร็จ')
                                                } finally {
                                                    setImageUploading(false)
                                                    e.target.value = ''
                                                }
                                            }}
                                        />
                                        <button type="button" onClick={() => editCharImageInputRef.current?.click()} disabled={imageUploading} className="p-2.5 bg-slate-600 hover:bg-slate-500 text-white rounded-lg shrink-0 disabled:opacity-50" title="อัพโหลดรูป">
                                            {imageUploading ? '...' : <ImageIcon className="w-5 h-5" />}
                                        </button>
                                    </div>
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
                                    <label className="block text-xs text-white/60 mb-1 uppercase tracking-wider">URL รูปแบนเนอร์ หรืออัพโหลด (แนะนำ 400×280 หรือ 800×560 px)</label>
                                    <div className="flex gap-2">
                                        <input
                                            type="url"
                                            placeholder="https://..."
                                            value={bannerForm.imageUrl}
                                            onChange={e => setBannerForm({ ...bannerForm, imageUrl: e.target.value })}
                                            className="flex-1 px-3 py-2 bg-slate-800 border border-white/10 rounded text-sm focus:outline-none focus:border-amber-500/50"
                                        />
                                        <input
                                            ref={bannerImageInputRef}
                                            type="file"
                                            accept="image/*"
                                            className="hidden"
                                            onChange={async (e) => {
                                                const file = e.target.files?.[0]
                                                if (!file) return
                                                setImageUploading(true)
                                                try {
                                                    const url = await uploadImage(file, 'banners')
                                                    setBannerForm(prev => ({ ...prev, imageUrl: url }))
                                                } catch (err) {
                                                    alert(err?.message || 'อัพโหลดไม่สำเร็จ')
                                                } finally {
                                                    setImageUploading(false)
                                                    e.target.value = ''
                                                }
                                            }}
                                        />
                                        <button type="button" onClick={() => bannerImageInputRef.current?.click()} disabled={imageUploading} className="p-2.5 bg-slate-600 hover:bg-slate-500 text-white rounded-lg shrink-0 disabled:opacity-50" title="อัพโหลดรูป">
                                            {imageUploading ? '...' : <ImageIcon className="w-5 h-5" />}
                                        </button>
                                    </div>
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

            {/* Side Navigation: เลื่อนได้บนมือถือ, แนบด้านบนบนเดสก์ท็อป */}
            <div className="flex min-h-screen w-full overflow-x-hidden">
                {/* Overlay when sidebar open on mobile */}
                {sidebarOpen && (
                    <div
                        className="fixed inset-0 z-40 bg-black/60 lg:hidden"
                        onClick={() => setSidebarOpen(false)}
                        aria-hidden
                    />
                )}
                <aside
                    className={`
                        w-64 bg-slate-900 border-r border-white/5 p-6 flex flex-col gap-8
                        fixed lg:sticky top-0 left-0 z-50 h-screen
                        transform transition-transform duration-200 ease-out
                        lg:transform-none
                        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
                    `}
                    style={{ paddingTop: 'max(env(safe-area-inset-top), 1.5rem)' }}
                >
                    <div className="flex items-center justify-between gap-3 px-2">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-amber-500 rounded-xl flex items-center justify-center shadow-[0_0_15px_rgba(245,158,11,0.4)] shrink-0">
                                <Shield className="text-slate-900 w-6 h-6" />
                            </div>
                            <div className="min-w-0">
                                <h2 className="font-bold text-lg leading-tight tracking-tight truncate">ระบบครู</h2>
                                <p className="text-[10px] font-mono text-white/40 uppercase tracking-widest">แผงควบคุมหลัก</p>
                            </div>
                        </div>
                        <button type="button" onClick={() => setSidebarOpen(false)} className="lg:hidden p-2 rounded-lg hover:bg-white/10 text-white/60" aria-label="ปิดเมนู">
                            <X className="w-5 h-5" />
                        </button>
                    </div>

                    <nav className="flex flex-col gap-2 overflow-y-auto flex-1 min-h-0">
                        {tabs.map(tab => (
                            <button
                                key={tab.id}
                                onClick={() => { setActiveTab(tab.id); setSidebarOpen(false) }}
                                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all text-left ${activeTab === tab.id ? 'bg-amber-500 text-slate-900 font-bold shadow-lg shadow-amber-500/20' : 'text-white/60 hover:bg-white/5'}`}
                            >
                                <tab.icon className="w-5 h-5 shrink-0" />
                                <span className="truncate">{tab.label}</span>
                            </button>
                        ))}
                    </nav>

                    <div className="flex flex-col gap-3 pt-4 border-t border-white/5">
                        <button onClick={() => { navigate('/scanner'); setSidebarOpen(false) }} className="w-full py-3 bg-indigo-600/10 hover:bg-indigo-600/20 text-indigo-400 border border-indigo-600/30 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all">
                            <QrCode className="w-4 h-4" /> สแกนเนอร์พกพา
                        </button>
                        <button onClick={() => navigate('/')} className="w-full py-3 bg-white/5 hover:bg-white/10 text-white/60 rounded-xl text-xs font-bold transition-all">
                            กลับสู่แอปนักเรียน
                        </button>
                    </div>
                </aside>

                <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 xl:p-12 max-w-6xl w-full">
                    <button type="button" onClick={() => setSidebarOpen(true)} className="lg:hidden mb-4 p-2 rounded-xl bg-slate-800 border border-white/10 text-white" aria-label="เปิดเมนู">
                        <Menu className="w-6 h-6" />
                    </button>
                    <header className="flex flex-wrap items-end justify-between gap-6 mb-12">
                        <div>
                            <h1 className="text-4xl font-bold mb-2 tracking-tight">
                                {tabTitles[activeTab]}
                            </h1>
                            <p className="text-white/40 font-mono text-xs uppercase tracking-[0.2em]">
                                // สถานะระบบ: <span className="text-emerald-400">ออนไลน์</span>
                            </p>
                        </div>
                        <button onClick={loadData} className="p-3 bg-slate-800 hover:bg-slate-700 rounded-xl transition-colors ring-1 ring-white/10">
                            <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
                        </button>
                    </header>

                    {/* Search & Add Bar */}
                    {(activeTab === 'students' || activeTab === 'characters' || activeTab === 'banners' || activeTab === 'rareCards') && (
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
                                <form onSubmit={handleAddStudent} className="flex flex-wrap gap-2 p-1.5 bg-slate-900/50 rounded-2xl border border-white/5">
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
                                    <input
                                        type="text"
                                        placeholder="วันเดือนปีเกิด (ใช้เป็นรหัสผ่าน เช่น 01022532)"
                                        value={newStudentDob}
                                        onChange={(e) => setNewStudentDob(e.target.value)}
                                        className="px-4 py-2 bg-transparent text-sm w-44 border-l border-white/5 focus:outline-none placeholder:text-white/40"
                                    />
                                    <input
                                        type="text"
                                        placeholder="ห้องเรียน (เช่น ม.1/1)"
                                        value={newStudentClassroom}
                                        onChange={(e) => setNewStudentClassroom(e.target.value)}
                                        className="px-4 py-2 bg-transparent text-sm w-32 border-l border-white/5 focus:outline-none placeholder:text-white/40"
                                    />
                                    <button type="submit" className="p-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-900 rounded-xl transition-all shadow-lg shadow-emerald-500/10">
                                        <Plus className="w-5 h-5" />
                                    </button>
                                </form>
                            ) : activeTab === 'characters' ? (
                                <div className="flex flex-wrap items-center gap-2">
                                    <span className="text-white/50 text-xs uppercase tracking-wider self-center">เพิ่มตัวละคร (รวม 4–5 ★ แรร์ได้)</span>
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
                                            placeholder="URL รูป หรืออัพโหลดด้านขวา"
                                            title="ใส่ URL หรือกดอัพโหลดรูป"
                                            value={newCharUrl}
                                            onChange={e => setNewCharUrl(e.target.value)}
                                            className="px-4 py-2 bg-transparent text-sm min-w-[140px] focus:outline-none border-l border-white/5 shrink-0 placeholder:text-white/30"
                                        />
                                        <input
                                            ref={charImageInputRef}
                                            type="file"
                                            accept="image/*"
                                            className="hidden"
                                            onChange={async (e) => {
                                                const file = e.target.files?.[0]
                                                if (!file) return
                                                setImageUploading(true)
                                                try {
                                                    const url = await uploadImage(file, 'characters')
                                                    setNewCharUrl(url)
                                                } catch (err) {
                                                    alert(err?.message || 'อัพโหลดไม่สำเร็จ')
                                                } finally {
                                                    setImageUploading(false)
                                                    e.target.value = ''
                                                }
                                            }}
                                        />
                                        <button type="button" onClick={() => charImageInputRef.current?.click()} disabled={imageUploading} className="p-2.5 bg-slate-600 hover:bg-slate-500 text-white rounded-xl text-xs shrink-0 disabled:opacity-50" title="อัพโหลดรูป">
                                            {imageUploading ? '...' : <ImageIcon className="w-5 h-5" />}
                                        </button>
                                        <button type="submit" className="p-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-900 rounded-xl transition-all shadow-lg shadow-emerald-500/10 shrink-0">
                                            <Plus className="w-5 h-5" />
                                        </button>
                                    </form>
                                    <button
                                        onClick={() => setShowCharacterImport(true)}
                                        className="flex items-center gap-2 px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-xl font-medium text-sm border border-white/10"
                                    >
                                        <FileSpreadsheet className="w-4 h-4" />
                                        นำเข้า Excel
                                    </button>
                                </div>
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
                            {/* Dashboard: นักเรียนที่มีการ์ด 5★ มากที่สุด */}
                            {top5StarStudent && (
                                <div className="mb-6 p-4 bg-amber-500/10 border border-amber-500/30 rounded-2xl flex items-center gap-4">
                                    <Award className="w-10 h-10 text-amber-400 shrink-0" />
                                    <div className="min-w-0">
                                        <p className="text-amber-400 font-bold text-sm uppercase tracking-wider">นักเรียนที่มีการ์ด 5★ มากที่สุด</p>
                                        <p className="text-white font-medium truncate">{top5StarStudent.name} ({top5StarStudent.studentId}) — {top5StarStudent.fiveStarCount} ใบ</p>
                                    </div>
                                </div>
                            )}
                            {/* Classroom selector + bulk actions toolbar */}
                            <div className="flex flex-wrap items-center gap-4 mb-6">
                                <ClassroomSelector
                                    classrooms={classrooms}
                                    selectedClassroom={selectedClassroom}
                                    onSelect={setSelectedClassroom}
                                />
                                <button
                                    onClick={() => setShowExcelImport(true)}
                                    className="flex items-center gap-2 px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-xl font-medium text-sm border border-white/10"
                                >
                                    <FileSpreadsheet className="w-4 h-4" />
                                    นำเข้า Excel
                                </button>
                                <button
                                    onClick={() => setShowBarcodePrint(filteredStudents)}
                                    disabled={filteredStudents.length === 0}
                                    className="flex items-center gap-2 px-4 py-2 bg-amber-500/20 hover:bg-amber-500/30 text-amber-400 rounded-xl font-medium text-sm border border-amber-500/30 disabled:opacity-50"
                                >
                                    <BarcodeIcon className="w-4 h-4" />
                                    พิมพ์บาร์โค้ด
                                </button>
                                <button
                                    onClick={async () => {
                                        if (!window.confirm(`รีเซ็ตทรัพยากรนักเรียนทุกคน (${students.length} คน) ให้ได้แต้ม 100 และเศษดาว 100?\nการดำเนินการนี้ไม่สามารถย้อนกลับได้`)) return
                                        setResettingResources(true)
                                        try {
                                            const count = await resetAllStudentsResources(100, 100)
                                            alert(`รีเซ็ตทรัพยากรสำเร็จ — นักเรียน ${count} คน ได้รับแต้ม 100 และเศษดาว 100`)
                                            await loadData()
                                        } catch (e) {
                                            alert(e?.message || 'รีเซ็ตไม่สำเร็จ')
                                        } finally {
                                            setResettingResources(false)
                                        }
                                    }}
                                    disabled={resettingResources || students.length === 0}
                                    className="flex items-center gap-2 px-4 py-2 bg-rose-500/20 hover:bg-rose-500/30 text-rose-400 rounded-xl font-medium text-sm border border-rose-500/30 disabled:opacity-50"
                                >
                                    <RefreshCw className={`w-4 h-4 ${resettingResources ? 'animate-spin' : ''}`} />
                                    รีเซ็ตทรัพยากร
                                </button>
                                {selectedStudentIds.size > 0 && (
                                    <div className="flex items-center gap-3 px-4 py-2 bg-amber-500/10 border border-amber-500/20 rounded-xl flex-wrap">
                                        <span className="text-amber-500 text-sm font-bold">เลือกอยู่ {selectedStudentIds.size} คน</span>
                                        <button onClick={() => setShowBulkPointsModal(true)} className="px-3 py-1.5 bg-emerald-500 hover:bg-emerald-400 text-slate-900 rounded-lg text-xs font-bold transition-all">
                                            ให้แต้มหลายคน
                                        </button>
                                        <button onClick={() => setShowBehaviorModal(true)} className="px-3 py-1.5 bg-blue-500 hover:bg-blue-400 text-white rounded-lg text-xs font-bold transition-all">
                                            บันทึกพฤติกรรม
                                        </button>
                                        <button
                                            onClick={async () => {
                                                if (!window.confirm(`ต้องการลบนักเรียนที่เลือก ${selectedStudentIds.size} คน จริงหรือไม่?`)) return
                                                const ids = Array.from(selectedStudentIds)
                                                try {
                                                    for (const id of ids) {
                                                        await deleteStudent(id)
                                                    }
                                                    setStudents(prev => prev.filter(s => !ids.includes(s.id)))
                                                    setSelectedStudentIds(new Set())
                                                    if (showStudentDetail && ids.includes(showStudentDetail.id)) setShowStudentDetail(null)
                                                } catch (e) {
                                                    alert(e?.message || 'ลบไม่สำเร็จ')
                                                }
                                            }}
                                            className="px-3 py-1.5 bg-red-500 hover:bg-red-400 text-white rounded-lg text-xs font-bold transition-all"
                                        >
                                            ลบที่เลือก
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
                                    onDeleteStudent={(student) => {
                                        handleDeleteStudent(student.id, student.name)
                                        if (showStudentDetail?.id === student.id) setShowStudentDetail(null)
                                    }}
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
                                                <td className="p-6 w-28">
                                                    <div className="w-20 aspect-card max-h-28 bg-slate-800 rounded-lg ring-1 ring-white/10 overflow-hidden group-hover:ring-amber-500/50 transition-all">
                                                        {c.imageUrl ? (
                                                            <img src={c.imageUrl} alt={c.name} className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all" />
                                                        ) : (
                                                            <div className="w-full h-full flex items-center justify-center text-white/30 text-xs">ไม่มีรูป</div>
                                                        )}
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
                            {characters.length === 0 && (
                                <p className="text-white/40 py-6 text-center">ยังไม่มีตัวละคร — ใช้ปุ่มด้านบนเพิ่มหรือนำเข้า Excel</p>
                            )}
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
                            {banners.length === 0 && (
                                <p className="text-white/40 py-6 text-center">ยังไม่มีแบนเนอร์ — กดปุ่ม &quot;สร้างแบนเนอร์ใหม่&quot; ด้านบน</p>
                            )}
                        </div>
                    )}

                    {/* ═══════ Rare Cards Tab ═══════ */}
                    {activeTab === 'rareCards' && (
                        <>
                            <div className="flex flex-wrap gap-3 mb-6">
                                <button
                                    type="button"
                                    onClick={() => { setEditingRareCard(null); setRareCardForm({ name: '', description: '', imageUrl: '', ability_name: '', ability_description: '' }); setShowRareCardForm(true) }}
                                    className="flex items-center gap-2 px-5 py-3 bg-amber-500 hover:bg-amber-400 text-slate-900 rounded-xl font-bold transition-all shadow-lg shadow-amber-500/20"
                                >
                                    <Plus className="w-5 h-5" /> สร้างการ์ดแรร์ใหม่
                                </button>
                            </div>

                            {/* Rare Card Form Modal */}
                            <AnimatePresence>
                                {showRareCardForm && (
                                    <motion.div
                                        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                                        className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md p-4 overflow-y-auto"
                                        onClick={() => setShowRareCardForm(false)}
                                    >
                                        <motion.div
                                            initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }}
                                            className="bg-slate-900 p-8 rounded-3xl border border-amber-500/30 max-w-lg w-full relative shadow-[0_0_50px_rgba(245,158,11,0.3)] my-8"
                                            onClick={e => e.stopPropagation()}
                                        >
                                            <button onClick={() => setShowRareCardForm(false)} className="absolute top-4 right-4 text-white/40 hover:text-white transition-colors">
                                                <X className="w-6 h-6" />
                                            </button>
                                            <div className="flex items-center gap-3 mb-6">
                                                <div className="w-10 h-10 bg-gradient-to-br from-amber-400 to-yellow-600 rounded-xl flex items-center justify-center shadow-[0_0_20px_rgba(245,158,11,0.5)]">
                                                    <Star className="w-6 h-6 text-white" />
                                                </div>
                                                <h3 className="text-2xl font-bold">{editingRareCard ? 'แก้ไขการ์ดแรร์' : 'สร้างการ์ดแรร์ 6★ ใหม่'}</h3>
                                            </div>
                                            <form onSubmit={async (e) => {
                                                e.preventDefault()
                                                try {
                                                    if (editingRareCard) {
                                                        await updateRareCard(editingRareCard.id, rareCardForm)
                                                    } else {
                                                        await addRareCard({ ...rareCardForm, createdBy: user?.studentId || 'T001' })
                                                    }
                                                    setShowRareCardForm(false)
                                                    setEditingRareCard(null)
                                                    const list = await getAllRareCards()
                                                    setRareCards(list)
                                                } catch (err) { alert(err?.message || 'เกิดข้อผิดพลาด') }
                                            }} className="space-y-4">
                                                <div>
                                                    <label className="block text-xs text-white/60 mb-1 uppercase tracking-wider">ชื่อการ์ดแรร์</label>
                                                    <input
                                                        type="text"
                                                        value={rareCardForm.name}
                                                        onChange={e => setRareCardForm(f => ({ ...f, name: e.target.value }))}
                                                        required
                                                        placeholder="เช่น การ์ดดาวทอง ระดับตำนาน"
                                                        className="w-full px-4 py-3 bg-slate-800 border border-white/10 rounded-xl text-sm focus:outline-none focus:border-amber-500/50"
                                                    />
                                                </div>
                                                <div>
                                                    <label className="block text-xs text-white/60 mb-1 uppercase tracking-wider">คำอธิบาย</label>
                                                    <textarea
                                                        value={rareCardForm.description}
                                                        onChange={e => setRareCardForm(f => ({ ...f, description: e.target.value }))}
                                                        placeholder="รายละเอียดเกี่ยวกับการ์ดใบนี้..."
                                                        rows={2}
                                                        className="w-full px-4 py-3 bg-slate-800 border border-white/10 rounded-xl text-sm focus:outline-none focus:border-amber-500/50 resize-none"
                                                    />
                                                </div>
                                                <div className="grid grid-cols-2 gap-4">
                                                    <div>
                                                        <label className="block text-xs text-white/60 mb-1 uppercase tracking-wider">ชื่อความสามารถพิเศษ</label>
                                                        <input
                                                            type="text"
                                                            value={rareCardForm.ability_name}
                                                            onChange={e => setRareCardForm(f => ({ ...f, ability_name: e.target.value }))}
                                                            placeholder="เช่น สิทธิ์ Ultra"
                                                            className="w-full px-4 py-3 bg-slate-800 border border-white/10 rounded-xl text-sm focus:outline-none focus:border-amber-500/50"
                                                        />
                                                    </div>
                                                    <div>
                                                        <label className="block text-xs text-white/60 mb-1 uppercase tracking-wider">รายละเอียดความสามารถ</label>
                                                        <input
                                                            type="text"
                                                            value={rareCardForm.ability_description}
                                                            onChange={e => setRareCardForm(f => ({ ...f, ability_description: e.target.value }))}
                                                            placeholder="เช่น ยกเว้นการบ้าน 1 สัปดาห์"
                                                            className="w-full px-4 py-3 bg-slate-800 border border-white/10 rounded-xl text-sm focus:outline-none focus:border-amber-500/50"
                                                        />
                                                    </div>
                                                </div>
                                                <div>
                                                    <label className="block text-xs text-white/60 mb-1 uppercase tracking-wider">URL รูปการ์ด หรืออัปโหลด</label>
                                                    <div className="flex gap-2">
                                                        <input
                                                            type="url"
                                                            placeholder="https://..."
                                                            value={rareCardForm.imageUrl}
                                                            onChange={e => setRareCardForm(f => ({ ...f, imageUrl: e.target.value }))}
                                                            className="flex-1 px-4 py-3 bg-slate-800 border border-white/10 rounded-xl text-sm focus:outline-none focus:border-amber-500/50"
                                                        />
                                                        <input
                                                            ref={rareCardImageRef}
                                                            type="file"
                                                            accept="image/*"
                                                            className="hidden"
                                                            onChange={async (e) => {
                                                                const file = e.target.files?.[0]
                                                                if (!file) return
                                                                setImageUploading(true)
                                                                try {
                                                                    const url = await uploadImage(file, 'rare_cards')
                                                                    setRareCardForm(f => ({ ...f, imageUrl: url }))
                                                                } catch (err) { alert('อัพโหลดรูปไม่สำเร็จ') }
                                                                finally { setImageUploading(false); e.target.value = '' }
                                                            }}
                                                        />
                                                        <button type="button" onClick={() => rareCardImageRef.current?.click()} disabled={imageUploading} className="p-3 bg-slate-700 hover:bg-slate-600 text-white rounded-xl shrink-0 disabled:opacity-50" title="อัพโหลดรูป">
                                                            {imageUploading ? '...' : <ImageIcon className="w-5 h-5" />}
                                                        </button>
                                                    </div>
                                                </div>
                                                {rareCardForm.imageUrl && (
                                                    <div className="flex justify-center">
                                                        <img src={rareCardForm.imageUrl} alt="preview" className="w-24 h-24 rounded-xl object-cover border-2 border-amber-500/50 shadow-[0_0_20px_rgba(245,158,11,0.3)]" />
                                                    </div>
                                                )}
                                                <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-3">
                                                    <p className="text-amber-400 text-xs flex items-center gap-2">
                                                        <Star className="w-4 h-4" />
                                                        การ์ดแรร์จะเป็นดาว 6★ โดยอัตโนมัติ — สุ่มจากกาชาไม่ได้ ต้องครูมอบให้เท่านั้น
                                                    </p>
                                                </div>
                                                <div className="flex gap-3 pt-2">
                                                    <button type="submit" className="flex-1 py-3 bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-slate-900 rounded-xl font-bold transition-all flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20">
                                                        <Save className="w-5 h-5" />
                                                        {editingRareCard ? 'อัปเดต' : 'สร้างการ์ดแรร์'}
                                                    </button>
                                                    <button type="button" onClick={() => setShowRareCardForm(false)} className="px-6 py-3 bg-slate-800 hover:bg-slate-700 text-white rounded-xl font-bold transition-all">
                                                        ยกเลิก
                                                    </button>
                                                </div>
                                            </form>
                                        </motion.div>
                                    </motion.div>
                                )}
                            </AnimatePresence>

                            {/* Rare Cards Grid */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                                {rareCards.map(rc => (
                                    <motion.div
                                        key={rc.id}
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        className="bg-slate-900/60 rounded-2xl border border-amber-500/20 overflow-hidden group hover:border-amber-500/50 transition-all shadow-lg hover:shadow-[0_0_30px_rgba(245,158,11,0.15)]"
                                    >
                                        <div className="aspect-[4/3] relative bg-gradient-to-br from-amber-900/30 to-yellow-900/20">
                                            {rc.imageUrl ? (
                                                <img src={rc.imageUrl} alt={rc.name} className="w-full h-full object-cover" />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center">
                                                    <Star className="w-16 h-16 text-amber-500/30" />
                                                </div>
                                            )}
                                            <div className="absolute inset-0 bg-gradient-to-t from-slate-900/90 via-transparent to-transparent" />
                                            <div className="absolute top-3 right-3 flex items-center gap-1 px-2.5 py-1 bg-gradient-to-r from-amber-500 to-yellow-500 rounded-full shadow-lg">
                                                <Star className="w-3 h-3 text-slate-900 fill-slate-900" />
                                                <span className="text-[10px] font-black text-slate-900 uppercase tracking-wider">6★ RARE</span>
                                            </div>
                                            <div className="absolute bottom-3 left-3 right-3">
                                                <h4 className="text-lg font-bold text-white truncate">{rc.name}</h4>
                                                {rc.description && <p className="text-white/60 text-xs mt-0.5 line-clamp-1">{rc.description}</p>}
                                            </div>
                                        </div>
                                        <div className="p-4 space-y-2">
                                            {rc.ability_name && (
                                                <div className="bg-amber-500/10 border border-amber-500/20 rounded-lg px-3 py-2">
                                                    <p className="text-amber-400 text-xs font-bold">{rc.ability_name}</p>
                                                    {rc.ability_description && <p className="text-white/50 text-[10px] mt-0.5">{rc.ability_description}</p>}
                                                </div>
                                            )}
                                            <div className="flex items-center justify-between gap-2">
                                                <span className="text-[10px] text-white/30 font-mono">
                                                    {rc.createdAt ? new Date(rc.createdAt).toLocaleDateString('th-TH') : ''}
                                                </span>
                                                <div className="flex gap-2">
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            setEditingRareCard(rc)
                                                            setRareCardForm({ name: rc.name || '', description: rc.description || '', imageUrl: rc.imageUrl || '', ability_name: rc.ability_name || '', ability_description: rc.ability_description || '' })
                                                            setShowRareCardForm(true)
                                                        }}
                                                        className="p-2 bg-amber-500/10 hover:bg-amber-500/20 rounded-lg text-amber-500 transition-colors"
                                                        title="แก้ไข"
                                                    >
                                                        <Edit className="w-4 h-4" />
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={async () => {
                                                            if (!window.confirm(`ลบการ์ดแรร์ "${rc.name}"?`)) return
                                                            try {
                                                                await deleteRareCard(rc.id)
                                                                setRareCards(prev => prev.filter(r => r.id !== rc.id))
                                                            } catch (err) { alert(err?.message || 'ลบไม่สำเร็จ') }
                                                        }}
                                                        className="p-2 bg-red-500/10 hover:bg-red-500/20 rounded-lg text-red-500 transition-colors"
                                                        title="ลบ"
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    </motion.div>
                                ))}
                            </div>
                            {rareCards.length === 0 && (
                                <div className="text-center py-16 bg-slate-900/30 rounded-2xl border border-dashed border-amber-500/20">
                                    <Star className="w-16 h-16 text-amber-500/20 mx-auto mb-4" />
                                    <p className="text-white/40 text-sm">ยังไม่มีการ์ดแรร์ — กดปุ่ม "สร้างการ์ดแรร์ใหม่" เพื่อเริ่มต้น</p>
                                    <p className="text-white/20 text-xs mt-2">การ์ดแรร์ 6★ จะสุ่มจากกาชาไม่ได้ ต้องครูมอบให้เท่านั้น</p>
                                </div>
                            )}
                        </>
                    )}

                    {activeTab === 'cardRequests' && (
                        <div className="bg-slate-900/40 rounded-3xl border border-white/5 shadow-2xl overflow-hidden">
                            <div className="p-4 border-b border-white/5 flex items-center justify-between">
                                <p className="text-white/60 text-sm">คำขอนักเรียนใช้การ์ด R (แลกของ) / SR (เลื่อนส่งงาน) / SSR (ช่วยชีวิต) — อนุมัติหรือปฏิเสธด้านล่าง</p>
                                <button type="button" onClick={() => getCardRedemptions().then(setCardRedemptions)} className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-white/60">
                                    <RefreshCw className="w-5 h-5" />
                                </button>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="w-full text-left border-collapse">
                                    <thead>
                                        <tr className="bg-slate-900/80 text-white/30 text-[10px] uppercase tracking-widest border-b border-white/5">
                                            <th className="p-4 font-medium">วันเวลา</th>
                                            <th className="p-4 font-medium">นักเรียน</th>
                                            <th className="p-4 font-medium">การ์ด</th>
                                            <th className="p-4 font-medium">ประเภทการใช้</th>
                                            <th className="p-4 font-medium">หมายเหตุ</th>
                                            <th className="p-4 font-medium text-center">สถานะ</th>
                                            <th className="p-4 font-medium text-right">ดำเนินการ</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-white/5">
                                        {cardRedemptions.map(r => (
                                            <tr key={r.id} className="hover:bg-white/[0.02]">
                                                <td className="p-4 font-mono text-xs text-white/50">{r.createdAt ? new Date(r.createdAt).toLocaleString('th-TH') : '—'}</td>
                                                <td className="p-4 font-medium text-white">{r.studentName || r.studentId}</td>
                                                <td className="p-4">
                                                    <span className={`font-mono text-xs ${r.rarity === 5 ? 'text-amber-400' : r.rarity === 4 ? 'text-purple-400' : 'text-blue-400'}`}>
                                                        {r.characterName || r.charId} ({r.rarity === 5 ? 'SSR' : r.rarity === 4 ? 'SR' : 'R'})
                                                    </span>
                                                </td>
                                                <td className="p-4 text-white/70 text-sm">
                                                    {r.type === 'exchange' && 'แลกปากกา/ยางลบ'}
                                                    {r.type === 'extend' && 'เลื่อนส่งงาน 1 วัน'}
                                                    {r.type === 'lifeline' && 'ช่วยชีวิต'}
                                                </td>
                                                <td className="p-4 text-white/50 text-sm max-w-[160px] truncate">{r.note || '—'}</td>
                                                <td className="p-4 text-center">
                                                    <span className={`px-2 py-0.5 rounded text-xs font-mono ${r.status === 'pending' ? 'bg-amber-500/20 text-amber-400' : r.status === 'approved' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400'}`}>
                                                        {r.status === 'pending' ? 'รออนุมัติ' : r.status === 'approved' ? 'อนุมัติแล้ว' : 'ปฏิเสธ'}
                                                    </span>
                                                </td>
                                                <td className="p-4 text-right">
                                                    {r.status === 'pending' && (
                                                        <div className="flex items-center justify-end gap-2">
                                                            <button
                                                                onClick={async () => {
                                                                    try {
                                                                        await resolveCardRedemption(r.id, 'approved', user?.studentId || user?.name)
                                                                        setCardRedemptions(prev => prev.map(x => x.id === r.id ? { ...x, status: 'approved' } : x))
                                                                    } catch (e) { alert(e?.message) }
                                                                }}
                                                                className="p-2 rounded-lg bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30"
                                                                title="อนุมัติ"
                                                            >
                                                                <CheckCircle2 className="w-5 h-5" />
                                                            </button>
                                                            <button
                                                                onClick={async () => {
                                                                    try {
                                                                        await resolveCardRedemption(r.id, 'rejected', user?.studentId || user?.name)
                                                                        setCardRedemptions(prev => prev.map(x => x.id === r.id ? { ...x, status: 'rejected' } : x))
                                                                    } catch (e) { alert(e?.message) }
                                                                }}
                                                                className="p-2 rounded-lg bg-red-500/20 text-red-400 hover:bg-red-500/30"
                                                                title="ปฏิเสธ"
                                                            >
                                                                <XCircle className="w-5 h-5" />
                                                            </button>
                                                        </div>
                                                    )}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                            {cardRedemptions.length === 0 && (
                                <p className="text-white/40 py-8 text-center">ยังไม่มีคำขอใช้การ์ด</p>
                            )}
                        </div>
                    )}

                    {activeTab === 'notifications' && (
                        <div className="space-y-6">
                            {/* Ability System: นักเรียนใช้ความสามารถการ์ดแล้ว */}
                            <div className="bg-slate-900/40 rounded-3xl border border-amber-500/20 shadow-2xl overflow-hidden">
                                <div className="p-4 border-b border-white/5 flex items-center justify-between">
                                    <p className="text-amber-400/90 text-sm font-medium">การใช้ความสามารถการ์ด (Ability System) — นักเรียนกดใช้การ์ดแล้ว</p>
                                    <button type="button" onClick={() => getAdminAbilityNotifications().then(setAbilityNotifications)} className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-white/60">
                                        <RefreshCw className="w-5 h-5" />
                                    </button>
                                </div>
                                <div className="overflow-x-auto max-h-64 overflow-y-auto">
                                    <table className="w-full text-left border-collapse">
                                        <thead>
                                            <tr className="bg-slate-900/80 text-white/30 text-[10px] uppercase tracking-widest border-b border-white/5">
                                                <th className="p-4 font-medium">วันเวลา</th>
                                                <th className="p-4 font-medium">นักเรียน</th>
                                                <th className="p-4 font-medium">การ์ด</th>
                                                <th className="p-4 font-medium">ความสามารถ</th>
                                                <th className="p-4 font-medium text-right">อ่านแล้ว</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-white/5">
                                            {abilityNotifications.map((n) => (
                                                <tr key={n.id} className={`hover:bg-white/[0.02] ${n.read ? 'opacity-60' : ''}`}>
                                                    <td className="p-4 font-mono text-xs text-white/50">{n.usedAt ? new Date(n.usedAt).toLocaleString('th-TH') : '—'}</td>
                                                    <td className="p-4 font-medium text-white">{n.studentName || n.studentId || '—'}</td>
                                                    <td className="p-4 text-white/80">{n.characterName || '—'} <span className="text-amber-400/80">{'★'.repeat(n.cardRarity || 3)}</span></td>
                                                    <td className="p-4 text-white/70 text-sm"><span className="font-semibold text-amber-300">{n.ability_name}</span> — {n.ability_description}</td>
                                                    <td className="p-4 text-right">
                                                        {!n.read && (
                                                            <button onClick={async () => { try { await markAdminNotificationRead(n.id); setAbilityNotifications(prev => prev.map(x => x.id === n.id ? { ...x, read: true } : x)); } catch (e) { alert(e?.message); } }} className="p-2 rounded-lg bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30 text-xs">อ่านแล้ว</button>
                                                        )}
                                                        {n.read && <span className="text-white/40 text-xs">อ่านแล้ว</span>}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                                {abilityNotifications.length === 0 && <p className="text-white/40 py-6 text-center text-sm">ยังไม่มีรายการใช้ความสามารถการ์ด</p>}
                            </div>

                            {/* คำขอใช้การ์ด 5★ (ส่งคำขอสิทธิ์) */}
                            <div className="bg-slate-900/40 rounded-3xl border border-white/5 shadow-2xl overflow-hidden">
                                <div className="p-4 border-b border-white/5 flex items-center justify-between">
                                    <p className="text-white/60 text-sm">คำขอใช้การ์ด 5★ จากนักเรียน — อนุมัติหรือปฏิเสธ</p>
                                    <button type="button" onClick={() => getRequests().then(setRequests)} className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-white/60">
                                        <RefreshCw className="w-5 h-5" />
                                    </button>
                                </div>
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left border-collapse">
                                        <thead>
                                            <tr className="bg-slate-900/80 text-white/30 text-[10px] uppercase tracking-widest border-b border-white/5">
                                                <th className="p-4 font-medium">วันเวลา</th>
                                                <th className="p-4 font-medium">นักเรียน</th>
                                                <th className="p-4 font-medium">การ์ด</th>
                                                <th className="p-4 font-medium">Effect</th>
                                                <th className="p-4 font-medium text-center">สถานะ</th>
                                                <th className="p-4 font-medium text-right">ดำเนินการ</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-white/5">
                                            {requests.map((r) => (
                                                <tr key={r.id} className="hover:bg-white/[0.02]">
                                                    <td className="p-4 font-mono text-xs text-white/50">{r.createdAt ? new Date(r.createdAt).toLocaleString('th-TH') : '—'}</td>
                                                    <td className="p-4 font-medium text-white">{r.studentName || r.studentId}</td>
                                                    <td className="p-4 text-white/80">{r.cardName || '—'}</td>
                                                    <td className="p-4 text-white/70 text-sm">{r.effect || '—'}</td>
                                                    <td className="p-4 text-center">
                                                        <span className={`px-2 py-0.5 rounded text-xs font-mono ${r.status === 'pending' ? 'bg-amber-500/20 text-amber-400' : r.status === 'approved' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400'}`}>
                                                            {r.status === 'pending' ? 'รออนุมัติ' : r.status === 'approved' ? 'อนุมัติแล้ว' : 'ปฏิเสธ'}
                                                        </span>
                                                    </td>
                                                    <td className="p-4 text-right">
                                                        {r.status === 'pending' && (
                                                            <div className="flex items-center justify-end gap-2">
                                                                <button onClick={async () => { try { await updateRequestStatus(r.id, 'approved'); setRequests(prev => prev.map(x => x.id === r.id ? { ...x, status: 'approved' } : x)); } catch (e) { alert(e?.message); } }} className="p-2 rounded-lg bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30" title="อนุมัติ"><CheckCircle2 className="w-5 h-5" /></button>
                                                                <button onClick={async () => { try { await updateRequestStatus(r.id, 'rejected'); setRequests(prev => prev.map(x => x.id === r.id ? { ...x, status: 'rejected' } : x)); } catch (e) { alert(e?.message); } }} className="p-2 rounded-lg bg-red-500/20 text-red-400 hover:bg-red-500/30" title="ปฏิเสธ"><XCircle className="w-5 h-5" /></button>
                                                            </div>
                                                        )}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                                {requests.length === 0 && <p className="text-white/40 py-8 text-center">ยังไม่มีคำขอ</p>}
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

                    {activeTab === 'games' && (
                        <div className="space-y-6">
                            <p className="text-white/60 text-sm mb-4">
                                เพิ่มคำถามสำหรับเกมตอบคำถามรายวัน (นักเรียนเล่นได้วันละ 1 ครั้ง)
                            </p>
                            <div className="p-6 bg-slate-900/40 rounded-2xl border border-white/5 space-y-4">
                                <h3 className="text-lg font-bold text-white">นำเข้าคำถามจากภายนอก</h3>
                                <p className="text-white/50 text-xs">วางข้อความจาก Excel หรือข้อความที่คัดลอกมา — แต่ละบรรทัด = 1 คำถาม รูปแบบ: คำถาม &lt;Tab หรือ |&gt; ตัวเลือก1 &lt;Tab หรือ |&gt; ตัวเลือก2 &lt;Tab หรือ |&gt; ... &lt;Tab หรือ |&gt; เลขข้อที่ถูก (0, 1, 2, ...)</p>
                                <form onSubmit={handleBulkQuizImport} className="flex flex-col gap-3">
                                    <textarea
                                        value={quizBulkPaste}
                                        onChange={e => setQuizBulkPaste(e.target.value)}
                                        placeholder={'12 × 12 = ?\t120\t144\t132\t1\nเมืองหลวงของไทย?\tเชียงใหม่\tกรุงเทพฯ\tนครราชสีมา\t1'}
                                        rows={6}
                                        className="w-full px-4 py-3 bg-slate-800 border border-white/10 rounded-xl text-white placeholder-white/30 font-mono text-sm resize-y"
                                    />
                                    <button type="submit" className="px-6 py-2 bg-indigo-500 hover:bg-indigo-400 text-white font-bold rounded-xl transition-all">
                                        นำเข้าคำถาม
                                    </button>
                                </form>
                            </div>
                            <form onSubmit={handleAddQuizQuestion} className="p-6 bg-slate-900/40 rounded-2xl border border-white/5 space-y-4">
                                <div>
                                    <label className="block text-xs text-white/60 mb-1 uppercase">คำถาม</label>
                                    <input
                                        type="text"
                                        value={quizForm.question}
                                        onChange={e => setQuizForm(f => ({ ...f, question: e.target.value }))}
                                        placeholder="เช่น 12 × 12 = ?"
                                        className="w-full px-4 py-3 bg-slate-800 border border-white/10 rounded-xl text-white placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-amber-500/30"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs text-white/60 mb-1 uppercase">ตัวเลือก (ใส่คำตอบที่ถูกเป็นข้อใดข้อหนึ่ง)</label>
                                    {quizForm.options.map((opt, i) => (
                                        <div key={i} className="flex gap-2 mt-2">
                                            <input
                                                type="radio"
                                                name="correctQuiz"
                                                checked={quizForm.correctIndex === i}
                                                onChange={() => setQuizForm(f => ({ ...f, correctIndex: i }))}
                                                className="mt-2 accent-amber-500"
                                            />
                                            <input
                                                type="text"
                                                value={opt}
                                                onChange={e => {
                                                    const next = [...quizForm.options]
                                                    next[i] = e.target.value
                                                    setQuizForm(f => ({ ...f, options: next }))
                                                }}
                                                placeholder={`ตัวเลือก ${i + 1}`}
                                                className="flex-1 px-4 py-2 bg-slate-800 border border-white/10 rounded-lg text-white placeholder-white/30"
                                            />
                                        </div>
                                    ))}
                                    <button
                                        type="button"
                                        onClick={() => setQuizForm(f => ({ ...f, options: [...f.options, ''] }))}
                                        className="mt-2 text-amber-500 text-sm font-bold"
                                    >
                                        + เพิ่มตัวเลือก
                                    </button>
                                </div>
                                <div>
                                    <label className="block text-xs text-white/60 mb-1 uppercase">หมวด (category)</label>
                                    <select
                                        value={quizForm.category}
                                        onChange={e => setQuizForm(f => ({ ...f, category: e.target.value }))}
                                        className="px-4 py-2 bg-slate-800 border border-white/10 rounded-lg text-white"
                                    >
                                        <option value="general">ทั่วไป</option>
                                        <option value="math">คณิตศาสตร์</option>
                                        <option value="science">วิทยาศาสตร์</option>
                                        <option value="thai">ภาษาไทย</option>
                                        <option value="english">ภาษาอังกฤษ</option>
                                    </select>
                                </div>
                                <button type="submit" className="w-full py-3 bg-amber-500 hover:bg-amber-400 text-slate-900 font-bold rounded-xl transition-all">
                                    เพิ่มคำถาม
                                </button>
                            </form>
                            <div>
                                <h3 className="text-lg font-bold text-white mb-3">คำถามทั้งหมด ({quizQuestions.length})</h3>
                                <div className="space-y-2 max-h-[400px] overflow-y-auto">
                                    {quizQuestions.length === 0 ? (
                                        <p className="text-white/40 text-sm py-4">ยังไม่มีคำถาม — เพิ่มด้านบน</p>
                                    ) : (
                                        quizQuestions.map(q => (
                                            <div key={q.id} className="flex items-start justify-between gap-4 p-4 bg-slate-900/40 rounded-xl border border-white/5">
                                                <div className="min-w-0 flex-1">
                                                    <p className="font-medium text-white truncate">{q.question}</p>
                                                    <p className="text-xs text-white/50 mt-1">หมวด: {q.category} · คำตอบที่ถูก: ข้อ {q.correctIndex + 1}</p>
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={() => handleDeleteQuizQuestion(q.id)}
                                                    className="p-2 text-red-400 hover:bg-red-500/10 rounded-lg shrink-0"
                                                    title="ลบ"
                                                >
                                                    <Trash2 className="w-5 h-5" />
                                                </button>
                                            </div>
                                        ))
                                    )}
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'quests' && (
                        <div className="space-y-6">
                            <p className="text-white/60 text-sm">จัดการภารกิจรายวัน/รายสัปดาห์/ครั้งเดียว — นักเรียนจะเห็นเฉพาะที่เปิดใช้งาน</p>
                            <form onSubmit={handleAddQuest} className="p-6 bg-slate-900/40 rounded-2xl border border-white/5 space-y-4">
                                <h3 className="text-lg font-bold text-white mb-2">เพิ่มภารกิจ</h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-xs text-white/60 mb-1 uppercase">ชื่อภารกิจ</label>
                                        <input type="text" value={questForm.name} onChange={e => setQuestForm(f => ({ ...f, name: e.target.value }))} placeholder="เช่น Good Morning" className="w-full px-4 py-2 bg-slate-800 border border-white/10 rounded-xl text-white placeholder-white/30" required />
                                    </div>
                                    <div>
                                        <label className="block text-xs text-white/60 mb-1 uppercase">คำอธิบาย</label>
                                        <input type="text" value={questForm.description} onChange={e => setQuestForm(f => ({ ...f, description: e.target.value }))} placeholder="เช่น Log in to Classroom Legends" className="w-full px-4 py-2 bg-slate-800 border border-white/10 rounded-xl text-white placeholder-white/30" />
                                    </div>
                                    <div>
                                        <label className="block text-xs text-white/60 mb-1 uppercase">ประเภท</label>
                                        <select value={questForm.type} onChange={e => setQuestForm(f => ({ ...f, type: e.target.value }))} className="w-full px-4 py-2 bg-slate-800 border border-white/10 rounded-xl text-white">
                                            <option value="daily">รายวัน (daily)</option>
                                            <option value="weekly">รายสัปดาห์ (weekly)</option>
                                            <option value="onetime">ครั้งเดียว (onetime)</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-xs text-white/60 mb-1 uppercase">เงื่อนไข (requirement)</label>
                                        <select value={questForm.requirementType} onChange={e => setQuestForm(f => ({ ...f, requirementType: e.target.value }))} className="w-full px-4 py-2 bg-slate-800 border border-white/10 rounded-xl text-white">
                                            <option value="login">เข้าสู่ระบบ (login)</option>
                                            <option value="pull">สุ่มกาชา (pull)</option>
                                            <option value="pull_ten">สุ่ม 10 ครั้ง (pull_ten)</option>
                                            <option value="earn_points">ได้คะแนน (earn_points)</option>
                                            <option value="collect_characters">เก็บตัวละคร (collect_characters)</option>
                                            <option value="collect_rarity">เก็บตามความหายาก (collect_rarity)</option>
                                            <option value="login_days">เข้าสู่ระบบ N วัน (login_days)</option>
                                            <option value="register">ลงทะเบียน (register)</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-xs text-white/60 mb-1 uppercase">จำนวน (count)</label>
                                        <input type="number" min={1} value={questForm.requirementCount} onChange={e => setQuestForm(f => ({ ...f, requirementCount: e.target.value }))} className="w-full px-4 py-2 bg-slate-800 border border-white/10 rounded-xl text-white" />
                                    </div>
                                    {questForm.requirementType === 'collect_rarity' && (
                                        <div>
                                            <label className="block text-xs text-white/60 mb-1 uppercase">ความหายาก (rarity)</label>
                                            <select value={questForm.requirementRarity} onChange={e => setQuestForm(f => ({ ...f, requirementRarity: e.target.value }))} className="w-full px-4 py-2 bg-slate-800 border border-white/10 rounded-xl text-white">
                                                <option value={3}>3★</option>
                                                <option value={4}>4★</option>
                                                <option value={5}>5★</option>
                                            </select>
                                        </div>
                                    )}
                                    <div>
                                        <label className="block text-xs text-white/60 mb-1 uppercase">รางวัลชนิด</label>
                                        <select value={questForm.rewardType} onChange={e => setQuestForm(f => ({ ...f, rewardType: e.target.value }))} className="w-full px-4 py-2 bg-slate-800 border border-white/10 rounded-xl text-white">
                                            <option value="points">คะแนน (points)</option>
                                            <option value="stardust">เศษดาว (stardust)</option>
                                            <option value="ticket">ตั๋ว (ticket)</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-xs text-white/60 mb-1 uppercase">จำนวนรางวัล</label>
                                        <input type="number" min={0} value={questForm.rewardValue} onChange={e => setQuestForm(f => ({ ...f, rewardValue: e.target.value }))} className="w-full px-4 py-2 bg-slate-800 border border-white/10 rounded-xl text-white" />
                                    </div>
                                    <div>
                                        <label className="block text-xs text-white/60 mb-1 uppercase">ลำดับ (sortOrder)</label>
                                        <input type="number" min={0} value={questForm.sortOrder} onChange={e => setQuestForm(f => ({ ...f, sortOrder: e.target.value }))} className="w-full px-4 py-2 bg-slate-800 border border-white/10 rounded-xl text-white" />
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <label className="flex items-center gap-2 text-white/80 cursor-pointer">
                                            <input type="checkbox" checked={questForm.isActive} onChange={e => setQuestForm(f => ({ ...f, isActive: e.target.checked }))} className="accent-amber-500" />
                                            เปิดใช้งาน
                                        </label>
                                        <label className="flex items-center gap-2 text-white/80 cursor-pointer">
                                            <input type="checkbox" checked={questForm.isClaimable} onChange={e => setQuestForm(f => ({ ...f, isClaimable: e.target.checked }))} className="accent-amber-500" />
                                            รับรางวัลอัตโนมัติ
                                        </label>
                                    </div>
                                </div>
                                <button type="submit" className="px-6 py-2 bg-amber-500 hover:bg-amber-400 text-slate-900 font-bold rounded-xl transition-all">เพิ่มภารกิจ</button>
                            </form>
                            <div className="overflow-x-auto rounded-xl border border-white/5 bg-slate-900/40">
                                <table className="w-full text-left text-sm">
                                    <thead>
                                        <tr className="border-b border-white/5 text-white/50 text-xs uppercase">
                                            <th className="p-4">ชื่อ</th>
                                            <th className="p-4">ประเภท</th>
                                            <th className="p-4">รางวัล</th>
                                            <th className="p-4">สถานะ</th>
                                            <th className="p-4 w-20"></th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {quests.map(q => (
                                            <tr key={q.id} className="border-b border-white/5">
                                                <td className="p-4 font-medium text-white">{q.name}</td>
                                                <td className="p-4 text-white/60">{q.type}</td>
                                                <td className="p-4">{q.rewardValue} {q.rewardType}</td>
                                                <td className="p-4">{q.isActive ? <span className="text-emerald-400">เปิด</span> : <span className="text-white/40">ปิด</span>}</td>
                                                <td className="p-4">
                                                    <button onClick={async () => { if (confirm('ลบภารกิจนี้?')) { await deleteQuest(q.id); setQuests(prev => prev.filter(x => x.id !== q.id)) } }} className="p-2 text-red-400 hover:bg-red-500/10 rounded-lg">
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                            {quests.length === 0 && <p className="text-white/40 py-4">ยังไม่มีภารกิจ — ใช้สคริปต์ seed หรือเพิ่มจากแอปภายหลัง</p>}
                        </div>
                    )}

                    {activeTab === 'shop' && (
                        <div className="space-y-6">
                            <p className="text-white/60 text-sm">จัดการสินค้าในร้าน — นักเรียนใช้เศษดาว (stardust) แลก</p>
                            <form onSubmit={handleAddShopItem} className="p-6 bg-slate-900/40 rounded-2xl border border-white/5 space-y-4">
                                <h3 className="text-lg font-bold text-white mb-2">เพิ่มสินค้า</h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-xs text-white/60 mb-1 uppercase">ชื่อสินค้า</label>
                                        <input type="text" value={shopForm.name} onChange={e => setShopForm(f => ({ ...f, name: e.target.value }))} placeholder="เช่น Single Pull Ticket" className="w-full px-4 py-2 bg-slate-800 border border-white/10 rounded-xl text-white placeholder-white/30" required />
                                    </div>
                                    <div>
                                        <label className="block text-xs text-white/60 mb-1 uppercase">คำอธิบาย</label>
                                        <input type="text" value={shopForm.description} onChange={e => setShopForm(f => ({ ...f, description: e.target.value }))} placeholder="เช่น ตั๋วสุ่ม 1 ครั้ง" className="w-full px-4 py-2 bg-slate-800 border border-white/10 rounded-xl text-white placeholder-white/30" />
                                    </div>
                                    <div>
                                        <label className="block text-xs text-white/60 mb-1 uppercase">ราคา (cost)</label>
                                        <input type="number" min={0} value={shopForm.cost} onChange={e => setShopForm(f => ({ ...f, cost: e.target.value }))} className="w-full px-4 py-2 bg-slate-800 border border-white/10 rounded-xl text-white" />
                                    </div>
                                    <div>
                                        <label className="block text-xs text-white/60 mb-1 uppercase">ใช้จ่ายด้วย (costType)</label>
                                        <select value={shopForm.costType} onChange={e => setShopForm(f => ({ ...f, costType: e.target.value }))} className="w-full px-4 py-2 bg-slate-800 border border-white/10 rounded-xl text-white">
                                            <option value="stardust">เศษดาว (stardust)</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-xs text-white/60 mb-1 uppercase">ประเภทสินค้า (type)</label>
                                        <select value={shopForm.type} onChange={e => setShopForm(f => ({ ...f, type: e.target.value }))} className="w-full px-4 py-2 bg-slate-800 border border-white/10 rounded-xl text-white">
                                            <option value="gacha_ticket">ตั๋วกาชา (gacha_ticket)</option>
                                            <option value="character_selector">ตัวเลือกตัวละคร (character_selector)</option>
                                            <option value="pity_shield">โล่ pity (pity_shield)</option>
                                            <option value="double_points">คะแนนสองเท่า (double_points)</option>
                                            <option value="luck_boost">เพิ่มโชค (luck_boost)</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-xs text-white/60 mb-1 uppercase">ไอคอน (emoji)</label>
                                        <input type="text" value={shopForm.icon} onChange={e => setShopForm(f => ({ ...f, icon: e.target.value }))} placeholder="🎫" className="w-full px-4 py-2 bg-slate-800 border border-white/10 rounded-xl text-white" />
                                    </div>
                                    <div>
                                        <label className="block text-xs text-white/60 mb-1 uppercase">สต็อก (-1 = ไม่จำกัด)</label>
                                        <input type="number" min={-1} value={shopForm.stock === -1 ? '' : shopForm.stock} onChange={e => setShopForm(f => ({ ...f, stock: e.target.value === '' ? -1 : parseInt(e.target.value, 10) || 0 }))} placeholder="-1" className="w-full px-4 py-2 bg-slate-800 border border-white/10 rounded-xl text-white" />
                                    </div>
                                    {shopForm.type === 'double_points' && (
                                        <div>
                                            <label className="block text-xs text-white/60 mb-1 uppercase">ระยะเวลา (ชม.)</label>
                                            <input type="number" min={1} value={shopForm.duration} onChange={e => setShopForm(f => ({ ...f, duration: e.target.value }))} className="w-full px-4 py-2 bg-slate-800 border border-white/10 rounded-xl text-white" />
                                        </div>
                                    )}
                                    {shopForm.type === 'character_selector' && (
                                        <div>
                                            <label className="block text-xs text-white/60 mb-1 uppercase">ความหายาก (rarity)</label>
                                            <select value={shopForm.rarity} onChange={e => setShopForm(f => ({ ...f, rarity: e.target.value }))} className="w-full px-4 py-2 bg-slate-800 border border-white/10 rounded-xl text-white">
                                                <option value={3}>3★</option>
                                                <option value={4}>4★</option>
                                                <option value={5}>5★</option>
                                            </select>
                                        </div>
                                    )}
                                    {shopForm.type === 'gacha_ticket' && (
                                        <div>
                                            <label className="block text-xs text-white/60 mb-1 uppercase">จำนวนครั้งสุ่ม (pulls)</label>
                                            <input type="number" min={1} value={shopForm.pulls} onChange={e => setShopForm(f => ({ ...f, pulls: e.target.value }))} className="w-full px-4 py-2 bg-slate-800 border border-white/10 rounded-xl text-white" />
                                        </div>
                                    )}
                                </div>
                                <button type="submit" className="px-6 py-2 bg-amber-500 hover:bg-amber-400 text-slate-900 font-bold rounded-xl transition-all">เพิ่มสินค้า</button>
                            </form>
                            <div className="overflow-x-auto rounded-xl border border-white/5 bg-slate-900/40">
                                <table className="w-full text-left text-sm">
                                    <thead>
                                        <tr className="border-b border-white/5 text-white/50 text-xs uppercase">
                                            <th className="p-4">ไอคอน / ชื่อ</th>
                                            <th className="p-4">ราคา</th>
                                            <th className="p-4">ประเภท</th>
                                            <th className="p-4 w-20"></th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {shopItems.map(item => (
                                            <tr key={item.id} className="border-b border-white/5">
                                                <td className="p-4">
                                                    <span className="text-2xl mr-2">{item.icon || '🎁'}</span>
                                                    <span className="font-medium text-white">{item.name}</span>
                                                </td>
                                                <td className="p-4 text-amber-400">{item.cost} {item.costType}</td>
                                                <td className="p-4 text-white/60">{item.type}</td>
                                                <td className="p-4">
                                                    <button onClick={async () => { if (confirm('ลบสินค้านี้?')) { await deleteShopItem(item.id); setShopItems(prev => prev.filter(x => x.id !== item.id)) } }} className="p-2 text-red-400 hover:bg-red-500/10 rounded-lg">
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                            {shopItems.length === 0 && <p className="text-white/40 py-4">ยังไม่มีสินค้า — ใช้สคริปต์ seed หรือเพิ่มจากแอปภายหลัง</p>}
                        </div>
                    )}

                    {activeTab === 'announcements' && (
                        <div className="space-y-6">
                            <p className="text-white/60 text-sm">โพสต์ประกาศสั้น — นักเรียนจะเห็นประกาศล่าสุดที่เปิดใช้งานบนโฮมหรือแถบด้านบน</p>
                            <form onSubmit={handleAddAnnouncement} className="p-6 bg-slate-900/40 rounded-2xl border border-white/5 space-y-4">
                                <h3 className="text-lg font-bold text-white mb-2">เพิ่มประกาศ</h3>
                                <div>
                                    <label className="block text-xs text-white/60 mb-1 uppercase">หัวข้อ</label>
                                    <input type="text" value={announcementForm.title} onChange={e => setAnnouncementForm(f => ({ ...f, title: e.target.value }))} placeholder="เช่น กิจกรรมพิเศษวันศุกร์" className="w-full px-4 py-2 bg-slate-800 border border-white/10 rounded-xl text-white placeholder-white/30" required />
                                </div>
                                <div>
                                    <label className="block text-xs text-white/60 mb-1 uppercase">เนื้อหา</label>
                                    <textarea value={announcementForm.body} onChange={e => setAnnouncementForm(f => ({ ...f, body: e.target.value }))} placeholder="รายละเอียดสั้นๆ" rows={3} className="w-full px-4 py-2 bg-slate-800 border border-white/10 rounded-xl text-white placeholder-white/30 resize-none" />
                                </div>
                                <label className="flex items-center gap-2 text-white/80 cursor-pointer">
                                    <input type="checkbox" checked={announcementForm.isActive} onChange={e => setAnnouncementForm(f => ({ ...f, isActive: e.target.checked }))} className="accent-amber-500" />
                                    แสดงให้นักเรียนเห็น
                                </label>
                                <button type="submit" className="px-6 py-2 bg-amber-500 hover:bg-amber-400 text-slate-900 font-bold rounded-xl transition-all">โพสต์ประกาศ</button>
                            </form>
                            <div className="overflow-x-auto rounded-xl border border-white/5 bg-slate-900/40">
                                <table className="w-full text-left text-sm">
                                    <thead>
                                        <tr className="border-b border-white/5 text-white/50 text-xs uppercase">
                                            <th className="p-4">หัวข้อ</th>
                                            <th className="p-4">สถานะ</th>
                                            <th className="p-4 w-20"></th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {announcements.map(a => (
                                            <tr key={a.id} className="border-b border-white/5">
                                                <td className="p-4 font-medium text-white">{a.title}</td>
                                                <td className="p-4">{a.isActive !== false ? <span className="text-emerald-400">แสดง</span> : <span className="text-white/40">ปิด</span>}</td>
                                                <td className="p-4 flex gap-2">
                                                    <button onClick={async () => { const on = !(a.isActive !== false); await updateAnnouncement(a.id, { isActive: on }); setAnnouncements(prev => prev.map(x => x.id === a.id ? { ...x, isActive: on } : x)) }} className="p-2 text-amber-400 hover:bg-amber-500/10 rounded-lg" title={a.isActive !== false ? 'ปิดการแสดง' : 'เปิดแสดง'}>
                                                        <Power className="w-4 h-4" />
                                                    </button>
                                                    <button onClick={async () => { if (confirm('ลบประกาศนี้?')) { await deleteAnnouncement(a.id); setAnnouncements(prev => prev.filter(x => x.id !== a.id)) } }} className="p-2 text-red-400 hover:bg-red-500/10 rounded-lg">
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                            {announcements.length === 0 && <p className="text-white/40 py-4">ยังไม่มีประกาศ</p>}
                        </div>
                    )}

                    {activeTab === 'admin' && (
                        <div className="space-y-6">
                            <p className="text-white/60 text-sm">เพิ่มแอดมินได้สองวิธี: ใส่รหัสด้านล่าง หรือเลือกจากรายชื่อนักเรียน/ผู้ใช้แล้วกด &quot;ตั้งเป็นแอดมิน&quot;</p>
                            <form onSubmit={handleAddAdmin} className="p-6 bg-slate-900/40 rounded-2xl border border-white/5 flex flex-wrap items-end gap-4">
                                <div>
                                    <label className="block text-xs text-white/60 mb-1 uppercase">รหัสแอดมิน (เช่น T002)</label>
                                    <input type="text" value={adminFormId} onChange={e => setAdminFormId(e.target.value)} placeholder="T002" className="w-40 px-4 py-2 bg-slate-800 border border-white/10 rounded-xl text-white placeholder-white/30 uppercase" />
                                </div>
                                <button type="submit" className="px-6 py-2 bg-amber-500 hover:bg-amber-400 text-slate-900 font-bold rounded-xl transition-all">เพิ่มแอดมิน</button>
                            </form>

                            <div>
                                <h3 className="text-lg font-bold text-white mb-3">ตั้งเป็นแอดมินจากรายชื่อนักเรียน</h3>
                                <div className="overflow-x-auto rounded-xl border border-white/5 bg-slate-900/40">
                                    <table className="w-full text-left text-sm">
                                        <thead>
                                            <tr className="border-b border-white/5 text-white/50 text-xs uppercase">
                                                <th className="p-4">ชื่อ</th>
                                                <th className="p-4">รหัส</th>
                                                <th className="p-4">ห้อง</th>
                                                <th className="p-4">สถานะ</th>
                                                <th className="p-4 text-right">ดำเนินการ</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {filteredStudents.map((s) => {
                                                const sid = s.studentId || s.id
                                                const isAdmin = sid === 'T001' || teachersList.some((t) => (t.id || t.teacherId) === sid)
                                                return (
                                                    <tr key={s.id} className="border-b border-white/5">
                                                        <td className="p-4 font-medium text-white">{s.name}</td>
                                                        <td className="p-4 font-mono text-white/80">{sid}</td>
                                                        <td className="p-4 text-white/60">{s.classroom || '-'}</td>
                                                        <td className="p-4">{isAdmin ? <span className="text-amber-400 font-medium">แอดมิน</span> : <span className="text-white/40">นักเรียน</span>}</td>
                                                        <td className="p-4 text-right">
                                                            {sid === 'T001' ? (
                                                                <span className="text-white/40 text-xs">ครูหลัก</span>
                                                            ) : isAdmin ? (
                                                                <button type="button" onClick={async () => { if (confirm(`ถอดสิทธิ์แอดมิน "${s.name}"?`)) { await deleteTeacher(sid); setTeachersList(prev => prev.filter((t) => (t.id || t.teacherId) !== sid)) } }} className="px-3 py-1.5 text-red-400 hover:bg-red-500/10 rounded-lg text-xs font-medium">
                                                                    ถอดสิทธิ์แอดมิน
                                                                </button>
                                                            ) : (
                                                                <button type="button" onClick={async () => { try { await addTeacher(sid, s.name); const list = await getTeachers(); setTeachersList(list) } catch (err) { alert(err?.message || 'ตั้งเป็นแอดมินไม่สำเร็จ') } }} className="px-3 py-1.5 bg-amber-500/20 hover:bg-amber-500/30 text-amber-400 rounded-lg text-xs font-medium border border-amber-500/30">
                                                                    ตั้งเป็นแอดมิน
                                                                </button>
                                                            )}
                                                        </td>
                                                    </tr>
                                                )
                                            })}
                                        </tbody>
                                    </table>
                                </div>
                                {filteredStudents.length === 0 && <p className="text-white/40 py-4">ไม่มีรายชื่อนักเรียน (ลองเลือกห้องหรือโหลดข้อมูลใหม่)</p>}
                            </div>

                            <h3 className="text-lg font-bold text-white mb-3">รายการแอดมินปัจจุบัน</h3>
                            <div className="overflow-x-auto rounded-xl border border-white/5 bg-slate-900/40">
                                <table className="w-full text-left text-sm">
                                    <thead>
                                        <tr className="border-b border-white/5 text-white/50 text-xs uppercase">
                                            <th className="p-4">รหัส</th>
                                            <th className="p-4">ชื่อ</th>
                                            <th className="p-4 w-20"></th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        <tr className="border-b border-white/5">
                                            <td className="p-4 font-mono font-bold text-amber-400">T001</td>
                                            <td className="p-4 text-white/60">ครูหลัก (ไม่สามารถลบได้)</td>
                                            <td className="p-4"></td>
                                        </tr>
                                        {teachersList.filter((t) => (t.id || t.teacherId) !== 'T001').map((t) => (
                                            <tr key={t.id || t.teacherId} className="border-b border-white/5">
                                                <td className="p-4 font-mono text-white">{t.id || t.teacherId}</td>
                                                <td className="p-4 text-white/60">{t.name || '-'}</td>
                                                <td className="p-4">
                                                    <button onClick={async () => { if (confirm('ลบสิทธิ์แอดมินนี้?')) { await deleteTeacher(t.id || t.teacherId); setTeachersList(prev => prev.filter(x => (x.id || x.teacherId) !== (t.id || t.teacherId))) } }} className="p-2 text-red-400 hover:bg-red-500/10 rounded-lg">
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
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
                onLogBehavior={() => setShowBehaviorModal(true)}
                onGiveCard={() => showStudentDetail && setShowGiveCardForStudent(showStudentDetail)}
                onGenerateQR={(docId) => {
                    const s = students.find(s => s.id === docId)
                    if (s) setShowQRGenerator({ student: s })
                }}
                onSetPassword={async (docId, newPassword) => {
                    await updateStudentPassword(docId, newPassword)
                    loadData()
                }}
                onPrintBarcode={(student) => setShowBarcodePrint([student])}
                onDeleteStudent={(student) => {
                    handleDeleteStudent(student.id, student.name)
                    setShowStudentDetail(null)
                }}
                onProfileUpdated={(updated) => {
                    setStudents(prev => prev.map(s => s.id === updated.id ? { ...s, ...updated } : s))
                    setShowStudentDetail(prev => prev?.id === updated.id ? { ...prev, ...updated } : prev)
                }}
            />

            <AnimatePresence>
                {showGiveCardForStudent && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md p-4"
                        onClick={() => setShowGiveCardForStudent(null)}
                    >
                        <motion.div
                            initial={{ scale: 0.95 }}
                            animate={{ scale: 1 }}
                            exit={{ scale: 0.95 }}
                            onClick={e => e.stopPropagation()}
                            className="bg-slate-900 rounded-2xl border border-amber-500/30 max-w-lg w-full max-h-[80vh] overflow-hidden flex flex-col"
                        >
                            <div className="p-4 border-b border-white/10 flex items-center justify-between">
                                <h3 className="text-lg font-bold text-white">มอบการ์ดแรร์ให้ {showGiveCardForStudent.name}</h3>
                                <button type="button" onClick={() => setShowGiveCardForStudent(null)} className="p-2 text-white/50 hover:text-white rounded-lg">
                                    <X className="w-5 h-5" />
                                </button>
                            </div>
                            <div className="p-4 overflow-y-auto flex-1">
                                <p className="text-white/60 text-sm mb-3">เลือกตัวละครที่จะมอบให้</p>

                                {/* Rare Cards 6★ Section */}
                                {rareCards.length > 0 && (
                                    <>
                                        <div className="flex items-center gap-2 mb-3">
                                            <div className="w-1 h-5 bg-gradient-to-b from-amber-400 to-yellow-500 rounded-full" />
                                            <span className="text-amber-400 text-xs font-bold uppercase tracking-wider">การ์ดแรร์ 6★ พิเศษ</span>
                                        </div>
                                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-5">
                                            {rareCards.map(rc => (
                                                <button
                                                    key={rc.id}
                                                    type="button"
                                                    onClick={async () => {
                                                        try {
                                                            await giveRareCardToStudent(showGiveCardForStudent.id, rc, user?.studentId || 'T001')
                                                            const newEntry = { charId: rc.id, theme: 'rare', rarity: 6, isRare: true, obtainedAt: new Date().toISOString(), isUsed: false, givenBy: user?.studentId || 'T001' }
                                                            setStudents(prev => prev.map(s => s.id === showGiveCardForStudent.id ? { ...s, inventory: [...(s.inventory || []), newEntry] } : s))
                                                            setShowStudentDetail(prev => prev?.id === showGiveCardForStudent.id ? { ...prev, inventory: [...(prev.inventory || []), newEntry] } : prev)
                                                            setShowGiveCardForStudent(null)
                                                            loadData()
                                                        } catch (e) {
                                                            alert(e?.message || 'มอบการ์ดไม่สำเร็จ')
                                                        }
                                                    }}
                                                    className="flex flex-col items-center gap-1.5 p-3 rounded-xl bg-gradient-to-b from-amber-500/10 to-yellow-900/10 hover:from-amber-500/20 hover:to-yellow-900/20 border border-amber-500/30 text-left transition-all shadow-lg hover:shadow-amber-500/20"
                                                >
                                                    {rc.imageUrl ? (
                                                        <img src={rc.imageUrl} alt="" className="w-12 h-12 rounded-lg object-cover ring-2 ring-amber-500/50" />
                                                    ) : (
                                                        <div className="w-12 h-12 rounded-lg bg-amber-500/20 flex items-center justify-center">
                                                            <Star className="w-6 h-6 text-amber-400" />
                                                        </div>
                                                    )}
                                                    <span className="text-xs font-bold text-amber-300 truncate w-full text-center">{rc.name}</span>
                                                    <span className="text-[10px] text-amber-500 font-bold">★★★★★★</span>
                                                </button>
                                            ))}
                                        </div>
                                    </>
                                )}

                                {/* Regular 4-5★ Section */}
                                <div className="flex items-center gap-2 mb-3">
                                    <div className="w-1 h-5 bg-gradient-to-b from-purple-400 to-blue-500 rounded-full" />
                                    <span className="text-white/60 text-xs font-bold uppercase tracking-wider">ตัวละคร 4★ / 5★</span>
                                </div>
                                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                                    {characters.filter(c => c.rarity === 4 || c.rarity === 5).map(char => (
                                        <button
                                            key={char.id}
                                            type="button"
                                            onClick={async () => {
                                                try {
                                                    await giveCardToStudent(showGiveCardForStudent.id, char)
                                                    const newEntry = { charId: char.id, theme: char.theme, rarity: char.rarity ?? 3, obtainedAt: new Date().toISOString() }
                                                    setStudents(prev => prev.map(s => s.id === showGiveCardForStudent.id ? { ...s, inventory: [...(s.inventory || []), newEntry] } : s))
                                                    setShowStudentDetail(prev => prev?.id === showGiveCardForStudent.id ? { ...prev, inventory: [...(prev.inventory || []), newEntry] } : prev)
                                                    setShowGiveCardForStudent(null)
                                                    loadData()
                                                } catch (e) {
                                                    alert(e?.message || 'มอบการ์ดไม่สำเร็จ')
                                                }
                                            }}
                                            className="flex flex-col items-center gap-1.5 p-3 rounded-xl bg-slate-800 hover:bg-slate-700 border border-white/5 text-left transition-colors"
                                        >
                                            {char.imageUrl ? (
                                                <img src={char.imageUrl} alt="" className="w-12 h-12 rounded-lg object-cover" />
                                            ) : (
                                                <div className="w-12 h-12 rounded-lg bg-white/10 flex items-center justify-center text-2xl">?</div>
                                            )}
                                            <span className="text-xs font-medium text-white truncate w-full text-center">{char.name}</span>
                                            <span className="text-[10px] text-amber-400">{'★'.repeat(char.rarity || 3)}</span>
                                        </button>
                                    ))}
                                </div>
                                {characters.filter(c => c.rarity === 4 || c.rarity === 5).length === 0 && rareCards.length === 0 && (
                                    <p className="text-white/40 text-sm py-4 text-center">ยังไม่มีตัวละคร 4★ / 5★ หรือการ์ดแรร์ 6★ — เพิ่มจากแท็บตัวละครหรือการ์ดแรร์ก่อน</p>
                                )}
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            <StudentExcelImport
                isOpen={showExcelImport}
                onClose={() => setShowExcelImport(false)}
                onSuccess={() => { setShowExcelImport(false); loadData() }}
            />

            <BarcodePrintModal
                isOpen={Array.isArray(showBarcodePrint) && showBarcodePrint.length > 0}
                onClose={() => setShowBarcodePrint(null)}
                students={showBarcodePrint || []}
            />

            <CharacterExcelImport
                isOpen={showCharacterImport}
                onClose={() => setShowCharacterImport(false)}
                onSuccess={() => { setShowCharacterImport(false); loadData() }}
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
