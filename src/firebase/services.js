import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  query,
  where,
  writeBatch,
  deleteDoc,
  addDoc,
  orderBy,
  increment,
  runTransaction,
  limit as firestoreLimit,
  Timestamp
} from 'firebase/firestore'
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage'
import { db, storage } from './config'

const STUDENTS_COLLECTION = 'students'
const CHARACTERS_COLLECTION = 'characters'
const BANNERS_COLLECTION = 'banners'
const ACHIEVEMENTS_COLLECTION = 'achievements'
const QUESTS_COLLECTION = 'quests'
const LEADERBOARD_CACHES_COLLECTION = 'leaderboard_caches'
const ALBUM_SETS_COLLECTION = 'album_sets'
const STUDENT_SET_PROGRESS_COLLECTION = 'student_set_progress'
const RECENT_ACTIVITY_COLLECTION = 'recent_activity'
const POINT_TEMPLATES_COLLECTION = 'point_templates'
const BEHAVIOR_CATEGORIES_COLLECTION = 'behavior_categories'
const BEHAVIOR_LOGS_COLLECTION = 'behavior_logs'
const POINT_TRANSACTIONS_COLLECTION = 'point_transactions'
const TRADES_COLLECTION = 'trades'
const SHOP_ITEMS_COLLECTION = 'shop_items'
const REWARDS_COLLECTION = 'rewards'
const REDEMPTIONS_COLLECTION = 'redemptions'
const QUIZ_QUESTIONS_COLLECTION = 'quiz_questions'
const DAILY_GAMES_COLLECTION = 'daily_games'
const ANNOUNCEMENTS_COLLECTION = 'announcements'
const TEACHERS_COLLECTION = 'teachers'
const CARD_REDEMPTIONS_COLLECTION = 'card_redemptions'
const REQUESTS_COLLECTION = 'requests'
const ADMIN_NOTIFICATIONS_COLLECTION = 'admin_notifications'
const RARE_CARDS_COLLECTION = 'rare_cards'

// ─────────────────────────────────────────────────────────────
// Storage (อัพโหลดรูป)
// ─────────────────────────────────────────────────────────────

/**
 * อัพโหลดไฟล์รูปไป Firebase Storage แล้วได้ URL
 * @param {File} file - ไฟล์รูป (image/*)
 * @param {string} folder - โฟลเดอร์ใน Storage เช่น 'characters', 'banners'
 * @param {string} [customName] - ชื่อไฟล์ (ไม่ระบุจะใช้ timestamp)
 * @returns {Promise<string>} URL ของรูปที่อัพโหลดแล้ว
 */
export async function uploadImage(file, folder = 'uploads', customName = '') {
  const name = customName || `${Date.now()}_${file.name.replace(/\s/g, '_')}`
  const path = `${folder}/${name}`
  const storageRef = ref(storage, path)
  await uploadBytesResumable(storageRef, file)
  const url = await getDownloadURL(storageRef)
  return url
}

// ─────────────────────────────────────────────────────────────
// Student CRUD
// ─────────────────────────────────────────────────────────────

/**
 * Get all students
 * @returns {Promise<Array<{ id: string, studentId: string, name: string, points: number, inventory: array, pityCounter: number }>>}
 */
export async function getAllStudents() {
  const q = query(collection(db, STUDENTS_COLLECTION))
  const snapshot = await getDocs(q)
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }))
}

/**
 * Delete a student document by docId
 * @param {string} docId
 */
export async function deleteStudent(docId) {
  await deleteDoc(doc(db, STUDENTS_COLLECTION, docId))
}


/**
 * Get student document by studentId
 * @param {string} studentId
 * @returns {Promise<{ id: string, studentId: string, name: string, points: number, inventory: array, pityCounter: number } | null>}
 */
export async function getStudent(studentId) {
  const q = query(
    collection(db, STUDENTS_COLLECTION),
    where('studentId', '==', studentId)
  )
  const snapshot = await getDocs(q)
  if (snapshot.empty) return null
  const docSnap = snapshot.docs[0]
  return { id: docSnap.id, ...docSnap.data() }
}

/**
 * Get or create student by studentId (for login / first access)
 * รหัสผ่านนักเรียน: ใช้เลขวันเดือนปีเกิด (ครูกรอกในช่อง วันเดือนปีเกิด)
 * @param {string} studentId - รหัสประจำตัวนักเรียน
 * @param {string} name
 * @param {string} [initialPassword] - รหัสผ่านเริ่มต้น (แนะนำเป็นวันเดือนปีเกิด เช่น 01022532)
 * @param {string} [dob] - วันเดือนปีเกิด (เก็บในโปรไฟล์)
 * @param {string} [classroom] - ห้องเรียน
 * @returns {Promise<object>}
 */
export async function getOrCreateStudent(studentId, name = 'Student', initialPassword = '', dob = '', classroom = '') {
  const existing = await getStudent(studentId)
  if (existing) return existing

  const docRef = doc(collection(db, STUDENTS_COLLECTION))
  const pwd = typeof initialPassword === 'string' ? initialPassword : ''
  const dobVal = (typeof dob === 'string' && dob) ? dob : pwd
  const data = {
    studentId,
    name,
    points: 0,
    stardust: 0,
    inventory: [],
    pityCounter: 0,
    bannerPity: {},
    password: pwd,
    phone: '',
    dob: dobVal,
    classroom: typeof classroom === 'string' ? classroom : ''
  }
  await setDoc(docRef, data)
  return { id: docRef.id, ...data }
}

/**
 * Set (create or overwrite) a student with document ID = studentId for easy login.
 * Use this when seeding from a list of names and IDs so doc ID matches Student ID.
 * @param {string} studentId - Same as document ID
 * @param {object} data - { name, points?: 160, pityCounter?: 0, inventory?: [], password?, dob?, classroom? }
 * @returns {Promise<void>}
 */
export async function setStudentByStudentId(studentId, data = {}) {
  const ref = doc(db, STUDENTS_COLLECTION, studentId)
  const payload = {
    studentId,
    name: data.name ?? 'Student',
    points: data.points ?? 160,
    pityCounter: data.pityCounter ?? 0,
    inventory: Array.isArray(data.inventory) ? data.inventory : [],
    bannerPity: data.bannerPity ?? {},
    password: data.password ?? '',
    phone: data.phone ?? '',
    dob: data.dob ?? '',
    classroom: data.classroom ?? '',
  }
  await setDoc(ref, payload)
}

/**
 * อัปเดตข้อมูลนักเรียน (ชื่อ ห้อง วันเดือนปีเกิด/รหัสผ่าน) โดยไม่เปลี่ยน points/inventory
 * @param {string} studentDocId - Firestore document ID
 * @param {object} updates - { name?, classroom?, dob?, password? }
 */
export async function updateStudentProfile(studentDocId, updates) {
  const ref = doc(db, STUDENTS_COLLECTION, studentDocId)
  const snap = await getDoc(ref)
  if (!snap.exists()) throw new Error('Student not found')
  const allowed = {}
  if (updates.name != null) allowed.name = String(updates.name)
  if (updates.classroom != null) allowed.classroom = String(updates.classroom)
  if (updates.dob != null) allowed.dob = String(updates.dob)
  if (updates.password != null) allowed.password = String(updates.password)
  if (Object.keys(allowed).length === 0) return
  await updateDoc(ref, allowed)
}

/**
 * นำเข้านักเรียนจาก array (ใช้จาก Excel/CSV) — มีอยู่แล้วจะอัปเดตชื่อ/ห้อง/รหัสผ่าน
 * @param {Array<{ studentId: string, name: string, classroom?: string, dob?: string }>} rows - เรียงตามห้องได้
 * @returns {Promise<{ created: number, updated: number, errors: string[] }>}
 */
export async function importStudents(rows) {
  let created = 0
  let updated = 0
  const errors = []
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i]
    const studentId = String(row.studentId ?? '').trim()
    const name = String(row.name ?? '').trim() || `นักเรียน ${studentId}`
    const classroom = String(row.classroom ?? '').trim()
    const dob = String(row.dob ?? row.password ?? '').trim()
    const password = dob || ''
    if (!studentId) {
      errors.push(`แถว ${i + 2}: ไม่มีรหัสประจำตัว`)
      continue
    }
    try {
      const existing = await getStudent(studentId)
      if (existing) {
        await updateStudentProfile(existing.id, { name, classroom, dob: dob || undefined, password: password || undefined })
        updated++
      } else {
        await getOrCreateStudent(studentId, name, password, dob, classroom)
        created++
      }
    } catch (e) {
      errors.push(`แถว ${i + 2} (${studentId}): ${e.message}`)
    }
  }
  return { created, updated, errors }
}

/**
 * ตั้งหรือเปลี่ยนรหัสผ่านนักเรียน (ครูใช้)
 * @param {string} studentDocId - Firestore document ID
 * @param {string} newPassword
 */
export async function updateStudentPassword(studentDocId, newPassword) {
  const ref = doc(db, STUDENTS_COLLECTION, studentDocId)
  const snap = await getDoc(ref)
  if (!snap.exists()) throw new Error('Student not found')
  await updateDoc(ref, { password: String(newPassword ?? '') })
}

/**
 * Register a new student
 * @param {object} data - { studentId, password, name, phone, dob, classroom }
 * @returns {Promise<object>}
 */
export async function registerStudent(data) {
  const { studentId, password, name, phone, dob, classroom } = data

  const existing = await getStudent(studentId)
  if (existing) {
    throw new Error('Student ID already exists')
  }

  const docRef = doc(collection(db, STUDENTS_COLLECTION))
  const newStudent = {
    studentId,
    password, // Storing as plain text for this demo as requested
    name,
    phone,
    dob,
    classroom,
    points: 0,
    inventory: [],
    pityCounter: 0,
    bannerPity: {},
    createdAt: new Date().toISOString()
  }

  await setDoc(docRef, newStudent)
  return { id: docRef.id, ...newStudent }
}

/**
 * Update student points (e.g. teacher adding points)
 * @param {string} studentDocId - Firestore document ID
 * @param {number} addPoints - Points to add (can be negative to deduct)
 */
export async function updateStudentPoints(studentDocId, addPoints) {
  const ref = doc(db, STUDENTS_COLLECTION, studentDocId)
  const snap = await getDoc(ref)
  if (!snap.exists()) throw new Error('Student not found')
  const current = snap.data().points ?? 0
  await updateDoc(ref, { points: Math.max(0, current + addPoints) })
}

/**
 * Deduct points and update inventory + pity counter (for gacha).
 *
 * Supports both legacy global pity (`pityCounter`) and per-banner pity
 * (`bannerPity.{bannerId}`). When `bannerId` is provided the per-banner
 * map is updated; otherwise the legacy `pityCounter` field is used.
 *
 * @param {string} studentDocId
 * @param {number} cost - Points to deduct
 * @param {Array<{ charId: string, theme: string }>} newItems - Characters obtained
 * @param {number} newPityCounter - Updated pity counter value
 * @param {string} [bannerId] - Optional banner ID for per-banner pity
 */
export async function performGachaUpdate(studentDocId, cost, newItems, newPityCounter, bannerId) {
  const ref = doc(db, STUDENTS_COLLECTION, studentDocId)
  const snap = await getDoc(ref)
  if (!snap.exists()) throw new Error('Student not found')
  const data = snap.data()
  const currentPoints = data.points ?? 0
  const currentInventory = data.inventory ?? []
  if (currentPoints < cost) throw new Error('Not enough points')

  const obtainedAt = new Date().toISOString()
  const inventoryEntries = newItems.map(({ charId, theme }) => ({
    charId,
    theme,
    obtainedAt,
    isUsed: false,
  }))
  const updatedInventory = [...currentInventory, ...inventoryEntries]

  const currentStats = data.stats || {}
  const newTotalPulls = (currentStats.totalPulls ?? 0) + newItems.length
  const newTotalPointsSpent = (currentStats.totalPointsSpent ?? 0) + cost

  // Build the update payload
  const updatePayload = {
    points: currentPoints - cost,
    inventory: updatedInventory,
    'stats.totalPulls': newTotalPulls,
    'stats.totalPointsSpent': newTotalPointsSpent,
  }

  if (bannerId) {
    // Per-banner pity — use Firestore dot notation
    updatePayload[`bannerPity.${bannerId}`] = newPityCounter
  } else {
    // Legacy global pity (backward compat)
    updatePayload.pityCounter = newPityCounter
  }

  await updateDoc(ref, updatePayload)
}

/**
 * ครูมอบการ์ด (ตัวละคร) ให้นักเรียนโดยตรง — ไม่หักแต้ม
 * @param {string} studentDocId - Student document ID (Firestore)
 * @param {object} character - { id, name?, theme, rarity } จาก getAllCharacters
 * @returns {Promise<void>}
 */
export async function giveCardToStudent(studentDocId, character) {
  const ref = doc(db, STUDENTS_COLLECTION, studentDocId)
  const snap = await getDoc(ref)
  if (!snap.exists()) throw new Error('ไม่พบนักเรียน')
  const data = snap.data()
  const currentInventory = data.inventory ?? []
  const obtainedAt = new Date().toISOString()
  const entry = {
    charId: character.id,
    theme: character.theme || 'football',
    rarity: character.rarity ?? 3,
    obtainedAt,
    isUsed: false,
  }
  await updateDoc(ref, { inventory: [...currentInventory, entry] })
}

// ─────────────────────────────────────────────────────────────
// Character CRUD
// ─────────────────────────────────────────────────────────────

/**
 * Get all characters for a theme
 * @param {string} theme - 'football' | 'anime' | 'famous'
 * @returns {Promise<Array<{ id: string, name: string, rarity: number, theme: string, imageUrl: string }>>}
 */
export async function getCharactersByTheme(theme) {
  const q = query(
    collection(db, CHARACTERS_COLLECTION),
    where('theme', '==', theme)
  )
  const snapshot = await getDocs(q)
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }))
}

/**
 * Get a single character by document ID
 * @param {string} charId
 * @returns {Promise<{ id: string, name: string, rarity: number, theme: string, imageUrl: string } | null>}
 */
export async function getCharacterById(charId) {
  const ref = doc(db, CHARACTERS_COLLECTION, charId)
  const snap = await getDoc(ref)
  if (!snap.exists()) return null
  return { id: snap.id, ...snap.data() }
}

/**
 * Get all characters
 * @returns {Promise<Array<{ id: string, name: string, rarity: number, theme: string, imageUrl: string }>>}
 */
export async function getAllCharacters() {
  const q = query(collection(db, CHARACTERS_COLLECTION))
  const snapshot = await getDocs(q)
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }))
}

/**
 * Delete a character by docId
 * @param {string} docId
 */
export async function deleteCharacter(docId) {
  await deleteDoc(doc(db, CHARACTERS_COLLECTION, docId))
}

/**
 * Add a single character
 * @param {object} charData
 */
export async function addCharacter(charData) {
  const col = collection(db, CHARACTERS_COLLECTION)
  await setDoc(doc(col), charData)
}

/**
 * Update a character by docId
 * @param {string} docId
 * @param {object} data - { name?, rarity?, theme?, imageUrl? }
 */
export async function updateCharacter(docId, data) {
  const ref = doc(db, CHARACTERS_COLLECTION, docId)
  await updateDoc(ref, data)
}

