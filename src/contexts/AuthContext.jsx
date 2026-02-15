import { createContext, useContext, useState, useCallback } from 'react'
import { doc, getDoc } from 'firebase/firestore'
import { db } from '../firebase/config'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(false)

  const refreshUser = useCallback(async (userId) => {
    const id = userId ?? user?.id
    if (!id) return
    try {
      const snap = await getDoc(doc(db, 'students', id))
      if (snap.exists()) setUser({ id: snap.id, ...snap.data() })
    } catch (e) {
      console.error('Refresh user failed', e)
    }
  }, [user?.id])

  const login = async (studentId, password) => {
    setLoading(true)
    try {
      const { getStudent } = await import('../firebase/services')
      const id = String(studentId).trim()
      const pwd = String(password || '').trim()

      if (!id) return { ok: false, message: 'กรุณากรอกรหัสนักเรียน' }
      if (!pwd) return { ok: false, message: 'กรุณากรอกรหัสผ่าน' }

      const student = await getStudent(id)
      if (!student) {
        setUser(null)
        return { ok: false, message: 'ไม่พบรหัสนักเรียนในระบบ' }
      }

      // ถ้ามีรหัสผ่านในระบบ ต้องตรงเท่านั้น
      if (student.password) {
        if (student.password !== pwd) {
          return { ok: false, message: 'รหัสผ่านไม่ถูกต้อง' }
        }
      } else {
        // บัญชียังไม่มีรหัสผ่าน (สร้างโดยครู/seed) — ไม่อนุญาตให้ล็อกอินด้วยรหัสอะไรก็ได้
        return {
          ok: false,
          message: 'บัญชีนี้ยังไม่ได้ตั้งรหัสผ่าน กรุณาติดต่อครูหรือผู้ดูแลระบบ'
        }
      }

      setUser({ id: student.id, ...student })
      return { ok: true }
    } catch (e) {
      console.error('Login failed', e)
      setUser(null)
      return { ok: false, message: 'Login Error: ' + e.message }
    } finally {
      setLoading(false)
    }
  }

  const register = async (data) => {
    setLoading(true)
    try {
      const { registerStudent } = await import('../firebase/services')
      const student = await registerStudent(data)
      setUser({ id: student.id, ...student })
      return { ok: true }
    } catch (e) {
      return { ok: false, message: e.message }
    } finally {
      setLoading(false)
    }
  }

  const logout = () => setUser(null)

  const value = {
    user,
    loading,
    login,
    logout,
    register,
    refreshUser,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
