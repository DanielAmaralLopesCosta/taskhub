import { createContext, useContext, useState, useEffect } from 'react'
import { getSocket } from '../api/socket'
import { useAuth }   from './AuthContext'

const NotifContext = createContext(null)

export function NotificationProvider({ children }) {
  const { user } = useAuth()
  const [notifications, setNotifications] = useState([])

  useEffect(() => {
    if (!user) return
    const socket = getSocket()
    socket.emit('join_user')

    const addNotif = (type) => (data) => {
      setNotifications(prev => [{ id: Date.now(), type, ...data, read: false }, ...prev].slice(0, 20))
    }

    socket.on('new_proposal',   addNotif('proposal'))
    socket.on('proposal_accepted', addNotif('accepted'))
    socket.on('task_completed', addNotif('completed'))

    return () => {
      socket.off('new_proposal')
      socket.off('proposal_accepted')
      socket.off('task_completed')
    }
  }, [user])

  const markAllRead = () => setNotifications(p => p.map(n => ({ ...n, read: true })))
  const unreadCount = notifications.filter(n => !n.read).length

  return (
    <NotifContext.Provider value={{ notifications, unreadCount, markAllRead }}>
      {children}
    </NotifContext.Provider>
  )
}

export const useNotifications = () => useContext(NotifContext)
