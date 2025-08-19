import { Routes, Route, Navigate, Link, useNavigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import axios from 'axios'
import Dashboard from './pages/Dashboard.jsx'
import Customers from './pages/Customers.jsx'
import CustomerDetail from './pages/CustomerDetail.jsx'
import Settings from './pages/Settings.jsx'
import Login from './pages/Login.jsx'
import Signup from './pages/Signup.jsx'

axios.defaults.baseURL = import.meta.env.VITE_API_URL || 'http://localhost:4000'
axios.defaults.withCredentials = true

function ProtectedRoute({ children }) {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('user') || 'null'))
  if (!user) return <Navigate to="/login" replace />
  return children
}

function NavBar() {
  const navigate = useNavigate()
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'light')
  useEffect(() => {
    const root = document.documentElement
    if (theme === 'dark') root.classList.add('dark')
    else root.classList.remove('dark')
    localStorage.setItem('theme', theme)
  }, [theme])
  const user = JSON.parse(localStorage.getItem('user') || 'null')
  async function logout() {
    await axios.post('/logout')
    localStorage.removeItem('user')
    navigate('/login')
  }
  return (
    <div className="sticky top-0 z-10 bg-white/80 dark:bg-slate-900/80 backdrop-blur border-b border-black/5">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <span className="text-2xl font-extrabold text-primary">Mini Khata Book</span>
        </Link>
        <div className="flex items-center gap-3">
          <Link to="/" className="btn btn-outline">Dashboard</Link>
          <Link to="/customers" className="btn btn-outline">Customers</Link>
          <Link to="/settings" className="btn btn-outline">Settings</Link>
          <button onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} className="btn">
            {theme === 'dark' ? '🌞' : '🌙'}
          </button>
          {user && <button className="btn btn-primary" onClick={logout}>Logout</button>}
        </div>
      </div>
    </div>
  )
}

export default function App() {
  return (
    <div className="min-h-screen bg-secondary dark:bg-slate-900">
      <NavBar />
      <div className="max-w-6xl mx-auto p-4">
        <Routes>
          <Route path="/" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/customers" element={<ProtectedRoute><Customers /></ProtectedRoute>} />
          <Route path="/customers/:id" element={<ProtectedRoute><CustomerDetail /></ProtectedRoute>} />
          <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </div>
  )
}

