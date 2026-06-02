import { Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth }         from './context/AuthContext'
import { NotificationProvider }          from './context/NotificationContext'
import Navbar     from './components/Navbar'
import Home       from './pages/Home'
import Login      from './pages/Login'
import Register   from './pages/Register'
import TaskDetail from './pages/TaskDetail'
import NewTask    from './pages/NewTask'
import Spinner    from './components/ui/Spinner'

function Guard({ children, requireAuth = true, requireRole }) {
  const { user, loading } = useAuth()
  if (loading) return <div className="flex items-center justify-center min-h-screen"><Spinner size="lg"/></div>
  if (requireAuth && !user) return <Navigate to="/login" replace/>
  if (!requireAuth && user)  return <Navigate to="/" replace/>
  if (requireRole && user?.role !== requireRole) return <Navigate to="/" replace/>
  return children
}

function Layout() {
  return (
    <>
      <Navbar/>
      <Routes>
        <Route path="/"            element={<Home/>}/>
        <Route path="/tasks/:id"   element={<TaskDetail/>}/>
        <Route path="/tasks/new"   element={<Guard requireRole="poster"><NewTask/></Guard>}/>
        <Route path="/login"       element={<Guard requireAuth={false}><Login/></Guard>}/>
        <Route path="/register"    element={<Guard requireAuth={false}><Register/></Guard>}/>
        <Route path="*"            element={<Navigate to="/" replace/>}/>
      </Routes>
    </>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <NotificationProvider>
        <Layout/>
      </NotificationProvider>
    </AuthProvider>
  )
}