/**
 * Add characters to Firestore (for seed script - use from admin/script only)
 * @param {Array<{ id?: string, name: string, rarity: number, theme: string, imageUrl: string }>} characters
 */
export async function addCharacters(characters) {
  const batch = writeBatch(db)
  const col = collection(db, CHARACTERS_COLLECTION)
  for (const char of characters) {
    const docRef = char.id ? doc(db, CHARACTERS_COLLECTION, char.id) : doc(col)
    const data = { name: char.name, rarity: char.rarity, theme: char.theme, imageUrl: char.imageUrl ?? '' }
    batch.set(docRef, data)
  }
  await batch.commit()
}

// ─────────────────────────────────────────────────────────────
// Banner CRUD
// ─────────────────────────────────────────────────────────────

/**
 * Get all active banners visible to students.
 *
 * A banner is visible when:
 * - `active === true`
 * - For `type === "limited"`: current time is between `startDate` and `endDate`
 * - For `type === "standard"`: always visible when active
 *
 * Sorted by `sortOrder` ascending.
 *
 * @returns {Promise<Array<object>>}
 */
/**
 * Get all banners (สำหรับระบบครู — แสดงทั้งเปิด/ปิด)
 */
export async function getAllBanners() {
  const q = query(
    collection(db, BANNERS_COLLECTION),
    orderBy('sortOrder', 'asc')
  )
  const snapshot = await getDocs(q)
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }))
}

export async function getActiveBanners() {
  const q = query(
    collection(db, BANNERS_COLLECTION),
    where('active', '==', true),
    orderBy('sortOrder', 'asc')
  )
  const snapshot = await getDocs(q)
  const now = new Date().toISOString()

  return snapshot.docs
    .map((d) => ({ id: d.id, ...d.data() }))
    .filter((banner) => {
      if (banner.type === 'limited') {
        if (banner.endDate && banner.endDate < now) return false
        if (banner.startDate && banner.startDate > now) return false
      }
      return true
    })
}

/**
 * Get a single banner by its document ID
 * @param {string} bannerId
 * @returns {Promise<object | null>}
 */
export async function getBannerById(bannerId) {
  const ref = doc(db, BANNERS_COLLECTION, bannerId)
  const snap = await getDoc(ref)
  if (!snap.exists()) return null
  return { id: snap.id, ...snap.data() }
}

/**
 * Create a new banner document in Firestore
 * @param {object} bannerData - Banner fields (name, type, theme, etc.)
 * @returns {Promise<string>} The new document ID
 */
export async function createBanner(bannerData) {
  const now = new Date().toISOString()
  const dataWithTimestamps = {
    ...bannerData,
    createdAt: now,
    updatedAt: now,
  }
  const docRef = await addDoc(collection(db, BANNERS_COLLECTION), dataWithTimestamps)
  return docRef.id
}

/**
 * Update an existing banner's fields
 * @param {string} bannerId - Document ID
 * @param {object} data - Fields to update
 */
export async function updateBanner(bannerId, data) {
  const ref = doc(db, BANNERS_COLLECTION, bannerId)
  await updateDoc(ref, {
    ...data,
    updatedAt: new Date().toISOString(),
  })
}

/**
 * Delete a banner document
 * @param {string} bannerId - Document ID
 */
export async function deleteBanner(bannerId) {
  await deleteDoc(doc(db, BANNERS_COLLECTION, bannerId))
}

/**
 * Toggle a banner's active status
 * @param {string} bannerId - Document ID
 * @param {boolean} active - New active state
 */
export async function toggleBannerActive(bannerId, active) {
  const ref = doc(db, BANNERS_COLLECTION, bannerId)
  await updateDoc(ref, {
    active,
    updatedAt: new Date().toISOString(),
  })
}

// ─────────────────────────────────────────────────────────────
// Card Redemptions (ใช้การ์ด R/SR/SSR แลกของ / เลื่อนส่งงาน / ช่วยชีวิต)
// type: 'exchange' (R แลกปากกา/ยางลบ), 'extend' (SR เลื่อนส่งงาน 1 วัน), 'lifeline' (SSR ช่วยชีวิต)
// ─────────────────────────────────────────────────────────────

/**
 * Create a card redemption: remove one card from student inventory and add redemption request.
 * @param {string} studentDocId - Student Firestore doc ID
 * @param {string} studentName - Student display name
 * @param {string} charId - Character document ID to use
 * @param {string} theme - Theme of the character
 * @param {'exchange'|'extend'|'lifeline'} type - Redemption type (R/SR/SSR)
 * @param {string} [note] - Optional note from student
 * @returns {Promise<string>} Redemption document ID
 */
export async function createCardRedemption(studentDocId, studentName, charId, theme, type, note = '') {
  const char = await getCharacterById(charId)
  if (!char) throw new Error('ไม่พบตัวละคร')
  const rarity = char.rarity ?? 3
  const allowedTypes = { 3: ['exchange'], 4: ['extend'], 5: ['lifeline'] }
  const allowed = allowedTypes[rarity] || []
  if (!allowed.includes(type)) throw new Error(`การ์ดระดับนี้ใช้สำหรับ: ${allowed.join(', ')} เท่านั้น`)

  const studentRef = doc(db, STUDENTS_COLLECTION, studentDocId)
  const now = new Date().toISOString()

  return await runTransaction(db, async (tx) => {
    const snap = await tx.get(studentRef)
    if (!snap.exists()) throw new Error('ไม่พบนักเรียน')
    const data = snap.data()
    const inventory = [...(data.inventory || [])]
    const idx = inventory.findIndex((i) => i.charId === charId && i.theme === theme)
    if (idx === -1) throw new Error('คุณไม่มีการ์ดตัวนี้ในคลัง')
    inventory.splice(idx, 1)
    tx.update(studentRef, { inventory })

    const redemptionRef = doc(collection(db, CARD_REDEMPTIONS_COLLECTION))
    tx.set(redemptionRef, {
      studentId: studentDocId,
      studentName: studentName || data.name || '',
      charId,
      theme,
      characterName: char.name || '',
      rarity,
      type,
      status: 'pending',
      note: note || '',
      createdAt: now,
    })
    return redemptionRef.id
  })
}

/**
 * Get card redemptions (for teacher dashboard). Filter by status if provided (client-side to avoid composite index).
 * @param {{ status?: 'pending'|'approved'|'rejected' }} [opts]
 * @returns {Promise<Array<object>>}
 */
export async function getCardRedemptions(opts = {}) {
  const q = query(
    collection(db, CARD_REDEMPTIONS_COLLECTION),
    orderBy('createdAt', 'desc')
  )
  const snapshot = await getDocs(q)
  let list = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }))
  if (opts.status) list = list.filter((r) => r.status === opts.status)
  return list
}

/**
 * Resolve a card redemption (approve or reject). Teacher only.
 * @param {string} redemptionId
 * @param {'approved'|'rejected'} status
 * @param {string} [resolvedBy] - Teacher ID/name
 */
export async function resolveCardRedemption(redemptionId, status, resolvedBy = '') {
  const ref = doc(db, CARD_REDEMPTIONS_COLLECTION, redemptionId)
  await updateDoc(ref, {
    status,
    resolvedAt: new Date().toISOString(),
    resolvedBy: resolvedBy || null,
  })
}

// ─────────────────────────────────────────────────────────────
// Requests (simple Use Card → 5-star: studentName, cardName, effect, status)
// ─────────────────────────────────────────────────────────────

/**
 * Create a request when student uses a 5-star card (e.g. Skip Homework).
 * @param {string} studentId - Student document ID
 * @param {string} studentName
 * @param {string} cardName - Character/card name
 * @param {string} effect - e.g. 'Skip Homework'
 * @returns {Promise<string>} Request document ID
 */
export async function createRequest(studentId, studentName, cardName, effect) {
  const ref = doc(collection(db, REQUESTS_COLLECTION))
  await setDoc(ref, {
    studentId,
    studentName: studentName || '',
    cardName: cardName || '',
    effect: effect || 'Skip Homework',
    status: 'pending',
    createdAt: new Date().toISOString(),
  })
  return ref.id
}

/**
 * Get all requests (for admin/teacher).
 * @param {{ status?: 'pending'|'approved'|'rejected' }} [opts]
 */
export async function getRequests(opts = {}) {
  const q = query(
    collection(db, REQUESTS_COLLECTION),
    orderBy('createdAt', 'desc')
  )
  const snapshot = await getDocs(q)
  let list = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }))
  if (opts.status) list = list.filter((r) => r.status === opts.status)
  return list
}

/**
 * Update request status (approve/reject).
 */
export async function updateRequestStatus(requestId, status) {
  const ref = doc(db, REQUESTS_COLLECTION, requestId)
  await updateDoc(ref, {
    status,
    resolvedAt: new Date().toISOString(),
  })
}

/**
 * Ability System: Use a card's ability (once per card instance).
 * Marks one inventory item (charId+theme) as isUsed: true and notifies Admin.
 * @param {string} studentDocId - Student Firestore document ID
 * @param {string} studentName - Display name for admin notification
 * @param {string} charId - Character document ID
 * @param {string} theme - Character theme
 * @returns {Promise<void>}
 */
export async function useCardAbility(studentDocId, studentName, charId, theme) {
  const char = await getCharacterById(charId)
  if (!char) throw new Error('ไม่พบตัวละคร')

  const studentRef = doc(db, STUDENTS_COLLECTION, studentDocId)
  const now = new Date().toISOString()
  let studentIdField = ''

  await runTransaction(db, async (tx) => {
    const snap = await tx.get(studentRef)
    if (!snap.exists()) throw new Error('ไม่พบนักเรียน')
    const data = snap.data()
    studentIdField = data.studentId || ''
    const inventory = [...(data.inventory || [])]
    const idx = inventory.findIndex(
      (i) => i.charId === charId && i.theme === theme && !i.isUsed
    )
    if (idx === -1) throw new Error('ไม่มีการ์ดใบนี้ที่ยังไม่ใช้แล้ว')
    inventory[idx] = { ...inventory[idx], isUsed: true }
    tx.update(studentRef, { inventory })
  })

  const notifRef = doc(collection(db, ADMIN_NOTIFICATIONS_COLLECTION))
  await setDoc(notifRef, {
    type: 'ability_use',
    studentDocId,
    studentName: studentName || '',
    studentId: studentIdField,
    charId,
    characterName: char.name || '',
    ability_name: char.ability_name || getDefaultAbilityName(char.rarity),
    ability_description: char.ability_description || getDefaultAbilityDescription(char.rarity),
    cardRarity: char.rarity ?? 3,
    usedAt: now,
    read: false,
  })
}

function getDefaultAbilityName(rarity) {
  if (rarity === 5) return 'ช่วยชีวิต'
  if (rarity === 4) return 'เลื่อนส่งงาน'
  return 'แลกของรางวัล'
}

function getDefaultAbilityDescription(rarity) {
  if (rarity === 5) return 'ขอยกเว้นการสุ่มตอบ / ขอคำใบ้ครั้งเดียวได้'
  if (rarity === 4) return 'เลื่อนกำหนดส่งงานได้ 1 วัน'
  return 'แลกปากกา/ยางลบหรือของเล็กน้อยจากครูได้'
}

/**
 * Get all ability-use notifications for Admin/Teacher.
 * @returns {Promise<Array<{ id: string, type, studentName, characterName, ability_name, ability_description, cardRarity, usedAt, read }>>}
 */
export async function getAdminAbilityNotifications() {
  const snapshot = await getDocs(collection(db, ADMIN_NOTIFICATIONS_COLLECTION))
  const list = snapshot.docs
    .map((d) => ({ id: d.id, ...d.data() }))
    .filter((x) => x.type === 'ability_use')
    .sort((a, b) => (b.usedAt || '').localeCompare(a.usedAt || ''))
  return list
}

/**
 * Mark an admin notification as read.
 */
export async function markAdminNotificationRead(notificationId) {
  const ref = doc(db, ADMIN_NOTIFICATIONS_COLLECTION, notificationId)
  await updateDoc(ref, { read: true })
}

// ─────────────────────────────────────────────────────────────
// Banner Helper Functions
// ─────────────────────────────────────────────────────────────

/**
 * Batch-fetch featured characters by their document IDs.
 * Used to display featured characters on the banner UI.
 *
 * @param {string[]} characterIds - Array of character document IDs
 * @returns {Promise<Array<object>>}
 */
export async function getFeaturedCharacters(characterIds) {
  if (!characterIds || characterIds.length === 0) return []

  const results = await Promise.all(characterIds.map((charId) => getCharacterById(charId)))
  return results.filter(Boolean)
}

/**
 * Get a student's pity counter for a specific banner.
 * Pure function — no Firestore call.
 *
 * @param {object} student - Student document data
 * @param {string} bannerId - Banner document ID
 * @returns {number} Pity counter (0 if not set)
 */
export function getStudentBannerPity(student, bannerId) {
  return student?.bannerPity?.[bannerId] ?? 0
}

// ─────────────────────────────────────────────────────────────
// ACHIEVEMENT SERVICES
// ─────────────────────────────────────────────────────────────

/**
 * Get all achievements
 * @returns {Promise<Array<{ id: string, name: string, description: string, category: string, tier: string, icon: string, requirementType: string, requirementValue: object, rewardType: string, rewardValue: number, isActive: boolean }>>}
 */
export async function getAllAchievements() {
  const q = query(collection(db, ACHIEVEMENTS_COLLECTION))
  const snapshot = await getDocs(q)
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }))
}

/**
 * Get achievements by category
 * @param {string} category - 'collection' | 'pull' | 'time' | 'point' | 'social'
 * @returns {Promise<Array>}
 */
export async function getAchievementsByCategory(category) {
  const q = query(
    collection(db, ACHIEVEMENTS_COLLECTION),
    where('category', '==', category),
    where('isActive', '==', true),
    orderBy('sortOrder', 'asc')
  )
  const snapshot = await getDocs(q)
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }))
}

/**
 * Get a single achievement by ID
 * @param {string} achievementId
 * @returns {Promise<object | null>}
 */
export async function getAchievementById(achievementId) {
  const ref = doc(db, ACHIEVEMENTS_COLLECTION, achievementId)
  const snap = await getDoc(ref)
  if (!snap.exists()) return null
  return { id: snap.id, ...snap.data() }
}

/**
 * Get student's earned achievements
 * @param {string} studentId - Firestore document ID
 * @returns {Promise<object>} - Object with earned achievements and progress
 */
export async function getStudentAchievements(studentId) {
  const ref = doc(db, STUDENTS_COLLECTION, studentId)
  const snap = await getDoc(ref)
  if (!snap.exists()) return { earned: {}, progress: {} }
  const data = snap.data()
  return {
    earned: data.achievements?.earned || [],
    progress: data.achievements?.progress || {},
    details: data.achievements?.details || {}
  }
}

/**
 * Check all achievements and return any newly earned ones (no DB write)
 * @param {object} student - Student document data
 * @param {Array} newInventory - New items added to inventory (optional)
 * @param {number} totalPulls - Total pulls count
 * @param {number} pointsEarned - Points earned in this session
 * @returns {Promise<Array>} - Array of newly earned achievement objects
 */
