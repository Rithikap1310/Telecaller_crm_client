import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'
import { Eye, EyeOff } from 'lucide-react'

const ROLES = [
  { value: 'ADMIN', label: 'Admin' },
  { value: 'TELECALLER', label: 'Telecaller' },
  { value: 'ASSOCIATE', label: 'Associate' },
]

const HINTS = {
  ADMIN: [['Admin', 'admin@leadflow.com', 'admin123']],
  TELECALLER: [['Ravi', 'ravi@leadflow.com', 'ravi123'], ['Priya', 'priya@leadflow.com', 'priya123'], ['Arjun', 'arjun@leadflow.com', 'arjun123']],
  ASSOCIATE: [['Deepak', 'deepak@leadflow.com', 'deepak123'], ['Sneha', 'sneha@leadflow.com', 'sneha123']],
}

export default function LoginPage() {
  const [role, setRole] = useState('ADMIN')
  const [email, setEmail] = useState('')
  const [password, setPass] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  async function handleLogin(e) {
    e.preventDefault()
    setLoading(true)
    try {
      const user = await login(email, password)
      if (user.mustChangePassword) {
        navigate('/change-password')
      } else {
        toast.success(`Welcome back, ${user.name}!`)
        const paths = { ADMIN: '/', TELECALLER: '/tc', ASSOCIATE: '/associate' }
        navigate(paths[user.role] || '/')
      }
    } catch (err) {
      toast.error(err.response?.data?.error || 'Invalid credentials')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-bg flex items-center justify-center relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_50%_at_50%_0%,rgba(59,130,246,0.1),transparent)]" />
      <div className="w-[440px] bg-s1 border border-bord2 rounded-3xl p-10 relative z-10 shadow-2xl">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-500 flex items-center justify-center text-2xl mx-auto mb-3 shadow-lg shadow-blue-500/30">⚡</div>
          <h1 className="text-2xl font-extrabold tracking-tight">RealCRM</h1>
          <p className="text-sm text-slate-400 mt-1">Automated Telecaller Portal</p>
        </div>

        {/* Role selector */}
        <div className="grid grid-cols-3 gap-2 mb-6">
          {ROLES.map(r => (
            <button key={r.value} onClick={() => { setRole(r.value); setEmail(''); setPass('') }}
              className={`p-3 rounded-xl border-2 text-center cursor-pointer transition-all ${role === r.value ? 'border-blue-500 bg-blue-500/10' : 'border-border bg-s2 hover:border-bord2'}`}>
              <div className="text-xl mb-1">{r.icon}</div>
              <div className={`text-xs font-bold ${role === r.value ? 'text-blue-300' : 'text-slate-400'}`}>{r.label}</div>
            </button>
          ))}
        </div>

        {/* Credential hints */}
        <div className="bg-s2 border border-border rounded-xl p-3 mb-5">
          <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">Demo Credentials</div>
          {HINTS[role].map(([name, em, pw]) => (
            <button key={em} onClick={() => { setEmail(em); setPass(pw) }}
              className="w-full flex items-center gap-2 py-1.5 px-2 rounded-lg hover:bg-s3 transition-colors text-left cursor-pointer">
              <span className="text-[10px] font-bold text-slate-500 w-14 uppercase">{name}</span>
              <span className="text-xs font-mono text-blue-300">{em} / {pw}</span>
            </button>
          ))}
        </div>

        <form onSubmit={handleLogin}>
          <div className="mb-3">
            <label className="label">Email</label>
            <input className="input" type="email" placeholder="Enter email" value={email} onChange={e => setEmail(e.target.value)} required />
          </div>
          <div className="mb-5">
            <div className="flex justify-between items-end mb-1">
              <label className="label !mb-0">Password</label>
              <Link to="/forgot-password" className="text-[10px] font-bold text-blue-400 hover:text-blue-300 hover:underline transition-colors">
                Forgot Password?
              </Link>
            </div>
            <div className="relative">
              <input
                className="input w-full pr-10"
                type={showPass ? 'text' : 'password'}
                placeholder="Enter password"
                value={password}
                onChange={e => setPass(e.target.value)}
                required
              />
              <button
                type="button"
                onClick={() => setShowPass(!showPass)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors"
              >
                {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>
          <button type="submit" disabled={loading}
            className="w-full py-3 rounded-xl font-bold text-sm bg-gradient-to-r from-blue-500 to-indigo-500 text-white transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-blue-500/25 disabled:opacity-60 cursor-pointer">
            {loading ? 'Signing in...' : 'Sign In →'}
          </button>
        </form>
      </div>
    </div>
  )
}
