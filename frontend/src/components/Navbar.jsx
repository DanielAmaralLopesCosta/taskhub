import { useState, useRef, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Bell, Sun, Moon, LogOut, Plus, Briefcase } from 'lucide-react'
import { useAuth }          from '../context/AuthContext'
import { useNotifications } from '../context/NotificationContext'

export default function Navbar() {
  const { user, logout }    = useAuth()
  const { notifications, unreadCount, markAllRead } = useNotifications()
  const navigate            = useNavigate()
  const [dark, setDark]     = useState(() => localStorage.getItem('th_theme') !== 'light')
  const [showNotif, setShowNotif] = useState(false)
  const notifRef = useRef(null)

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
    localStorage.setItem('th_theme', dark ? 'dark' : 'light')
  }, [dark])

  useEffect(() => {
    const fn = (e) => { if (notifRef.current && !notifRef.current.contains(e.target)) setShowNotif(false) }
    document.addEventListener('mousedown', fn)
    document.addEventListener('touchstart', fn)
    return () => {
      document.removeEventListener('mousedown', fn)
      document.removeEventListener('touchstart', fn)
    }
  }, [])

  return (
    <header className="sticky top-0 z-30 bg-white/80 dark:bg-slate-900/80 backdrop-blur border-b border-slate-200 dark:border-slate-800">
      <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <Briefcase size={20} className="text-violet-500"/>
          <span className="font-bold text-lg">Task<span className="text-violet-500">Hub</span></span>
        </Link>

        <div className="flex items-center gap-2">
          {user?.role === 'poster' && (
            <Link to="/tasks/new" className="btn-primary flex items-center gap-1.5 py-1.5">
              <Plus size={15}/> Nova Task
            </Link>
          )}

          {/* Notificações */}
          {user && (
            <div className="relative" ref={notifRef}>
              <button onClick={() => { setShowNotif(s => !s); markAllRead() }}
                className="relative p-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-violet-400 transition-colors">
                <Bell size={16}/>
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>
              {showNotif && (
                <div className="absolute right-0 top-full mt-2 w-72 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-lg overflow-hidden z-50">
                  <div className="p-3 border-b border-slate-100 dark:border-slate-700 font-semibold text-sm">Notificações</div>
                  {notifications.length === 0
                    ? <p className="p-4 text-sm text-slate-400 text-center">Nenhuma notificação</p>
                    : notifications.slice(0, 8).map(n => (
                        <div key={n.id} className={`px-3 py-2 text-sm border-b border-slate-100 dark:border-slate-700 ${!n.read ? 'bg-violet-50 dark:bg-violet-950/30' : ''}`}>
                          {n.type === 'proposal'  && `📩 Nova proposta em "${n.taskTitle}"`}
                          {n.type === 'accepted'  && `✅ Proposta aceita em "${n.taskTitle}"`}
                          {n.type === 'completed' && `🎉 Task "${n.title}" concluída!`}
                        </div>
                      ))
                  }
                </div>
              )}
            </div>
          )}

          <button onClick={() => setDark(d => !d)} className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-violet-400 transition-colors" aria-label="Tema">
            {dark ? <Sun size={16}/> : <Moon size={16}/>}
          </button>

          {user ? (
            <button onClick={() => { logout(); navigate('/login') }} className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-red-500 transition-colors">
              <LogOut size={16}/><span className="hidden sm:inline">Sair</span>
            </button>
          ) : (
            <Link to="/login" className="btn-primary py-1.5">Entrar</Link>
          )}
        </div>
      </div>
    </header>
  )
}