export async function checkAndAwardAchievements(student, newInventory = [], totalPulls = null, pointsEarned = 0) {
  const achievements = await getAllAchievements()
  const earnedAchievements = student.achievements?.earned || []
  const progressData = student.achievements?.progress || {}
  const inventory = student.inventory || []

  const newlyEarned = []

  for (const achievement of achievements) {
    // Skip if already earned
    if (earnedAchievements.includes(achievement.id)) continue

    // Skip if achievement is not active
    if (!achievement.isActive) continue

    // Check if requirement is met
    if (checkAchievementRequirement(student, achievement, newInventory, totalPulls, pointsEarned)) {
      newlyEarned.push(achievement)
    }
  }

  return newlyEarned
}

/**
 * Check if an achievement requirement is met
 * @param {object} student - Student document data
 * @param {object} achievement - Achievement object
 * @param {Array} newInventory - New items added
 * @param {number} totalPulls - Total pulls
 * @param {number} pointsEarned - Points earned
 * @returns {Promise<boolean>}
 */
function checkAchievementRequirement(student, achievement, newInventory, totalPulls, pointsEarned) {
  const { requirementType, requirementValue } = achievement
  const inventory = student.inventory || []
  const loginStreak = student.loginStreak || { current: 0 }

  switch (requirementType) {
    case 'collect_characters':
      // Count total characters in inventory
      return inventory.length >= requirementValue.count

    case 'collect_rarity':
      // Count characters by rarity
      const rarityCount = inventory.filter(i => i.rarity === requirementValue.rarity).length
      return rarityCount >= requirementValue.count

    case 'collect_theme':
      // Count characters by theme
      const themeCount = inventory.filter(i => i.theme === requirementValue.theme).length
      return themeCount >= requirementValue.count

    case 'total_pulls':
      // Use provided totalPulls or calculate from inventory
      const pulls = totalPulls !== null ? totalPulls : inventory.length
      return pulls >= requirementValue.count

    case 'login_days':
      // Check login streak
      return loginStreak.current >= requirementValue.count

    case 'total_points':
      // Check total points earned (lifetime)
      const stats = student.stats || {}
      return (stats.totalPointsEarned || 0) >= requirementValue.count

    case 'points_earned_session':
      // Points earned in this session
      return pointsEarned >= requirementValue.count

    case 'first_5star':
      // Check if player has any 5★ characters
      const has5Star = inventory.some(i => i.rarity === 5)
      return has5Star

    case 'first_4star':
      // Check if player has any 4★ characters
      const has4Star = inventory.some(i => i.rarity === 4)
      return has4Star

    default:
      return false
  }
}

/**
 * Award a single achievement (DB write with transaction)
 * @param {string} studentDocId - Firestore document ID
 * @param {string} achievementId - Achievement document ID
 * @returns {Promise<object>} - The awarded achievement
 */
export async function awardAchievement(studentDocId, achievementId) {
  const achievement = await getAchievementById(achievementId)
  if (!achievement) throw new Error('Achievement not found')

  const ref = doc(db, STUDENTS_COLLECTION, studentDocId)

  await runTransaction(db, async (transaction) => {
    const snap = await transaction.get(ref)
    if (!snap.exists()) throw new Error('Student not found')

    const data = snap.data()
    const earned = data.achievements?.earned || []

    // Check if already earned
    if (earned.includes(achievementId)) {
      return // Already earned, skip
    }

    const updates = {
      'achievements.earned': [...earned, achievementId],
      'achievements.details': {
        ...(data.achievements?.details || {}),
        [achievementId]: {
          earnedAt: new Date().toISOString(),
          tier: achievement.tier
        }
      }
    }

    // Grant rewards
    if (achievement.rewardType === 'points') {
      updates.points = (data.points || 0) + achievement.rewardValue
    } else if (achievement.rewardType === 'stardust') {
      updates.stardust = (data.stardust || 0) + achievement.rewardValue
    }

    // Update stats
    if (achievement.rewardType === 'points') {
      updates['stats.totalPointsEarned'] = (data.stats?.totalPointsEarned || 0) + achievement.rewardValue
    }

    transaction.update(ref, updates)
  })

  return achievement
}

/**
 * Get next collection milestone for progress display
 * @param {Array} inventory - Student inventory
 * @param {string} category - Optional category filter
 * @returns {Promise<object>} - Next milestone info
 */
export async function getNextCollectionMilestone(inventory, category = null) {
  const achievements = await getAchievementsByCategory('collection')
  const earned = inventory.length

  // Find the next unearned achievement
  for (const achievement of achievements) {
    if (achievement.requirementType === 'collect_characters' ||
      achievement.requirementType === 'collect_rarity') {
      if (achievement.requirementValue.count > earned) {
        return {
          current: earned,
          target: achievement.requirementValue.count,
          achievement: achievement
        }
      }
    }
  }

  return {
    current: earned,
    target: earned,
    achievement: null,
    complete: true
  }
}

// ─────────────────────────────────────────────────────────────
// QUEST SERVICES
// ─────────────────────────────────────────────────────────────

/**
 * Get active quests by type
 * @param {string} type - 'daily' | 'weekly' | 'onetime'
 * @returns {Promise<Array>}
 */
export async function getActiveQuests(type) {
  const q = query(
    collection(db, QUESTS_COLLECTION),
    where('type', '==', type),
    where('isActive', '==', true),
    orderBy('sortOrder', 'asc')
  )
  const snapshot = await getDocs(q)
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }))
}

/**
 * Get all active quests
 * @returns {Promise<Array>}
 */
export async function getAllActiveQuests() {
  const q = query(
    collection(db, QUESTS_COLLECTION),
    where('isActive', '==', true),
    orderBy('sortOrder', 'asc')
  )
  const snapshot = await getDocs(q)
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }))
}

/**
 * Get all quests (สำหรับครู — ทั้งเปิดและปิด)
 */
export async function getAllQuests() {
  const q = query(collection(db, QUESTS_COLLECTION), orderBy('sortOrder', 'asc'))
  const snapshot = await getDocs(q)
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }))
}

export async function createQuest(data) {
  const docRef = await addDoc(collection(db, QUESTS_COLLECTION), {
    name: data.name || '',
    description: data.description || '',
    type: data.type || 'daily',
    requirementType: data.requirementType || 'login',
    requirementValue: data.requirementValue || {},
    rewardType: data.rewardType || 'points',
    rewardValue: data.rewardValue ?? 0,
    isActive: data.isActive !== false,
    isClaimable: !!data.isClaimable,
    sortOrder: data.sortOrder ?? 0,
  })
  return docRef.id
}

export async function updateQuest(questId, data) {
  const ref = doc(db, QUESTS_COLLECTION, questId)
  await updateDoc(ref, data)
}

export async function deleteQuest(questId) {
  await deleteDoc(doc(db, QUESTS_COLLECTION, questId))
}

/**
 * Get a single quest by ID
 * @param {string} questId
 * @returns {Promise<object | null>}
 */
export async function getQuestById(questId) {
  const ref = doc(db, QUESTS_COLLECTION, questId)
  const snap = await getDoc(ref)
  if (!snap.exists()) return null
  return { id: snap.id, ...snap.data() }
}

/**
 * Get student's quest progress
 * @param {string} studentDocId - Firestore document ID
 * @returns {Promise<object>} - Quest progress object
 */
export async function getStudentQuests(studentDocId) {
  const ref = doc(db, STUDENTS_COLLECTION, studentDocId)
  const snap = await getDoc(ref)
  if (!snap.exists()) return {}
  return snap.data().questProgress || {}
}

/**
 * Update quest progress
 * @param {string} studentDocId - Firestore document ID
 * @param {string} questId - Quest document ID
 * @param {number} progress - Progress to add
 * @param {boolean} isComplete - Whether quest is complete
 * @returns {Promise<object>} - Updated progress
 */
export async function updateQuestProgress(studentDocId, questId, progress, isComplete = false) {
  const ref = doc(db, STUDENTS_COLLECTION, studentDocId)
  const snap = await getDoc(ref)
  if (!snap.exists()) throw new Error('Student not found')

  const data = snap.data()
  const today = new Date().toISOString().split('T')[0]
  const existingProgress = data.questProgress?.[questId] || {
    currentValue: 0,
    isCompleted: false,
    claimedAt: null,
    period: today
  }

  const newValue = existingProgress.currentValue + progress
  const completed = isComplete || newValue >= (existingProgress.targetValue || 100)

  await updateDoc(ref, {
    [`questProgress.${questId}`]: {
      ...existingProgress,
      currentValue: newValue,
      isCompleted: completed,
      period: today
    }
  })

  return {
    currentValue: newValue,
    isCompleted: completed
  }
}

/**
 * Claim quest reward
 * @param {string} studentDocId - Firestore document ID
 * @param {string} questId - Quest document ID
 * @param {object} reward - Reward to claim
 * @returns {Promise<object>} - Claimed reward details
 */
export async function claimQuestReward(studentDocId, questId, reward) {
  const ref = doc(db, STUDENTS_COLLECTION, studentDocId)

  return await runTransaction(db, async (transaction) => {
    const snap = await transaction.get(ref)
    if (!snap.exists()) throw new Error('Student not found')

    const data = snap.data()
    const progress = data.questProgress?.[questId]

    if (!progress?.isCompleted) {
      throw new Error('Quest not completed')
    }

    if (progress.claimedAt) {
      throw new Error('Reward already claimed')
    }

    const updates = {
      [`questProgress.${questId}.claimedAt`]: new Date().toISOString()
    }

    // Grant rewards
    if (reward.type === 'points') {
      updates.points = (data.points || 0) + reward.value
      updates['stats.totalPointsEarned'] = (data.stats?.totalPointsEarned || 0) + reward.value
    } else if (reward.type === 'stardust') {
      updates.stardust = (data.stardust || 0) + reward.value
    } else if (reward.type === 'item') {
      updates.inventory = [
        ...(data.inventory || []),
        {
          itemId: reward.itemId,
          obtainedAt: new Date().toISOString()
        }
      ]
    }

    transaction.update(ref, updates)

    return { success: true, reward }
  })
}

/**
 * Reset daily quests for a student (called by cron or manually)
 * @param {string} studentDocId - Firestore document ID
 */
export async function resetDailyQuests(studentDocId) {
  const ref = doc(db, STUDENTS_COLLECTION, studentDocId)
  await updateDoc(ref, { questProgress: {} })
}

/**
 * Reset weekly quests for a student (called by cron or manually)
 * @param {string} studentDocId - Firestore document ID
 */
export async function resetWeeklyQuests(studentDocId) {
  return resetDailyQuests(studentDocId)
}

/**
 * Generate daily quests for a student (called on first login of the day)
 * @param {string} studentDocId - Firestore document ID
 * @returns {Promise<Array>} - Generated quest IDs
 */
export async function generateDailyQuestsForStudent(studentDocId) {
  const ref = doc(db, STUDENTS_COLLECTION, studentDocId)
  const snap = await getDoc(ref)

  if (!snap.exists()) throw new Error('Student not found')

  const today = new Date().toISOString().split('T')[0]
  const dailyQuests = await getActiveQuests('daily')

  const updates = {}
  for (const quest of dailyQuests) {
    updates[`questProgress.${quest.id}`] = {
      currentValue: 0,
      isCompleted: false,
      claimedAt: null,
      period: today
    }
  }

  await updateDoc(ref, updates)

  return dailyQuests.map(q => q.id)
}

// ─────────────────────────────────────────────────────────────
// DAILY LOGIN SERVICES
// ─────────────────────────────────────────────────────────────

/**
 * Update login streak for a student
 * @param {string} studentDocId - Firestore document ID
 * @returns {Promise<object>} - Streak info and reward if applicable
 */
export async function updateLoginStreak(studentDocId) {
  const ref = doc(db, STUDENTS_COLLECTION, studentDocId)
  const today = new Date().toISOString().split('T')[0]

  return await runTransaction(db, async (transaction) => {
    const snap = await transaction.get(ref)
    if (!snap.exists()) throw new Error('Student not found')

    const data = snap.data()
    const streak = data.loginStreak || {
      current: 0,
      longest: 0,
      lastLoginDate: null,
      rewardsClaimed: []
    }

    // Already logged in today
    if (streak.lastLoginDate === today) {
      return { streak, reward: null, isNewLogin: false }
    }

    const yesterday = getYesterdayDate()
    let newStreak = { ...streak, lastLoginDate: today }
    let reward = null

    if (streak.lastLoginDate === yesterday) {
      // Consecutive login
      newStreak.current += 1
      if (newStreak.current > newStreak.longest) {
        newStreak.longest = newStreak.current
      }
    } else {
      // Streak broken, start fresh
      newStreak.current = 1
      newStreak.rewardsClaimed = []
    }

    // Check if new reward should be claimed
    const dayIndex = (newStreak.current - 1) % 7
    if (!streak.rewardsClaimed?.includes(dayIndex)) {
      reward = getDailyReward(dayIndex, newStreak.current)
      newStreak.rewardsClaimed = [...(streak.rewardsClaimed || []), dayIndex]

      // Grant reward
      if (reward.type === 'points') {
        transaction.update(ref, {
          loginStreak: newStreak,
          points: (data.points || 0) + reward.value,
          'stats.totalPointsEarned': (data.stats?.totalPointsEarned || 0) + reward.value
        })
      } else if (reward.type === 'stardust') {
        transaction.update(ref, {
          loginStreak: newStreak,
          stardust: (data.stardust || 0) + reward.value
        })
      } else if (reward.type === 'item') {
        transaction.update(ref, {
          loginStreak: newStreak,
          inventory: [...(data.inventory || []), {
            itemId: reward.itemId,
            obtainedAt: new Date().toISOString()
          }]
        })
      }
    } else {
      transaction.update(ref, { loginStreak: newStreak })
    }

    return { streak: newStreak, reward, isNewLogin: true }
  })
}

/**
 * Get daily reward for a streak day
 * @param {number} dayIndex - 0-based day index (0-6 for 7-day cycle)
 * @param {number} streak - Current streak count
 * @returns {object} - Reward object
 */
function getDailyReward(dayIndex, streak) {
  const rewards = [
    { type: 'points', value: 100 },
    { type: 'stardust', value: 25 },
    { type: 'points', value: 150 },
    { type: 'stardust', value: 50 },
    { type: 'points', value: 200 },
    { type: 'mystery', value: 100 },
    { type: 'item', value: 1, itemId: 'guaranteed_4star_ticket' }
  ]

  const reward = rewards[dayIndex % 7]
  return {
    ...reward,
    day: dayIndex + 1,
    streak
  }
}

/**
 * Get daily login info for a student
 * @param {string} studentDocId - Firestore document ID
 * @returns {Promise<object>} - Login streak info
 */
