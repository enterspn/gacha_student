import React, { Suspense, lazy } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './contexts/AuthContext'

// Lazy load page components
const LoginPage = lazy(() => import('./pages/LoginPage'))
const RegisterPage = lazy(() => import('./pages/RegisterPage'))
const HomePage = lazy(() => import('./pages/HomePage'))
const GachaPage = lazy(() => import('./pages/GachaPage'))
const InventoryPage = lazy(() => import('./pages/InventoryPage'))
const ScannerPage = lazy(() => import('./pages/ScannerPage'))
const TeacherDashboard = lazy(() => import('./pages/TeacherDashboard'))
const QuestBoardPage = lazy(() => import('./pages/QuestBoardPage'))
const LeaderboardPage = lazy(() => import('./pages/LeaderboardPage'))
const AlbumPage = lazy(() => import('./pages/AlbumPage'))
const ProfilePage = lazy(() => import('./pages/ProfilePage'))
const TradingPage = lazy(() => import('./pages/TradingPage'))
const ShopPage = lazy(() => import('./pages/ShopPage'))
const MiniGamesPage = lazy(() => import('./pages/MiniGamesPage'))

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth()
  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>
  if (!user) return <Navigate to="/login" replace />
  return children
}

function App() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-[#050510] flex flex-col items-center justify-center">
        <div className="w-12 h-12 border-2 border-[#00f3ff] border-t-transparent rounded-full animate-spin mb-4" />
        <p className="font-mono text-[#00f3ff] text-xs tracking-[0.3em] uppercase animate-pulse">
          // ระบบกำลังเตรียมความพร้อม...
        </p>
      </div>
    }>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/" element={<ProtectedRoute><HomePage /></ProtectedRoute>} />
        <Route path="/gacha/:bannerId" element={<ProtectedRoute><GachaPage /></ProtectedRoute>} />
        <Route path="/inventory" element={<ProtectedRoute><InventoryPage /></ProtectedRoute>} />
        <Route path="/quests" element={<ProtectedRoute><QuestBoardPage /></ProtectedRoute>} />
        <Route path="/leaderboard" element={<ProtectedRoute><LeaderboardPage /></ProtectedRoute>} />
        <Route path="/album" element={<ProtectedRoute><AlbumPage /></ProtectedRoute>} />
        <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
        <Route path="/profile/:studentId" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
        <Route path="/trading" element={<ProtectedRoute><TradingPage /></ProtectedRoute>} />
        <Route path="/shop" element={<ProtectedRoute><ShopPage /></ProtectedRoute>} />
        <Route path="/games" element={<ProtectedRoute><MiniGamesPage /></ProtectedRoute>} />
        <Route path="/scanner" element={<ScannerPage />} />
        <Route path="/teacher/dashboard" element={<TeacherDashboard />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  )
}

export default App
