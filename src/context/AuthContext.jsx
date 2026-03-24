import { createContext, useContext, useState, useEffect, useRef } from 'react'
import { io } from 'socket.io-client'
import api from '../lib/api'
import toast from 'react-hot-toast'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(() => localStorage.getItem('lf_token'))
  const [loading, setLoading] = useState(true)
  const [socket, setSocket] = useState(null)
  const [onlineUsers, setOnlineUsers] = useState({}) // userId -> { online, availability }
  const socketRef = useRef(null)

  // Bootstrap
  // useEffect(() => {
  //   if (token) {
  //     api.defaults.headers.common['Authorization'] = `Bearer ${token}`
  //     api.get('/auth/me')
  //       .then(r => { setUser(r.data); connectSocket(token) })
  //       .catch(() => { localStorage.removeItem('lf_token'); setToken(null) })
  //       .finally(() => setLoading(false))
  //   } else {
  //     setLoading(false)
  //   }
  // }, [])
  useEffect(() => {

    if (!token) {
      setLoading(false)
      return
    }

    api.defaults.headers.common['Authorization'] = `Bearer ${token}`

    api.get('/auth/me')
      .then(r => {

        setUser(r.data)

        connectSocket(token)

      })
      .catch(() => {

        localStorage.removeItem('lf_token')

        setToken(null)

      })
      .finally(() => setLoading(false))

  }, [token])

  // function connectSocket(tkn) {
  //   if (socketRef.current) return
  //   const s = io('/', { auth: { token: tkn }, transports: ['websocket'] })
  //   socketRef.current = s
  //   setSocket(s)

  //   s.on('user:online', ({ userId, online }) => {
  //     setOnlineUsers(prev => ({ ...prev, [userId]: { ...prev[userId], online } }))
  //   })
  //   s.on('user:availability', ({ userId, availability }) => {
  //     setOnlineUsers(prev => ({ ...prev, [userId]: { ...prev[userId], availability } }))
  //   })
  //   s.on('lead:hot_assigned', (lead) => {
  //     toast.success(`🔥 New hot lead assigned: ${lead.name}`)
  //   })
  //   s.on('lead:assigned', (lead) => {
  //     toast(`📋 New lead: ${lead.name}`, { icon: '📋' })
  //   })
  // }
  function connectSocket(tkn) {

    if (socketRef.current) return

    const s = io('/', {
      auth: { token: tkn },
      transports: ['websocket']
    })

    socketRef.current = s
    setSocket(s)

    s.on('user:online', ({ userId, online }) => {
      setOnlineUsers(prev => ({ ...prev, [userId]: { ...prev[userId], online } }))
      window.dispatchEvent(new Event("refresh-team"))
    })

    s.on('user:availability', ({ userId, availability }) => {
      setOnlineUsers(prev => ({ ...prev, [userId]: { ...prev[userId], availability } }))
      window.dispatchEvent(new Event("refresh-team"))
      window.dispatchEvent(new Event("refresh-dashboard"))
    })

    s.on('lead:updated', () => {
      window.dispatchEvent(new Event("refresh-dashboard"))
    })

    s.on('lead:assigned', (lead) => {
      window.dispatchEvent(new Event("refresh-dashboard"))
    })

  }

  async function setAvailability(availability) {
    await api.patch("/auth/availability", { availability })
    setUser(prev => ({ ...prev, availability }))
    socketRef.current?.emit("availability:change", { availability })
  }

  async function login(email, password) {
    const res = await api.post('/auth/login', { email, password })
    const { token: tkn, user: u } = res.data
    localStorage.setItem('lf_token', tkn)
    api.defaults.headers.common['Authorization'] = `Bearer ${tkn}`
    setToken(tkn); setUser(u)
    connectSocket(tkn)
    return u
  }
  async function setAvailability(status) {

    await api.patch("/auth/availability", {
      availability: status
    });

    setUser(prev => ({
      ...prev,
      availability: status
    }));

    socketRef.current?.emit("availability:change", {
      availability: status
    });

  }
  async function logout() {
    try { await api.post('/auth/logout') } catch { }
    localStorage.removeItem('lf_token')
    api.defaults.headers.common['Authorization'] = ''
    if (socketRef.current) { socketRef.current.disconnect(); socketRef.current = null }
    setToken(null); setUser(null); setSocket(null)
  }

  // async function setAvailability(availability) {
  //   await api.patch('/auth/availability', { availability })
  //   setUser(prev => ({ ...prev, availability }))
  //   socketRef.current?.emit('availability:change', { availability })
  // }

  return (
    <AuthContext.Provider value={{ user, setUser, token, loading, socket, onlineUsers, login, logout, setAvailability }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