export async function getDailyLoginInfo(studentDocId) {
  const ref = doc(db, STUDENTS_COLLECTION, studentDocId)
  const snap = await getDoc(ref)

  if (!snap.exists()) {
    return {
      current: 0,
      longest: 0,
      lastLoginDate: null,
      canClaim: true,
      upcomingRewards: []
    }
  }

  const data = snap.data()
  const streak = data.loginStreak || {
    current: 0,
    longest: 0,
    lastLoginDate: null,
    rewardsClaimed: []
  }
  const today = new Date().toISOString().split('T')[0]

  const dayIndex = (streak.current - 1) % 7
  const canClaim = streak.lastLoginDate === today &&
    !streak.rewardsClaimed?.includes(dayIndex)

  // Get upcoming rewards
  const upcomingRewards = []
  for (let i = 0; i < 7; i++) {
    upcomingRewards.push({
      day: i + 1,
      ...getDailyReward(i, streak.current + i)
    })
  }

  return {
    ...streak,
    canClaim,
    upcomingRewards,
    todayDay: dayIndex + 1
  }
}

/**
 * Claim specific day's reward in the cycle
 * @param {string} studentDocId - Firestore document ID
 * @param {number} day - Day to claim (1-7)
 * @returns {Promise<object>} - Claimed reward
 */
export async function claimDailyReward(studentDocId, day) {
  const ref = doc(db, STUDENTS_COLLECTION, studentDocId)

  return await runTransaction(db, async (transaction) => {
    const snap = await transaction.get(ref)
    if (!snap.exists()) throw new Error('Student not found')

    const data = snap.data()
    const streak = data.loginStreak || {
      current: 0,
      longest: 0,
      lastLoginDate: null,
      rewardsClaimed: []
    }

    const dayIndex = day - 1

    if (streak.rewardsClaimed?.includes(dayIndex)) {
      throw new Error('Reward already claimed')
    }

    const reward = getDailyReward(dayIndex, streak.current)

    // Grant reward
    if (reward.type === 'points') {
      transaction.update(ref, {
        [`loginStreak.rewardsClaimed`]: [...(streak.rewardsClaimed || []), dayIndex],
        points: (data.points || 0) + reward.value,
        'stats.totalPointsEarned': (data.stats?.totalPointsEarned || 0) + reward.value
      })
    } else if (reward.type === 'stardust') {
      transaction.update(ref, {
        [`loginStreak.rewardsClaimed`]: [...(streak.rewardsClaimed || []), dayIndex],
        stardust: (data.stardust || 0) + reward.value
      })
    } else if (reward.type === 'item') {
      transaction.update(ref, {
        [`loginStreak.rewardsClaimed`]: [...(streak.rewardsClaimed || []), dayIndex],
        inventory: [...(data.inventory || []), {
          itemId: reward.itemId,
          obtainedAt: new Date().toISOString()
        }]
      })
    }

    return reward
  })
}

/**
 * Check if student can claim daily reward
 * @param {string} studentDocId - Firestore document ID
 * @returns {Promise<boolean>}
 */
export async function canClaimDailyReward(studentDocId) {
  const info = await getDailyLoginInfo(studentDocId)
  return info.canClaim
}

// ─────────────────────────────────────────────────────────────
// HELPER SERVICES
// ─────────────────────────────────────────────────────────────

/**
 * Update student stats (totalPulls, totalPointsEarned, etc.) — use transaction
 * @param {string} studentDocId - Firestore document ID
 * @param {object} data - Data to update
 * @returns {Promise<void>}
 */
export async function updateStudentStats(studentDocId, data) {
  const ref = doc(db, STUDENTS_COLLECTION, studentDocId)

  await runTransaction(db, async (transaction) => {
    const snap = await transaction.get(ref)
    if (!snap.exists()) throw new Error('Student not found')

    const student = snap.data()
    const stats = student.stats || {}

    const updates = {}

    if (data.totalPulls !== undefined) {
      updates['stats.totalPulls'] = data.totalPulls
    }

    if (data.pointsEarned !== undefined) {
      updates['stats.totalPointsEarned'] = (stats.totalPointsEarned || 0) + data.pointsEarned
      updates.points = (student.points || 0) + data.pointsEarned
    }

    if (data.pointsSpent !== undefined) {
      updates['stats.totalPointsSpent'] = (stats.totalPointsSpent || 0) + data.pointsSpent
    }

    if (data.firstLoginDate !== undefined) {
      updates['stats.firstLoginDate'] = data.firstLoginDate
    }

    if (Object.keys(updates).length > 0) {
      transaction.update(ref, updates)
    }
  })
}

/**
 * Calculate collection stats from inventory
 * @param {Array} inventory - Student inventory
 * @returns {Promise<object>} - Collection statistics
 */
export function getCollectionStats(inventory) {
  const stats = {
    total: inventory.length,
    byRarity: { 3: 0, 4: 0, 5: 0 },
    byTheme: { football: 0, anime: 0, famous: 0 },
    duplicates: 0,
    stardustValue: 0
  }

  const charIds = new Set()

  for (const item of inventory) {
    // Count by rarity
    if (stats.byRarity[item.rarity] !== undefined) {
      stats.byRarity[item.rarity]++

      // Calculate stardust value
      if (item.rarity === 3) stats.stardustValue += 5
      else if (item.rarity === 4) stats.stardustValue += 25
      else if (item.rarity === 5) stats.stardustValue += 100
    }

    // Count by theme
    if (stats.byTheme[item.theme] !== undefined) {
      stats.byTheme[item.theme]++
    }

    // Check for duplicates
    if (charIds.has(item.charId)) {
      stats.duplicates++
    }
    charIds.add(item.charId)
  }

  return stats
}

/**
 * Migrate student for Phase 2 — add new fields
 * @param {string} studentDocId - Firestore document ID
 * @returns {Promise<object>} - Migration result
 */
export async function migrateStudentForPhase2(studentDocId) {
  const ref = doc(db, STUDENTS_COLLECTION, studentDocId)

  return await runTransaction(db, async (transaction) => {
    const snap = await transaction.get(ref)
    if (!snap.exists()) throw new Error('Student not found')

    const data = snap.data()
    const updates = {}

    // Add achievements field if missing
    if (!data.achievements) {
      updates.achievements = {
        earned: [],
        progress: {},
        details: {}
      }
    }

    // Add questProgress field if missing
    if (!data.questProgress) {
      updates.questProgress = {}
    }

    // Add loginStreak field if missing
    if (!data.loginStreak) {
      updates.loginStreak = {
        current: 0,
        longest: 0,
        lastLoginDate: null,
        rewardsClaimed: []
      }
    }

    // Add stardust field if missing
    if (data.stardust === undefined) {
      updates.stardust = 0
    }

    // Add stats field if missing
    if (!data.stats) {
      updates.stats = {
        totalPulls: data.inventory?.length || 0,
        totalPointsEarned: data.points || 0,
        totalPointsSpent: 0,
        firstLoginDate: data.createdAt || new Date().toISOString()
      }
    }

    if (Object.keys(updates).length > 0) {
      transaction.update(ref, updates)
      return { success: true, updatedFields: Object.keys(updates) }
    }

    return { success: true, updatedFields: [] }
  })
}

/**
 * Get yesterday's date string (YYYY-MM-DD)
 * @returns {string}
 */
function getYesterdayDate() {
  const yesterday = new Date()
  yesterday.setDate(yesterday.getDate() - 1)
  return yesterday.toISOString().split('T')[0]
}

// ═══════════════════════════════════════════════════════════════
// PHASE 3: LEADERBOARD SERVICES
// ═══════════════════════════════════════════════════════════════

/**
 * Get leaderboard rankings with filters
 * @param {string} type - 'points' | 'collection' | 'rarity' | 'pull' | 'streak'
 * @param {string} scope - 'school' | 'classroom'
 * @param {string} timeFilter - 'all' | 'month' | 'week' | 'today'
 * @param {number} limit - Number of entries to return
 * @param {number} offset - Offset for pagination
 * @returns {Promise<Array<{rank, studentId, name, avatar, value, classroom}>>}
 */
export async function getLeaderboard(type, scope, timeFilter, limit = 50, offset = 0) {
  // Build cache key
  const period = timeFilter === 'all' ? 'alltime' : timeFilter
  const scopeValue = scope === 'classroom' ? 'current' : 'school'
  const cacheId = `${type}_${scope}_${period}`

  // Try to get from cache first
  const cacheRef = doc(db, LEADERBOARD_CACHES_COLLECTION, cacheId)
  const cacheSnap = await getDoc(cacheRef)

  if (cacheSnap.exists()) {
    const cacheData = cacheSnap.data()
    const rankings = cacheData.rankings || []

    // Apply scope filter if needed
    let filtered = rankings
    if (scope === 'classroom' && scopeValue !== 'school') {
      // Will be filtered client-side or need a different cache approach
    }

    return rankings.slice(offset, offset + limit).map((entry, index) => ({
      rank: offset + index + 1,
      studentId: entry.studentId,
      value: entry.value,
      // Fetch additional student data
    }))
  }

  // Fallback: Query students directly (less efficient)
  return await queryLeaderboardDirect(type, scope, timeFilter, limit, offset)
}

/**
 * Direct leaderboard query without cache.
 * Fetches students without where/orderBy to avoid composite index; filters and sorts in memory.
 */
async function queryLeaderboardDirect(type, scope, timeFilter, limit, offset) {
  const q = query(
    collection(db, STUDENTS_COLLECTION),
    firestoreLimit(500)
  )

  const snapshot = await getDocs(q)
  let students = snapshot.docs.map(d => ({
    id: d.id,
    ...d.data()
  }))

  // Filter out students who opted out of public profile
  students = students.filter(s => s.leaderboardPreferences?.publicProfile !== false)

  // Sort by the selected stat (in memory)
  students.sort((a, b) => getStatValue(b, type) - getStatValue(a, type))

  // Apply scope filter
  let filtered = students
  if (scope === 'classroom') {
    // Filter by classroom (would need current user's classroom)
  }

  // Apply time filter
  if (timeFilter !== 'all') {
    filtered = filterByTimeRange(filtered, timeFilter)
  }

  return filtered.slice(offset, offset + limit).map((student, index) => ({
    rank: offset + index + 1,
    studentId: student.studentId,
    name: student.name,
    avatar: student.profile?.avatarCharId || null,
    value: getStatValue(student, type),
    classroom: student.classroom
  }))
}

function getStatField(type) {
  switch (type) {
    case 'points': return 'stats.totalPointsEarned'
    case 'collection': return 'stats.charactersCollected'
    case 'rarity': return 'stats.rarityScore'
    case 'pull': return 'stats.totalPulls'
    case 'streak': return 'loginStreak.current'
    default: return 'points'
  }
}

function getStatValue(student, type) {
  switch (type) {
    case 'points': return student.stats?.totalPointsEarned || 0
    case 'collection': return student.stats?.charactersCollected || student.inventory?.length || 0
    case 'rarity': return calculateRarityScore(student)
    case 'pull': return student.stats?.totalPulls || student.inventory?.length || 0
    case 'streak': return student.loginStreak?.current || 0
    default: return 0
  }
}

function calculateRarityScore(student) {
  const inventory = student.inventory || []
  const rarity5 = inventory.filter(i => i.rarity === 5).length
  const rarity4 = inventory.filter(i => i.rarity === 4).length
  return rarity5 * 100 + rarity4
}

function filterByTimeRange(students, timeFilter) {
  const now = new Date()
  const today = now.toISOString().split('T')[0]

  switch (timeFilter) {
    case 'today':
      return students.filter(s => s.stats?.dailyPointsEarned?.[today] > 0)
    case 'week':
      // Filter for this week
      return students.filter(s => {
        const weeklyPoints = Object.entries(s.stats?.dailyPointsEarned || {})
          .filter(([date]) => isThisWeek(date))
          .reduce((sum, [, points]) => sum + points, 0)
        return weeklyPoints > 0
      })
    case 'month':
      const monthKey = today.substring(0, 7) // YYYY-MM
      return students.filter(s => {
        const monthlyPoints = Object.entries(s.stats?.dailyPointsEarned || {})
          .filter(([date]) => date.startsWith(monthKey))
          .reduce((sum, [, points]) => sum + points, 0)
        return monthlyPoints > 0
      })
    default:
      return students
  }
}

function isThisWeek(dateString) {
  const date = new Date(dateString)
  const now = new Date()
  const weekAgo = new Date(now.setDate(now.getDate() - 7))
  return date >= weekAgo
}

/**
 * Get a specific student's rank
 * @param {string} studentId - Student document ID
 * @param {string} type - Leaderboard type
 * @param {string} scope - 'school' | 'classroom'
 * @param {string} timeFilter - 'all' | 'month' | 'week' | 'today'
 * @returns {Promise<{rank, totalStudents, percentile, value}>}
 */
export async function getStudentRank(studentId, type, scope, timeFilter) {
  const leaderboard = await getLeaderboard(type, scope, timeFilter, 10000, 0)

  const index = leaderboard.findIndex(entry => entry.studentId === studentId)
  if (index === -1) {
    return { rank: null, totalStudents: leaderboard.length, percentile: 0, value: 0 }
  }

  const rank = index + 1
  const percentile = ((leaderboard.length - rank + 1) / leaderboard.length * 100).toFixed(1)

  return {
    rank,
    totalStudents: leaderboard.length,
    percentile: parseFloat(percentile),
    value: leaderboard[index].value
  }
}

/**
 * Get Top 3 podium winners
 * @param {string} type - Leaderboard type
 * @param {string} scope - 'school' | 'classroom'
 * @param {string} timeFilter - 'all' | 'month' | 'week' | 'today'
 * @returns {Promise<Array>}
 */
export async function getTopThree(type, scope, timeFilter) {
  const leaderboard = await getLeaderboard(type, scope, timeFilter, 3, 0)

  // Pad with nulls if less than 3 entries
  const podium = [null, null, null]
  leaderboard.forEach((entry, index) => {
    podium[index] = {
      ...entry,
      medal: index === 0 ? 'gold' : index === 1 ? 'silver' : 'bronze'
    }
  })

  return podium
}

/**
 * Update leaderboard cache (for cron/cloud function)
 * @param {string} type - Leaderboard type
 * @param {string} scope - 'school' | 'classroom'
 * @param {string} timeFilter - 'all' | 'month' | 'week' | 'today'
 */
export async function updateLeaderboardCache(type, scope, timeFilter) {
  const period = timeFilter === 'all' ? 'alltime' : timeFilter
  const scopeValue = scope === 'classroom' ? 'current' : 'school'
  const cacheId = `${type}_${scope}_${period}`

  // Query students (no inequality filter to avoid index); filter publicProfile in memory
  const q = query(collection(db, STUDENTS_COLLECTION), firestoreLimit(1000))
  const snapshot = await getDocs(q)
  const withPublic = snapshot.docs.filter(d => d.data().leaderboardPreferences?.publicProfile !== false)

  const rankings = withPublic
    .map(d => {
      const student = d.data()
      return {
        studentId: d.id,
        value: getStatValue(student, type),
        updatedAt: new Date().toISOString()
      }
    })
    .sort((a, b) => b.value - a.value)
    .slice(0, 1000)
    .map((entry, index) => ({ ...entry, rank: index + 1 }))

  const expiresAt = new Date()
  expiresAt.setHours(expiresAt.getHours() + 1) // Expire in 1 hour

  await setDoc(doc(db, LEADERBOARD_CACHES_COLLECTION, cacheId), {
    type,
    scope,
    scopeValue,
    period,
    periodValue: new Date().toISOString().split('T')[0],
    rankings,
    generatedAt: new Date().toISOString(),
    expiresAt: expiresAt.toISOString()
  })

  return { success: true, count: rankings.length }
}

// ═══════════════════════════════════════════════════════════════
// PHASE 3: ALBUM SERVICES
// ═══════════════════════════════════════════════════════════════

/**
 * Get album data for a student
 * @param {string} studentId - Student document ID
 * @param {string} view - 'theme' | 'rarity' | 'release' | 'grid'
 * @returns {Promise<{characters, progress, missing}>}
 */
export async function getAlbumData(studentId, view = 'theme') {
  const student = await getStudentByDocId(studentId)
  if (!student) throw new Error('Student not found')

  const allCharacters = await getAllCharacters()
  const inventory = student.inventory || []
  const collectedIds = new Set(inventory.map(i => i.charId))
  const wishlist = new Set(student.profile?.wishlist || [])
  const showcase = new Set(student.profile?.showcase || [])

  const characters = allCharacters.map(char => {
    const charItems = inventory.filter(i => i.charId === char.id)
    const unusedCount = charItems.filter(i => !i.isUsed).length
    return {
      ...char,
      isCollected: collectedIds.has(char.id),
      duplicates: charItems.length,
      unusedCount,
      obtainedAt: charItems[0]?.obtainedAt,
      inWishlist: wishlist.has(char.id),
      inShowcase: showcase.has(char.id)
    }
  })

  // Sort based on view
  switch (view) {
    case 'theme':
      characters.sort((a, b) => {
        if (a.theme !== b.theme) return a.theme.localeCompare(b.theme)
        return b.rarity - a.rarity
      })
      break
    case 'rarity':
      characters.sort((a, b) => {
        if (b.rarity !== a.rarity) return b.rarity - a.rarity
        return a.name.localeCompare(b.name)
      })
      break
    case 'release':
      characters.sort((a, b) => new Date(b.releaseDate || 0) - new Date(a.releaseDate || 0))
      break
    case 'grid':
    default:
      // Keep default order
      break
  }

  const collected = characters.filter(c => c.isCollected)
  const missing = characters.filter(c => !c.isCollected)

  return {
    characters,
    progress: {
      collected: collected.length,
      total: characters.length,
      percentage: Math.round(collected.length / characters.length * 100)
    },
    missing,
    byTheme: {
      football: characters.filter(c => c.theme === 'football' && c.isCollected).length,
      anime: characters.filter(c => c.theme === 'anime' && c.isCollected).length,
      famous: characters.filter(c => c.theme === 'famous' && c.isCollected).length
    }
  }
}

/**
 * Get student by document ID
 */
async function getStudentByDocId(docId) {
  const ref = doc(db, STUDENTS_COLLECTION, docId)
  const snap = await getDoc(ref)
  if (!snap.exists()) return null
  return { id: snap.id, ...snap.data() }
}

/**
 * Get all album set definitions
 * @returns {Promise<Array>}
 */
export async function getSetBonuses() {
  const q = query(
    collection(db, ALBUM_SETS_COLLECTION),
    where('isActive', '==', true)
  )
  const snapshot = await getDocs(q)
  return snapshot.docs.map(d => ({ id: d.id, ...d.data() }))
}

/**
 * Get student's progress on a specific set
 * @param {string} studentDocId - Student document ID
 * @param {string} setId - Album set ID
 * @returns {Promise<{collected, missing, progress, canClaim}>}
 */
export async function getSetProgress(studentDocId, setId) {
  const progressRef = doc(db, STUDENT_SET_PROGRESS_COLLECTION, `${studentDocId}_${setId}`)
  const [student, set, progressSnap] = await Promise.all([
    getStudentByDocId(studentDocId),
    getSetById(setId),
    getDoc(progressRef)
  ])
  if (!student) throw new Error('Student not found')
  if (!set) throw new Error('Set not found')

  const collectedIds = new Set(student.inventory?.map(i => i.charId) || [])
  const collected = set.characters.filter(id => collectedIds.has(id))
  const missing = set.characters.filter(id => !collectedIds.has(id))

  const progress = collected.length / set.characters.length

  const progressData = progressSnap.exists() ? progressSnap.data() : null

  return {
    collected,
    missing,
    progress: Math.round(progress * 100),
    isCompleted: collected.length === set.characters.length,
    claimedBonus: progressData?.claimedBonus || false,
    canClaim: collected.length === set.characters.length && !progressData?.claimedBonus
  }
}

/**
 * Get set by ID
 */
async function getSetById(setId) {
  const ref = doc(db, ALBUM_SETS_COLLECTION, setId)
  const snap = await getDoc(ref)
  if (!snap.exists()) return null
  return { id: snap.id, ...snap.data() }
}

/**
 * Claim set bonus reward
 * @param {string} studentDocId - Student document ID
 * @param {string} setId - Album set ID
 * @returns {Promise<object>}
 */
export async function claimSetBonus(studentDocId, setId) {
  const set = await getSetById(setId)
  if (!set) throw new Error('Set not found')

  return await runTransaction(db, async (transaction) => {
    const studentRef = doc(db, STUDENTS_COLLECTION, studentDocId)
    const progressRef = doc(db, STUDENT_SET_PROGRESS_COLLECTION, `${studentDocId}_${setId}`)

    const studentSnap = await transaction.get(studentRef)
    if (!studentSnap.exists()) throw new Error('Student not found')

    const student = studentSnap.data()
    const collectedIds = new Set(student.inventory?.map(i => i.charId) || [])
    const collected = set.characters.filter(id => collectedIds.has(id))

    if (collected.length !== set.characters.length) {
      throw new Error('Set not completed')
    }

    const progressSnap = await transaction.get(progressRef)
    if (progressSnap.exists() && progressSnap.data().claimedBonus) {
      throw new Error('Bonus already claimed')
    }

    // Grant reward
    const updates = {
      [`studentSetProgress.${setId}.claimedBonus`]: true,
      [`studentSetProgress.${setId}.completedAt`]: new Date().toISOString()
    }

    if (set.bonus.type === 'points') {
      updates.points = (student.points || 0) + set.bonus.value
    } else if (set.bonus.type === 'stardust') {
      updates.stardust = (student.stardust || 0) + set.bonus.value
    }

    transaction.update(studentRef, updates)
    transaction.set(progressRef, {
      studentId: studentDocId,
      setId,
      collected,
      progress: { current: collected.length, total: set.characters.length },
      isCompleted: true,
      claimedBonus: true,
      completedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    })

    return { success: true, bonus: set.bonus }
  })
}

/**
 * Toggle character wishlist
 * @param {string} studentDocId - Student document ID
 * @param {string} characterId - Character ID
 * @returns {Promise<{inWishlist: boolean}>}
 */
export async function toggleWishlist(studentDocId, characterId) {
  const ref = doc(db, STUDENTS_COLLECTION, studentDocId)
  const snap = await getDoc(ref)
  if (!snap.exists()) throw new Error('Student not found')

  const student = snap.data()
  const wishlist = new Set(student.profile?.wishlist || [])
  const inWishlist = wishlist.has(characterId)

  if (inWishlist) {
    wishlist.delete(characterId)
  } else {
    wishlist.add(characterId)
  }

  await updateDoc(ref, {
    'profile.wishlist': Array.from(wishlist)
  })

  return { inWishlist: !inWishlist }
}

// ═══════════════════════════════════════════════════════════════
// PHASE 3: PROFILE SERVICES
// ═══════════════════════════════════════════════════════════════

/**
 * Get student profile data
 * @param {string} studentDocId - Student document ID
 * @returns {Promise<object>}
 */
export async function getStudentProfile(studentDocId) {
  const student = await getStudentByDocId(studentDocId)
  if (!student) throw new Error('Student not found')

  const stats = calculateStudentStats(student)

  // Get rank positions
  const [pointsRank, collectionRank] = await Promise.all([
    getStudentRank(studentDocId, 'points', 'school', 'all'),
    getStudentRank(studentDocId, 'collection', 'school', 'all')
  ])

  return {
    ...student,
    stats,
    ranks: {
      points: pointsRank,
      collection: collectionRank
    },
    collectionProgress: {
      total: stats.totalCharacters,
      percentage: Math.round(stats.totalCharacters / 42 * 100) // Assuming 42 total characters
    }
  }
}

/**
 * Calculate comprehensive student stats
 * @param {object} student - Student document data
 * @returns {object}
 */
export function calculateStudentStats(student) {
  const inventory = student.inventory || []

  const stats = {
    totalPulls: student.stats?.totalPulls || inventory.length,
    totalPointsEarned: student.stats?.totalPointsEarned || 0,
    totalPointsSpent: student.stats?.totalPointsSpent || 0,
    stardust: student.stardust || 0,
    loginStreak: student.loginStreak?.current || 0,
    longestStreak: student.loginStreak?.longest || 0,

    // Collection stats
    totalCharacters: new Set(inventory.map(i => i.charId)).size,
    totalDuplicates: inventory.length - new Set(inventory.map(i => i.charId)).size,

    // Rarity counts
    rarityCounts: {
      3: inventory.filter(i => i.rarity === 3).length,
      4: inventory.filter(i => i.rarity === 4).length,
      5: inventory.filter(i => i.rarity === 5).length
    },

    // Theme counts
    themeCounts: {
      football: inventory.filter(i => i.theme === 'football').length,
      anime: inventory.filter(i => i.theme === 'anime').length,
      famous: inventory.filter(i => i.theme === 'famous').length
    }
  }

  // Calculate rarity score
  stats.rarityScore = stats.rarityCounts[5] * 100 + stats.rarityCounts[4]

  return stats
}

/**
 * Get recent activity for a student
 * @param {string} studentDocId - Student document ID
 * @param {number} limit - Number of entries to return
 * @returns {Promise<Array>}
 */
export async function getRecentActivity(studentDocId, limit = 20) {
  const q = query(
    collection(db, RECENT_ACTIVITY_COLLECTION),
    where('studentId', '==', studentDocId),
    orderBy('timestamp', 'desc'),
    firestoreLimit(limit)
  )

  const snapshot = await getDocs(q)
  return snapshot.docs.map(d => ({
    id: d.id,
    ...d.data(),
    timestamp: d.data().timestamp?.toDate?.() || d.data().timestamp
  }))
}

/**
 * Add recent activity entry
 * @param {string} studentDocId - Student document ID
 * @param {string} type - Activity type
 * @param {object} data - Activity data
 */
export async function addRecentActivity(studentDocId, type, data) {
  const expiresAt = new Date()
  expiresAt.setDate(expiresAt.getDate() + 30) // Auto-delete after 30 days

  await addDoc(collection(db, RECENT_ACTIVITY_COLLECTION), {
    studentId: studentDocId,
    type,
    data,
    timestamp: new Date(),
    expiresAt: expiresAt.toISOString()
  })
}

/**
 * Update showcase characters
 * @param {string} studentDocId - Student document ID
 * @param {string[]} characterIds - Array of character IDs (max 5)
 * @returns {Promise<void>}
 */
export async function updateShowcase(studentDocId, characterIds) {
  const ref = doc(db, STUDENTS_COLLECTION, studentDocId)

  await updateDoc(ref, {
    'profile.showcase': characterIds.slice(0, 5)
  })
}

/**
 * Update profile data
 * @param {string} studentDocId - Student document ID
 * @param {object} data - Profile data to update
 * @returns {Promise<void>}
 */
export async function updateProfile(studentDocId, data) {
  const ref = doc(db, STUDENTS_COLLECTION, studentDocId)

  const allowedFields = ['name', 'bio', 'profile']
  const updates = {}

  for (const field of allowedFields) {
    if (data[field] !== undefined) {
      if (field === 'profile') {
        updates['profile'] = { ...data[field] }
      } else {
        updates[field] = data[field]
      }
    }
  }

  if (Object.keys(updates).length > 0) {
    await updateDoc(ref, updates)
  }
}

/**
 * Get public profile by student ID
 * @param {string} studentId - Student ID (not document ID)
 * @returns {Promise<object|null>}
 */
export async function getPublicProfile(studentId) {
  const q = query(
    collection(db, STUDENTS_COLLECTION),
    where('studentId', '==', studentId)
  )
  const snapshot = await getDocs(q)

  if (snapshot.empty) return null

  const doc = snapshot.docs[0]
  const data = doc.data()

  // Check if profile is public
  if (data.leaderboardPreferences?.publicProfile === false) {
    return null
  }

  const stats = calculateStudentStats(data)

  return {
    studentId: data.studentId,
    name: data.name,
    classroom: data.classroom,
    stats,
    profile: data.profile,
    loginStreak: data.loginStreak,
    achievements: data.achievements,
    createdAt: data.createdAt
  }
}

// ─────────────────────────────────────────────────────────────
// PHASE 4: POINT TEMPLATE SERVICES
// ─────────────────────────────────────────────────────────────

export async function getPointTemplates() {
  const q = query(
    collection(db, POINT_TEMPLATES_COLLECTION),
    orderBy('sortOrder', 'asc')
  )
  const snapshot = await getDocs(q)
  return snapshot.docs
    .map((d) => ({ id: d.id, ...d.data() }))
    .filter((t) => t.isActive !== false)
}

export async function createPointTemplate(template) {
  const now = new Date().toISOString()
  const data = {
    ...template,
    isActive: true,
    usageCount: 0,
    createdAt: now,
    updatedAt: now
  }
  const docRef = await addDoc(collection(db, POINT_TEMPLATES_COLLECTION), data)
  return { id: docRef.id, ...data }
}

export async function updatePointTemplate(templateId, data) {
  const ref = doc(db, POINT_TEMPLATES_COLLECTION, templateId)
  await updateDoc(ref, {
    ...data,
    updatedAt: new Date().toISOString()
  })
}

export async function deletePointTemplate(templateId) {
  const ref = doc(db, POINT_TEMPLATES_COLLECTION, templateId)
  await updateDoc(ref, { isActive: false, updatedAt: new Date().toISOString() })
}

// ─────────────────────────────────────────────────────────────
// PHASE 4: BULK POINTS SERVICES
// ─────────────────────────────────────────────────────────────

export async function awardPointsBulk(studentIds, points, reason, teacherId) {
  const results = { success: 0, failed: 0, errors: [] }
  const BATCH_SIZE = 10

  for (let i = 0; i < studentIds.length; i += BATCH_SIZE) {
    const batch = studentIds.slice(i, i + BATCH_SIZE)

    for (const studentDocId of batch) {
      try {
        await runTransaction(db, async (transaction) => {
          const ref = doc(db, STUDENTS_COLLECTION, studentDocId)
          const snap = await transaction.get(ref)
          if (!snap.exists()) throw new Error(`Student ${studentDocId} not found`)

          const data = snap.data()
          const newPoints = Math.max(0, (data.points || 0) + points)

          transaction.update(ref, { points: newPoints })

          // Create point transaction record
          const txRef = doc(collection(db, POINT_TRANSACTIONS_COLLECTION))
          transaction.set(txRef, {
            studentId: data.studentId,
            studentDocId,
            amount: points,
            balance: newPoints,
            reason,
            type: points >= 0 ? 'award' : 'deduction',
            source: 'teacher',
            teacherId,
            timestamp: new Date().toISOString(),
            academicPeriod: new Date().toISOString().slice(0, 7),
            metadata: { bulkOperation: true }
          })
        })
        results.success++
      } catch (error) {
        results.failed++
        results.errors.push({ studentDocId, error: error.message })
      }
    }
  }

  return results
}

export async function awardPointsToClass(classroom, points, reason, teacherId) {
  const q = query(
    collection(db, STUDENTS_COLLECTION),
    where('classroom', '==', classroom)
  )
  const snapshot = await getDocs(q)
  const studentIds = snapshot.docs.map(d => d.id)
  return awardPointsBulk(studentIds, points, reason, teacherId)
}

// ─────────────────────────────────────────────────────────────
// PHASE 4: BEHAVIOR TRACKING SERVICES
// ─────────────────────────────────────────────────────────────

export async function getBehaviorCategories() {
  const q = query(
    collection(db, BEHAVIOR_CATEGORIES_COLLECTION),
    orderBy('name', 'asc')
  )
  const snapshot = await getDocs(q)
  return snapshot.docs
    .map((d) => ({ id: d.id, ...d.data() }))
    .filter((c) => c.isActive !== false)
}

export async function logBehavior(studentId, categoryId, points, notes, teacherId) {
  const now = new Date().toISOString()

  // Get category info
  const catRef = doc(db, BEHAVIOR_CATEGORIES_COLLECTION, categoryId)
  const catSnap = await getDoc(catRef)
  const category = catSnap.exists() ? catSnap.data() : { name: 'Unknown', type: points >= 0 ? 'positive' : 'negative' }

  // Create behavior log
  const logData = {
    studentId,
    categoryId,
    categoryName: category.name,
    type: category.type,
    points,
    reason: notes || '',
    teacherId,
    timestamp: now,
    academicPeriod: now.slice(0, 7),
    metadata: { source: 'behavior_category' }
  }

  const logRef = await addDoc(collection(db, BEHAVIOR_LOGS_COLLECTION), logData)

  // Update student points
  const studentQuery = query(
    collection(db, STUDENTS_COLLECTION),
    where('studentId', '==', studentId)
  )
  const studentSnap = await getDocs(studentQuery)
  if (!studentSnap.empty) {
    const studentDoc = studentSnap.docs[0]
    const studentData = studentDoc.data()
    const newPoints = Math.max(0, (studentData.points || 0) + points)

    const behaviorUpdate = {
      points: newPoints,
      'behavior.totalPositiveBehaviors': (studentData.behavior?.totalPositiveBehaviors || 0) + (category.type === 'positive' ? 1 : 0),
      'behavior.totalNegativeBehaviors': (studentData.behavior?.totalNegativeBehaviors || 0) + (category.type === 'negative' ? 1 : 0),
    }

    if (category.type === 'positive') {
      behaviorUpdate['behavior.currentStreak'] = (studentData.behavior?.currentStreak || 0) + 1
      behaviorUpdate['behavior.negativeStreak'] = 0
    } else {
      behaviorUpdate['behavior.negativeStreak'] = (studentData.behavior?.negativeStreak || 0) + 1
      behaviorUpdate['behavior.currentStreak'] = 0
      behaviorUpdate['behavior.lastNegativeBehaviorAt'] = now
    }

    await updateDoc(doc(db, STUDENTS_COLLECTION, studentDoc.id), behaviorUpdate)
  }

  return { id: logRef.id, ...logData }
}

export async function getStudentBehaviorLog(studentId, logLimit = 20) {
  const q = query(
    collection(db, BEHAVIOR_LOGS_COLLECTION),
    where('studentId', '==', studentId),
    firestoreLimit(200)
  )
  const snapshot = await getDocs(q)
  const list = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }))
  list.sort((a, b) => (b.timestamp || '').localeCompare(a.timestamp || ''))
  return list.slice(0, logLimit)
}

export async function getStudentBehaviorStats(studentId) {
  const logs = await getStudentBehaviorLog(studentId, 100)

  const positive = { count: 0, total: 0 }
  const negative = { count: 0, total: 0 }
  let streak = 0

  for (const log of logs) {
    if (log.type === 'positive') {
      positive.count++
      positive.total += Math.abs(log.points || 0)
    } else {
      negative.count++
      negative.total += Math.abs(log.points || 0)
    }
  }

  // Calculate streak from most recent logs
  for (const log of logs) {
    if (log.type === 'positive') streak++
    else break
  }

  return { positive, negative, streak }
}

// ─────────────────────────────────────────────────────────────
// PHASE 4: ANALYTICS SERVICES
// ─────────────────────────────────────────────────────────────

export async function getClassAnalytics(classroom, timeRange = 'all') {
  // Get students in classroom
  const studentsQuery = query(
    collection(db, STUDENTS_COLLECTION),
    where('classroom', '==', classroom)
  )
  const studentsSnap = await getDocs(studentsQuery)
  const students = studentsSnap.docs.map(d => ({ id: d.id, ...d.data() }))

  if (students.length === 0) {
    return { totalPointsAwarded: 0, avgPerStudent: 0, topPerformers: [], trends: [], studentCount: 0 }
  }

  const totalPoints = students.reduce((sum, s) => sum + (s.points || 0), 0)
  const avgPerStudent = Math.round(totalPoints / students.length)

  // Top performers
  const sorted = [...students].sort((a, b) => (b.points || 0) - (a.points || 0))
  const topPerformers = sorted.slice(0, 3).map(s => ({
    name: s.name,
    studentId: s.studentId,
    points: s.points || 0
  }))

  // Get point transactions for trends
  let trends = []
  try {
    const txQuery = query(
      collection(db, POINT_TRANSACTIONS_COLLECTION),
      where('metadata.classroom', '==', classroom),
      orderBy('timestamp', 'desc'),
      firestoreLimit(100)
    )
    const txSnap = await getDocs(txQuery)
    const transactions = txSnap.docs.map(d => d.data())

    // Group by date
    const byDate = {}
    for (const tx of transactions) {
      const date = tx.timestamp?.slice(0, 10) || 'unknown'
      if (!byDate[date]) byDate[date] = 0
      byDate[date] += tx.amount || 0
    }
    trends = Object.entries(byDate).map(([date, total]) => ({ date, total })).slice(0, 14)
  } catch (e) {
    // Trends may fail if index not created yet
    console.warn('Trends query failed:', e.message)
  }

  return { totalPointsAwarded: totalPoints, avgPerStudent, topPerformers, trends, studentCount: students.length }
}

export async function getStudentAnalytics(studentId, timeRange = 'all') {
  // Get student
  const studentQuery = query(
    collection(db, STUDENTS_COLLECTION),
    where('studentId', '==', studentId)
  )
  const studentSnap = await getDocs(studentQuery)
  if (studentSnap.empty) return null

  const student = { id: studentSnap.docs[0].id, ...studentSnap.docs[0].data() }

  // Get behavior stats
  const behaviorSummary = await getStudentBehaviorStats(studentId)

  // Get recent point transactions
  let pointsHistory = []
  try {
    const txQuery = query(
      collection(db, POINT_TRANSACTIONS_COLLECTION),
      where('studentId', '==', studentId),
      orderBy('timestamp', 'desc'),
      firestoreLimit(50)
    )
    const txSnap = await getDocs(txQuery)
    pointsHistory = txSnap.docs.map(d => ({ id: d.id, ...d.data() }))
  } catch (e) {
    console.warn('Points history query failed:', e.message)
  }

  return {
    student,
    pointsHistory,
    behaviorSummary,
    achievements: student.achievements || { earned: [], progress: {} }
  }
}

export async function exportClassReport(classroom, format = 'json') {
  const analytics = await getClassAnalytics(classroom)

  const studentsQuery = query(
    collection(db, STUDENTS_COLLECTION),
    where('classroom', '==', classroom)
  )
  const studentsSnap = await getDocs(studentsQuery)
  const students = studentsSnap.docs.map(d => ({ id: d.id, ...d.data() }))

  const reportData = {
    classroom,
    generatedAt: new Date().toISOString(),
    analytics,
    students: students.map(s => ({
      studentId: s.studentId,
      name: s.name,
      points: s.points || 0,
      behavior: s.behavior || {},
      inventory: (s.inventory || []).length
    }))
  }

  if (format === 'csv') {
    const headers = 'Student ID,Name,Points,Positive Behaviors,Negative Behaviors,Cards Collected'
    const rows = reportData.students.map(s =>
      `${s.studentId},${s.name},${s.points},${s.behavior.totalPositiveBehaviors || 0},${s.behavior.totalNegativeBehaviors || 0},${s.inventory}`
    )
    return headers + '\n' + rows.join('\n')
  }

  return JSON.stringify(reportData, null, 2)
}

// ─────────────────────────────────────────────────────────────
// PHASE 4: QR CODE SERVICES
// ─────────────────────────────────────────────────────────────

export function generateStudentQRCode(studentId) {
  // Generate QR code URL using external API
  return `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(studentId)}`
}

export async function bulkGenerateQRCodes(classroom) {
  const q = query(
    collection(db, STUDENTS_COLLECTION),
    where('classroom', '==', classroom)
  )
  const snapshot = await getDocs(q)
  return snapshot.docs.map(d => {
    const data = d.data()
    return {
      studentId: data.studentId,
      name: data.name,
      qrUrl: generateStudentQRCode(data.studentId)
    }
  })
}

// ─────────────────────────────────────────────────────────────
// PHASE 4: CLASSROOM HELPER SERVICES
// ─────────────────────────────────────────────────────────────

/**
 * Reset all students' essential resources (points + stardust) to the given amounts.
 * Processes in batches of 499 to stay within Firestore limits.
 * @param {number} points - Points to set (default 100)
 * @param {number} stardust - Stardust to set (default 100)
 * @returns {Promise<number>} Number of students updated
 */
export async function resetAllStudentsResources(points = 100, stardust = 100) {
  const allStudents = await getAllStudents()
  const chunkSize = 499
  for (let i = 0; i < allStudents.length; i += chunkSize) {
    const chunk = allStudents.slice(i, i + chunkSize)
    const batch = writeBatch(db)
    for (const student of chunk) {
      const ref = doc(db, STUDENTS_COLLECTION, student.id)
      batch.update(ref, { points, stardust })
    }
    await batch.commit()
  }
  return allStudents.length
}

/**
 * Get unread trade-request notifications for a specific student.
 * @param {string} studentId - Firestore doc ID of the target student
 * @returns {Promise<Array>}
 */
export async function getStudentTradeNotifications(studentId) {
  const snap = await getDocs(collection(db, ADMIN_NOTIFICATIONS_COLLECTION))
  return snap.docs
    .map(d => ({ id: d.id, ...d.data() }))
    .filter(n => n.type === 'trade_request' && n.targetStudentId === studentId && !n.read)
}

/**
 * Mark all trade-request notifications for a student as read.
 * @param {string} studentId - Firestore doc ID of the target student
 */
export async function markStudentTradeNotificationsRead(studentId) {
  const snap = await getDocs(collection(db, ADMIN_NOTIFICATIONS_COLLECTION))
  const unread = snap.docs.filter(d => {
    const data = d.data()
    return data.type === 'trade_request' && data.targetStudentId === studentId && !data.read
  })
  const batch = writeBatch(db)
  unread.forEach(d => batch.update(d.ref, { read: true }))
  if (unread.length > 0) await batch.commit()
}

export async function getClassrooms() {
  const snapshot = await getDocs(collection(db, STUDENTS_COLLECTION))
  const classrooms = new Map()

  snapshot.docs.forEach(d => {
    const data = d.data()
    const cls = data.classroom || 'Unassigned'
    if (!classrooms.has(cls)) {
      classrooms.set(cls, { name: cls, studentCount: 0 })
    }
    classrooms.get(cls).studentCount++
  })

  return Array.from(classrooms.values()).sort((a, b) => a.name.localeCompare(b.name))
}

export async function getStudentsByClassroom(classroom) {
  if (!classroom || classroom === 'all') {
    return getAllStudents()
  }
  const q = query(
    collection(db, STUDENTS_COLLECTION),
    where('classroom', '==', classroom)
  )
  const snapshot = await getDocs(q)
  return snapshot.docs.map(d => ({ id: d.id, ...d.data() }))
}

// ─────────────────────────────────────────────────────────────
// TRADING SERVICES
// ─────────────────────────────────────────────────────────────

/**
 * Create a trade request between two students
 * @param {string} fromStudentId - Firestore doc ID of sender
 * @param {string} toStudentId - Firestore doc ID of receiver
 * @param {string} offeredCharId - Character ID being offered
 * @param {string} requestedCharId - Character ID being requested
 * @returns {Promise<string>} Trade document ID
 */
export async function createTradeRequest(fromStudentId, toStudentId, offeredCharId, requestedCharId) {
  // Get both students
  const fromRef = doc(db, STUDENTS_COLLECTION, fromStudentId)
  const toRef = doc(db, STUDENTS_COLLECTION, toStudentId)
  const [fromSnap, toSnap] = await Promise.all([getDoc(fromRef), getDoc(toRef)])

  if (!fromSnap.exists() || !toSnap.exists()) {
    throw new Error('Student not found')
  }

  const fromStudent = fromSnap.data()
  const toStudent = toSnap.data()

  // Validate ownership
  const fromOwns = fromStudent.inventory?.some(item => item.charId === offeredCharId)
  const toOwns = toStudent.inventory?.some(item => item.charId === requestedCharId)

  if (!fromOwns || !toOwns) {
    throw new Error('One or both students do not own the specified characters')
  }

  // Get character details to validate rarity
  const [offeredChar, requestedChar] = await Promise.all([
    getCharacterById(offeredCharId),
    getCharacterById(requestedCharId)
  ])

  if (!offeredChar || !requestedChar) {
    throw new Error('Character not found')
  }

  if (offeredChar.rarity !== requestedChar.rarity) {
    throw new Error('Characters must be of the same rarity tier')
  }

  // Create trade request
  const tradeData = {
    fromStudentId,
    toStudentId,
    offeredCharId,
    requestedCharId,
    status: 'pending',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }

  const docRef = await addDoc(collection(db, TRADES_COLLECTION), tradeData)

  await addDoc(collection(db, ADMIN_NOTIFICATIONS_COLLECTION), {
    type: 'trade_request',
    targetStudentId: toStudentId,
    fromStudentId,
    fromStudentName: fromStudent.name || fromStudentId,
    tradeId: docRef.id,
    offeredCharId,
    requestedCharId,
    read: false,
    createdAt: new Date().toISOString()
  })

  return docRef.id
}

/**
 * Get all trade requests for a student (sent and received)
 * @param {string} studentId - Firestore doc ID
 * @returns {Promise<Array>}
 */
export async function getTradeRequests(studentId) {
  const sentQuery = query(
    collection(db, TRADES_COLLECTION),
    where('fromStudentId', '==', studentId),
    where('status', '==', 'pending'),
    orderBy('createdAt', 'desc')
  )

  const receivedQuery = query(
    collection(db, TRADES_COLLECTION),
    where('toStudentId', '==', studentId),
    where('status', '==', 'pending'),
    orderBy('createdAt', 'desc')
  )

  const [sentSnap, receivedSnap] = await Promise.all([
    getDocs(sentQuery),
    getDocs(receivedQuery)
  ])

  const sent = sentSnap.docs.map(d => ({ id: d.id, ...d.data(), type: 'sent' }))
  const received = receivedSnap.docs.map(d => ({ id: d.id, ...d.data(), type: 'received' }))

  return [...received, ...sent]
}

/**
 * Accept a trade request
 * @param {string} tradeId - Trade document ID
 * @returns {Promise<{ success: boolean, message: string }>}
 */
export async function acceptTrade(tradeId) {
  return await runTransaction(db, async (transaction) => {
    const tradeRef = doc(db, TRADES_COLLECTION, tradeId)
    const tradeSnap = await transaction.get(tradeRef)

    if (!tradeSnap.exists()) {
      throw new Error('Trade not found')
    }

    const trade = tradeSnap.data()

    if (trade.status !== 'pending') {
      throw new Error('Trade is no longer pending')
    }

    // Get both students
    const fromRef = doc(db, STUDENTS_COLLECTION, trade.fromStudentId)
    const toRef = doc(db, STUDENTS_COLLECTION, trade.toStudentId)
    const [fromSnap, toSnap] = await Promise.all([
      transaction.get(fromRef),
      transaction.get(toRef)
    ])

    if (!fromSnap.exists() || !toSnap.exists()) {
      throw new Error('Student not found')
    }

    const fromStudent = fromSnap.data()
    const toStudent = toSnap.data()

    // Find and remove characters from inventories
    const fromInventory = fromStudent.inventory || []
    const toInventory = toStudent.inventory || []

    const fromCharIndex = fromInventory.findIndex(item => item.charId === trade.offeredCharId)
    const toCharIndex = toInventory.findIndex(item => item.charId === trade.requestedCharId)

    if (fromCharIndex === -1 || toCharIndex === -1) {
      throw new Error('One or both characters no longer in inventory')
    }

    // Swap characters
    const offeredChar = fromInventory[fromCharIndex]
    const requestedChar = toInventory[toCharIndex]

    fromInventory.splice(fromCharIndex, 1)
    toInventory.splice(toCharIndex, 1)

    fromInventory.push({ ...requestedChar, obtainedAt: new Date().toISOString(), isUsed: false })
    toInventory.push({ ...offeredChar, obtainedAt: new Date().toISOString(), isUsed: false })

    // Update both students
    transaction.update(fromRef, { inventory: fromInventory })
    transaction.update(toRef, { inventory: toInventory })

    // Update trade status
    transaction.update(tradeRef, {
      status: 'accepted',
      completedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    })

    return { success: true, message: 'Trade completed successfully' }
  })
}

/**
 * Reject a trade request
 * @param {string} tradeId - Trade document ID
 */
export async function rejectTrade(tradeId) {
  const ref = doc(db, TRADES_COLLECTION, tradeId)
  await updateDoc(ref, {
    status: 'rejected',
    updatedAt: new Date().toISOString()
  })
}

/**
 * Cancel own trade request
 * @param {string} tradeId - Trade document ID
 */
export async function cancelTrade(tradeId) {
  const ref = doc(db, TRADES_COLLECTION, tradeId)
  await updateDoc(ref, {
    status: 'cancelled',
    updatedAt: new Date().toISOString()
  })
}

/**
 * Get trade history for a student
 * @param {string} studentId - Firestore doc ID
 * @param {number} limit - Max number of trades to return
 * @returns {Promise<Array>}
 */
export async function getTradeHistory(studentId, limit = 20) {
  const sentQuery = query(
    collection(db, TRADES_COLLECTION),
    where('fromStudentId', '==', studentId),
    where('status', 'in', ['accepted', 'rejected', 'cancelled']),
    orderBy('updatedAt', 'desc'),
    firestoreLimit(limit)
  )

  const receivedQuery = query(
    collection(db, TRADES_COLLECTION),
    where('toStudentId', '==', studentId),
    where('status', 'in', ['accepted', 'rejected', 'cancelled']),
    orderBy('updatedAt', 'desc'),
    firestoreLimit(limit)
  )

  const [sentSnap, receivedSnap] = await Promise.all([
    getDocs(sentQuery),
    getDocs(receivedQuery)
  ])

  const sent = sentSnap.docs.map(d => ({ id: d.id, ...d.data(), type: 'sent' }))
  const received = receivedSnap.docs.map(d => ({ id: d.id, ...d.data(), type: 'received' }))

  return [...sent, ...received].sort((a, b) =>
    new Date(b.updatedAt) - new Date(a.updatedAt)
  ).slice(0, limit)
}

// ─────────────────────────────────────────────────────────────
// STARDUST SHOP SERVICES
// ─────────────────────────────────────────────────────────────

/**
 * Get all available shop items
 * @returns {Promise<Array>}
 */
export async function getShopItems() {
  const q = query(collection(db, SHOP_ITEMS_COLLECTION), orderBy('cost', 'asc'))
  const snapshot = await getDocs(q)
  return snapshot.docs.map(d => ({ id: d.id, ...d.data() }))
}

export async function createShopItem(data) {
  const docRef = await addDoc(collection(db, SHOP_ITEMS_COLLECTION), {
    name: data.name || '',
    description: data.description || '',
    cost: data.cost ?? 0,
    costType: data.costType || 'stardust',
    type: data.type || 'gacha_ticket',
    icon: data.icon || '🎁',
    stock: data.stock ?? -1,
    ...(data.rarity != null && { rarity: data.rarity }),
    ...(data.pulls != null && { pulls: data.pulls }),
    ...(data.duration != null && { duration: data.duration }),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  })
  return docRef.id
}

export async function updateShopItem(itemId, data) {
  const ref = doc(db, SHOP_ITEMS_COLLECTION, itemId)
  await updateDoc(ref, { ...data, updatedAt: new Date().toISOString() })
}

export async function deleteShopItem(itemId) {
  await deleteDoc(doc(db, SHOP_ITEMS_COLLECTION, itemId))
}

/**
 * Purchase a shop item
 * @param {string} studentId - Firestore doc ID
 * @param {string} itemId - Shop item ID
 * @returns {Promise<{ success: boolean, item: object, newStardustBalance: number }>}
 */
export async function purchaseShopItem(studentId, itemId) {
  return await runTransaction(db, async (transaction) => {
    const studentRef = doc(db, STUDENTS_COLLECTION, studentId)
    const itemRef = doc(db, SHOP_ITEMS_COLLECTION, itemId)

    const [studentSnap, itemSnap] = await Promise.all([
      transaction.get(studentRef),
      transaction.get(itemRef)
    ])

    if (!studentSnap.exists()) {
      throw new Error('Student not found')
    }

    if (!itemSnap.exists()) {
      throw new Error('Item not found')
    }

    const student = studentSnap.data()
    const item = itemSnap.data()

    const currentStardust = student.stardust || 0

    if (currentStardust < item.cost) {
      throw new Error('Not enough stardust')
    }

    // Check stock
    if (item.stock !== -1 && item.stock <= 0) {
      throw new Error('Item out of stock')
    }

    const newStardust = currentStardust - item.cost

    // Update student
    const updateData = { stardust: newStardust }

    // Handle different item types
    if (item.type === 'character_selector') {
      // Add to student's pending selectors
      const selectors = student.pendingSelectors || []
      selectors.push({ itemId: item.id, rarity: item.rarity, purchasedAt: new Date().toISOString() })
      updateData.pendingSelectors = selectors
    } else if (item.type === 'gacha_ticket') {
      const tickets = student.gachaTickets || { single: 0, ten: 0 }
      if (item.pulls === 1) {
        tickets.single = (tickets.single || 0) + 1
      } else if (item.pulls === 10) {
        tickets.ten = (tickets.ten || 0) + 1
      }
      updateData.gachaTickets = tickets
    } else if (item.type === 'pity_shield') {
      const shields = student.pityShields || 0
      updateData.pityShields = shields + 1
    } else if (item.type === 'double_points') {
      const boosts = student.activeBoosts || []
      boosts.push({
        type: 'double_points',
        expiresAt: new Date(Date.now() + item.duration * 60 * 60 * 1000).toISOString()
      })
      updateData.activeBoosts = boosts
    } else if (item.type === 'luck_boost') {
      const boosts = student.activeBoosts || []
      boosts.push({
        type: 'luck_boost',
        pullsRemaining: item.pulls
      })
      updateData.activeBoosts = boosts
    } else if (item.type === 'profile_frame') {
      const frames = student.profileFrames || []
      if (!frames.includes(item.frameId)) {
        frames.push(item.frameId)
      }
      updateData.profileFrames = frames
    }

    transaction.update(studentRef, updateData)

    // Update stock if limited
    if (item.stock !== -1) {
      transaction.update(itemRef, { stock: item.stock - 1 })
    }

    return { success: true, item, newStardustBalance: newStardust }
  })
}

/**
 * Get student's current stardust balance
 * @param {string} studentId - Firestore doc ID
 * @returns {Promise<number>}
 */
export async function getStudentStardust(studentId) {
  const ref = doc(db, STUDENTS_COLLECTION, studentId)
  const snap = await getDoc(ref)
  if (!snap.exists()) return 0
  return snap.data().stardust || 0
}

// ─────────────────────────────────────────────────────────────
// DUPLICATE CONVERSION SERVICES
// ─────────────────────────────────────────────────────────────

/**
 * Convert a duplicate character to stardust
 * @param {string} studentId - Firestore doc ID
 * @param {number} inventoryIndex - Index in inventory array
 * @returns {Promise<{ success: boolean, stardustEarned: number, newBalance: number }>}
 */
export async function convertDuplicateToStardust(studentId, inventoryIndex) {
  return await runTransaction(db, async (transaction) => {
    const studentRef = doc(db, STUDENTS_COLLECTION, studentId)
    const studentSnap = await transaction.get(studentRef)

    if (!studentSnap.exists()) {
      throw new Error('Student not found')
    }

    const student = studentSnap.data()
    const inventory = student.inventory || []

    if (inventoryIndex < 0 || inventoryIndex >= inventory.length) {
      throw new Error('Invalid inventory index')
    }

    const item = inventory[inventoryIndex]
    const char = await getCharacterById(item.charId)

    if (!char) {
      throw new Error('Character not found')
    }

    // Calculate stardust based on rarity
    const stardustValues = { 3: 15, 4: 50, 5: 200 }
    const stardustEarned = stardustValues[char.rarity] || 10

    // Remove from inventory
    inventory.splice(inventoryIndex, 1)

    const currentStardust = student.stardust || 0
    const newBalance = currentStardust + stardustEarned

    transaction.update(studentRef, {
      inventory,
      stardust: newBalance
    })

    return { success: true, stardustEarned, newBalance }
  })
}

/**
 * Convert all duplicate characters to stardust
 * @param {string} studentId - Firestore doc ID
 * @returns {Promise<{ converted: number, stardustEarned: number, newBalance: number }>}
 */
export async function convertAllDuplicates(studentId) {
  return await runTransaction(db, async (transaction) => {
    const studentRef = doc(db, STUDENTS_COLLECTION, studentId)
    const studentSnap = await transaction.get(studentRef)

    if (!studentSnap.exists()) {
      throw new Error('Student not found')
    }

    const student = studentSnap.data()
    const inventory = student.inventory || []

    // Find duplicates
    const charCounts = {}
    inventory.forEach(item => {
      charCounts[item.charId] = (charCounts[item.charId] || 0) + 1
    })

    const duplicateCharIds = Object.keys(charCounts).filter(charId => charCounts[charId] > 1)

    if (duplicateCharIds.length === 0) {
      return { converted: 0, stardustEarned: 0, newBalance: student.stardust || 0 }
    }

    // Get character details for all duplicates
    const chars = await Promise.all(
      duplicateCharIds.map(charId => getCharacterById(charId))
    )

    const stardustValues = { 3: 15, 4: 50, 5: 200 }
    let totalStardust = 0
    let converted = 0

    // Keep one of each, convert the rest
    const newInventory = []
    const kept = new Set()

    for (const item of inventory) {
      if (charCounts[item.charId] > 1 && !kept.has(item.charId)) {
        // Keep the first one
        newInventory.push(item)
        kept.add(item.charId)
      } else if (charCounts[item.charId] > 1) {
        // Convert duplicate
        const char = chars.find(c => c && c.id === item.charId)
        if (char) {
          totalStardust += stardustValues[char.rarity] || 10
          converted++
        }
      } else {
        // Not a duplicate, keep it
        newInventory.push(item)
      }
    }

    const currentStardust = student.stardust || 0
    const newBalance = currentStardust + totalStardust

    transaction.update(studentRef, {
      inventory: newInventory,
      stardust: newBalance
    })

    return { converted, stardustEarned: totalStardust, newBalance }
  })
}

/**
 * Count duplicates in inventory (pure function)
 * @param {Array} inventory - Student's inventory array
 * @returns {number}
 */
export function getDuplicateCount(inventory) {
  if (!inventory || inventory.length === 0) return 0

  const charCounts = {}
  inventory.forEach(item => {
    charCounts[item.charId] = (charCounts[item.charId] || 0) + 1
  })

  let duplicates = 0
  Object.values(charCounts).forEach(count => {
    if (count > 1) {
      duplicates += count - 1
    }
  })

  return duplicates
}

// ─────────────────────────────────────────────────────────────
// REWARD REDEMPTION SERVICES
// ─────────────────────────────────────────────────────────────

/**
 * Get all redeemable rewards
 * @returns {Promise<Array>}
 */
export async function getRedeemableRewards() {
  const q = query(collection(db, REWARDS_COLLECTION), orderBy('cost', 'asc'))
  const snapshot = await getDocs(q)
  return snapshot.docs.map(d => ({ id: d.id, ...d.data() }))
}

/**
 * Redeem a reward with points
 * @param {string} studentId - Firestore doc ID
 * @param {string} rewardId - Reward ID
 * @returns {Promise<{ success: boolean, redemptionCode: string, reward: object }>}
 */
export async function redeemReward(studentId, rewardId) {
  return await runTransaction(db, async (transaction) => {
    const studentRef = doc(db, STUDENTS_COLLECTION, studentId)
    const rewardRef = doc(db, REWARDS_COLLECTION, rewardId)

    const [studentSnap, rewardSnap] = await Promise.all([
      transaction.get(studentRef),
      transaction.get(rewardRef)
    ])

    if (!studentSnap.exists()) {
      throw new Error('Student not found')
    }

    if (!rewardSnap.exists()) {
      throw new Error('Reward not found')
    }

    const student = studentSnap.data()
    const reward = rewardSnap.data()

    const currentPoints = student.points || 0

    if (currentPoints < reward.cost) {
      throw new Error('Not enough points')
    }

    // Check stock
    if (reward.stock !== -1 && reward.stock <= 0) {
      throw new Error('Reward out of stock')
    }

    // Generate redemption code
    const redemptionCode = `RDM-${Date.now()}-${Math.random().toString(36).substr(2, 6).toUpperCase()}`

    // Create redemption record
    const redemptionData = {
      studentId,
      studentName: student.name,
      studentIdNumber: student.studentId,
      rewardId,
      rewardName: reward.name,
      redemptionCode,
      status: 'pending',
      redeemedAt: new Date().toISOString(),
      verifiedAt: null
    }

    const redemptionRef = doc(collection(db, REDEMPTIONS_COLLECTION))
    transaction.set(redemptionRef, redemptionData)

    // Deduct points
    transaction.update(studentRef, {
      points: currentPoints - reward.cost
    })

    // Update stock if limited
    if (reward.stock !== -1) {
      transaction.update(rewardRef, { stock: reward.stock - 1 })
    }

    return { success: true, redemptionCode, reward }
  })
}

/**
 * Get redemption history for a student
 * @param {string} studentId - Firestore doc ID
 * @returns {Promise<Array>}
 */
export async function getRedemptionHistory(studentId) {
  const q = query(
    collection(db, REDEMPTIONS_COLLECTION),
    where('studentId', '==', studentId),
    orderBy('redeemedAt', 'desc')
  )
  const snapshot = await getDocs(q)
  return snapshot.docs.map(d => ({ id: d.id, ...d.data() }))
}

/**
 * Verify a redemption code (for teachers)
 * @param {string} redemptionCode - Redemption code
 * @returns {Promise<{ valid: boolean, student: object, reward: object, redeemedAt: string } | null>}
 */
export async function verifyRedemption(redemptionCode) {
  const q = query(
    collection(db, REDEMPTIONS_COLLECTION),
    where('redemptionCode', '==', redemptionCode)
  )
  const snapshot = await getDocs(q)

  if (snapshot.empty) {
    return null
  }

  const redemption = { id: snapshot.docs[0].id, ...snapshot.docs[0].data() }

  // Mark as verified
  if (redemption.status === 'pending') {
    await updateDoc(doc(db, REDEMPTIONS_COLLECTION, redemption.id), {
      status: 'verified',
      verifiedAt: new Date().toISOString()
    })
  }

  return {
    valid: true,
    student: {
      name: redemption.studentName,
      studentId: redemption.studentIdNumber
    },
    reward: {
      name: redemption.rewardName
    },
    redeemedAt: redemption.redeemedAt,
    status: redemption.status
  }
}

// ─────────────────────────────────────────────────────────────
// MINI-GAME SERVICES
// ─────────────────────────────────────────────────────────────

/**
 * Check if student can play a daily game
 * @param {string} studentId - Firestore document ID
 * @param {string} gameType - 'spinWheel' | 'quiz' | 'scratchCard'
 * @returns {Promise<{ canPlay: boolean, lastPlayed: string, nextAvailable: string }>}
 */
export async function canPlayDailyGame(studentId, gameType) {
  const ref = doc(db, STUDENTS_COLLECTION, studentId)
  const snap = await getDoc(ref)

  if (!snap.exists()) {
    return { canPlay: true, lastPlayed: null, nextAvailable: null }
  }

  const data = snap.data()
  const dailyGames = data.dailyGames || {}
  const gameData = dailyGames[gameType]

  if (!gameData || !gameData.lastPlayed) {
    return { canPlay: true, lastPlayed: null, nextAvailable: null }
  }

  const today = new Date().toISOString().split('T')[0]
  const lastPlayedDate = gameData.lastPlayed.split('T')[0]

  if (lastPlayedDate === today) {
    // Already played today
    const tomorrow = new Date()
    tomorrow.setDate(tomorrow.getDate() + 1)
    tomorrow.setHours(0, 0, 0, 0)

    return {
      canPlay: false,
      lastPlayed: gameData.lastPlayed,
      nextAvailable: tomorrow.toISOString()
    }
  }

  return { canPlay: true, lastPlayed: gameData.lastPlayed, nextAvailable: null }
}

/**
 * Record game play and award reward
 * @param {string} studentId - Firestore document ID
 * @param {string} gameType - 'spinWheel' | 'quiz' | 'scratchCard'
 * @param {object} reward - { type: 'points' | 'stardust', value: number }
 * @returns {Promise<object>} - Updated student data
 */
export async function recordGamePlay(studentId, gameType, reward) {
  const ref = doc(db, STUDENTS_COLLECTION, studentId)

  return await runTransaction(db, async (transaction) => {
    const snap = await transaction.get(ref)
    if (!snap.exists()) throw new Error('Student not found')

    const data = snap.data()
    const now = new Date().toISOString()
    const today = now.split('T')[0]

    // Check if already played today
    const dailyGames = data.dailyGames || {}
    const gameData = dailyGames[gameType]

    if (gameData && gameData.lastPlayed) {
      const lastPlayedDate = gameData.lastPlayed.split('T')[0]
      if (lastPlayedDate === today) {
        throw new Error('Already played this game today')
      }
    }

    const updates = {
      [`dailyGames.${gameType}`]: {
        lastPlayed: now,
        lastReward: reward
      }
    }

    // Award reward
    if (reward.type === 'points') {
      updates.points = (data.points || 0) + reward.value
      updates['stats.totalPointsEarned'] = (data.stats?.totalPointsEarned || 0) + reward.value
    } else if (reward.type === 'stardust') {
      updates.stardust = (data.stardust || 0) + reward.value
    }

    transaction.update(ref, updates)

    return { success: true, reward }
  })
}

/**
 * Get status of all daily games for a student
 * @param {string} studentId - Firestore document ID
 * @returns {Promise<object>} - Status of all games
 */
export async function getDailyGameStatus(studentId) {
  const ref = doc(db, STUDENTS_COLLECTION, studentId)
  const snap = await getDoc(ref)

  if (!snap.exists()) {
    return {
      spinWheel: { played: false, reward: null },
      quiz: { played: false, reward: null },
      scratchCard: { played: false, reward: null }
    }
  }

  const data = snap.data()
  const dailyGames = data.dailyGames || {}
  const today = new Date().toISOString().split('T')[0]

  const gameTypes = ['spinWheel', 'quiz', 'scratchCard']
  const status = {}

  for (const gameType of gameTypes) {
    const gameData = dailyGames[gameType]

    if (!gameData || !gameData.lastPlayed) {
      status[gameType] = { played: false, reward: null }
    } else {
      const lastPlayedDate = gameData.lastPlayed.split('T')[0]
      status[gameType] = {
        played: lastPlayedDate === today,
        reward: lastPlayedDate === today ? gameData.lastReward : null
      }
    }
  }

  return status
}

/**
 * Get random quiz questions
 * @param {string} category - Optional category filter
 * @param {number} count - Number of questions to return
 * @returns {Promise<Array>} - Array of quiz questions
 */
export async function getQuizQuestions(category = null, count = 5) {
  let q

  if (category) {
    q = query(
      collection(db, QUIZ_QUESTIONS_COLLECTION),
      where('category', '==', category)
    )
  } else {
    q = query(collection(db, QUIZ_QUESTIONS_COLLECTION))
  }

  const snapshot = await getDocs(q)
  const allQuestions = snapshot.docs.map(d => ({ id: d.id, ...d.data() }))

  // Shuffle and return random questions
  const shuffled = allQuestions.sort(() => Math.random() - 0.5)
  return shuffled.slice(0, count)
}

/**
 * Get all quiz questions (สำหรับระบบครู)
 */
export async function getAllQuizQuestions() {
  const snapshot = await getDocs(collection(db, QUIZ_QUESTIONS_COLLECTION))
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }))
}

/**
 * Add a quiz question (ครูเพิ่มคำถามเกมรายวัน)
 * @param {object} data - { question, options: string[], correctIndex: number, category: string }
 */
export async function addQuizQuestion(data) {
  const { question, options, correctIndex, category } = data
  if (!question || !Array.isArray(options) || options.length < 2 || typeof correctIndex !== 'number') {
    throw new Error('กรุณากรอกคำถาม ตัวเลือกอย่างน้อย 2 ข้อ และระบุคำตอบที่ถูก')
  }
  const docRef = await addDoc(collection(db, QUIZ_QUESTIONS_COLLECTION), {
    question: String(question),
    options: options.map((o) => String(o)),
    correctIndex: Math.max(0, Math.min(correctIndex, options.length - 1)),
    category: String(category || 'general'),
  })
  return docRef.id
}

/**
 * Add multiple quiz questions (นำเข้าจากภายนอก)
 * @param {Array<{ question: string, options: string[], correctIndex: number, category?: string }>} list
 */
export async function addQuizQuestionsBulk(list) {
  const batch = writeBatch(db)
  const added = []
  for (const item of list) {
    if (!item.question || !Array.isArray(item.options) || item.options.length < 2) continue
    const correctIndex = Math.max(0, Math.min(Number(item.correctIndex) || 0, item.options.length - 1))
    const docRef = doc(collection(db, QUIZ_QUESTIONS_COLLECTION))
    batch.set(docRef, {
      question: String(item.question).trim(),
      options: item.options.map((o) => String(o).trim()).filter(Boolean),
      correctIndex,
      category: String(item.category || 'general'),
    })
    added.push(docRef.id)
  }
  if (added.length > 0) await batch.commit()
  return added
}

/**
 * Delete a quiz question
 */
export async function deleteQuizQuestion(questionId) {
  await deleteDoc(doc(db, QUIZ_QUESTIONS_COLLECTION, questionId))
}

// ─────────────────────────────────────────────────────────────
// Announcements (ครูโพสต์ ประกาศ — นักเรียนเห็นบนโฮม/แถบ)
// ─────────────────────────────────────────────────────────────

/**
 * Get all announcements (for teacher dashboard)
 */
export async function getAllAnnouncements() {
  const q = query(
    collection(db, ANNOUNCEMENTS_COLLECTION),
    orderBy('createdAt', 'desc')
  )
  const snapshot = await getDocs(q)
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }))
}

/**
 * Get the latest active announcement (for students on Home/Navbar)
 */
export async function getLatestActiveAnnouncement() {
  const q = query(
    collection(db, ANNOUNCEMENTS_COLLECTION),
    orderBy('createdAt', 'desc'),
    firestoreLimit(20)
  )
  const snapshot = await getDocs(q)
  const active = snapshot.docs.find((d) => d.data().isActive !== false)
  return active ? { id: active.id, ...active.data() } : null
}

export async function createAnnouncement(data) {
  const docRef = await addDoc(collection(db, ANNOUNCEMENTS_COLLECTION), {
    title: data.title || '',
    body: data.body || '',
    isActive: data.isActive !== false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  })
  return docRef.id
}

export async function updateAnnouncement(id, data) {
  const ref = doc(db, ANNOUNCEMENTS_COLLECTION, id)
  await updateDoc(ref, {
    ...(data.title != null && { title: data.title }),
    ...(data.body != null && { body: data.body }),
    ...(data.isActive != null && { isActive: data.isActive }),
    updatedAt: new Date().toISOString(),
  })
}

export async function deleteAnnouncement(id) {
  await deleteDoc(doc(db, ANNOUNCEMENTS_COLLECTION, id))
}

// ─────────────────────────────────────────────────────────────
// Teachers / Admins (ครูเพิ่มแอดมินได้)
// ─────────────────────────────────────────────────────────────

/**
 * Get all teacher/admin IDs (รหัสที่ถือว่าเป็นครู/แอดมิน)
 * @returns {Promise<Array<{ id: string, teacherId: string, name?: string, createdAt?: string }>>}
 */
export async function getTeachers() {
  const snapshot = await getDocs(collection(db, TEACHERS_COLLECTION))
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }))
}

/**
 * Add a teacher/admin by student ID (รหัสนั้นต้องมีบัญชีนักเรียนแล้ว ใช้ล็อกอินเหมือนนักเรียน)
 * @param {string} teacherId - รหัสประจำตัว เช่น T002
 * @param {string} [name] - ชื่อแสดง (ถ้ามี)
 */
export async function addTeacher(teacherId, name = '') {
  const id = String(teacherId).trim().toUpperCase()
  if (!id) throw new Error('กรุณาระบุรหัสแอดมิน')
  const ref = doc(db, TEACHERS_COLLECTION, id)
  await setDoc(ref, {
    teacherId: id,
    name: name || id,
    createdAt: new Date().toISOString()
  })
}

/**
 * Remove teacher/admin
 * @param {string} teacherId - document ID ใน collection teachers
 */
export async function deleteTeacher(teacherId) {
  await deleteDoc(doc(db, TEACHERS_COLLECTION, teacherId))
}

// ─────────────────────────────────────────────────────────────
// Rare Cards (การ์ดแรร์พิเศษ 6★ — ครูเท่านั้นที่สร้าง/มอบได้)
// ─────────────────────────────────────────────────────────────

/**
 * เพิ่มการ์ดแรร์ใหม่
 * @param {object} data - { name, description, imageUrl, ability_name, ability_description, createdBy }
 * @returns {Promise<string>} document ID
 */
export async function addRareCard(data) {
  const now = new Date().toISOString()
  const payload = {
    name: data.name || '',
    description: data.description || '',
    imageUrl: data.imageUrl || '',
    ability_name: data.ability_name || '',
    ability_description: data.ability_description || '',
    rarity: 6,
    createdAt: now,
    updatedAt: now,
    createdBy: data.createdBy || '',
  }
  const ref = await addDoc(collection(db, RARE_CARDS_COLLECTION), payload)
  return ref.id
}

/**
 * ดึงการ์ดแรร์ทั้งหมด
 * @returns {Promise<Array<object>>}
 */
export async function getAllRareCards() {
  const q = query(collection(db, RARE_CARDS_COLLECTION), orderBy('createdAt', 'desc'))
  const snapshot = await getDocs(q)
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }))
}

/**
 * ดึงการ์ดแรร์ตาม ID
 * @param {string} rareCardId
 * @returns {Promise<object|null>}
 */
export async function getRareCardById(rareCardId) {
  const ref = doc(db, RARE_CARDS_COLLECTION, rareCardId)
  const snap = await getDoc(ref)
  if (!snap.exists()) return null
  return { id: snap.id, ...snap.data() }
}

/**
 * แก้ไขการ์ดแรร์
 * @param {string} rareCardId
 * @param {object} data
 */
export async function updateRareCard(rareCardId, data) {
  const ref = doc(db, RARE_CARDS_COLLECTION, rareCardId)
  await updateDoc(ref, { ...data, updatedAt: new Date().toISOString() })
}

/**
 * ลบการ์ดแรร์
 * @param {string} rareCardId
 */
export async function deleteRareCard(rareCardId) {
  await deleteDoc(doc(db, RARE_CARDS_COLLECTION, rareCardId))
}

/**
 * ครูมอบการ์ดแรร์ให้นักเรียน — เพิ่มเข้า inventory ด้วย rarity 6 + isRare flag
 * @param {string} studentDocId
 * @param {object} rareCard - { id, name, ability_name, ability_description, imageUrl }
 * @param {string} [givenBy] - Teacher ID
 * @returns {Promise<void>}
 */
export async function giveRareCardToStudent(studentDocId, rareCard, givenBy = '') {
  const ref = doc(db, STUDENTS_COLLECTION, studentDocId)
  const snap = await getDoc(ref)
  if (!snap.exists()) throw new Error('ไม่พบนักเรียน')
  const data = snap.data()
  const currentInventory = data.inventory ?? []
  const obtainedAt = new Date().toISOString()
  const entry = {
    charId: rareCard.id,
    theme: 'rare',
    rarity: 6,
    isRare: true,
    obtainedAt,
    isUsed: false,
    givenBy: givenBy || '',
  }
  await updateDoc(ref, { inventory: [...currentInventory, entry] })
}
