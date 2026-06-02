import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Briefcase } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export default function Login() {
  const { login }   = useAuth()
  const navigate    = useNavigate()
  const [form, setForm]     = useState({ email: '', password: '' })
  const [error, setError]   = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault(); setError(''); setLoading(true)
    try { await login(form.email, form.password); navigate('/') }
    catch (err) { setError(err.response?.data?.error || 'Credenciais inválidas.') }
    finally { setLoading(false) }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 px-4">
      <div className="w-full max-w-sm">
        <div className="flex flex-col items-center mb-8">
          <Briefcase size={32} className="text-violet-500 mb-2"/>
          <span className="text-2xl font-bold">Task<span className="text-violet-500">Hub</span></span>
          <p className="text-slate-500 text-sm mt-1">Entre na sua conta</p>
        </div>
        <div className="card shadow-sm">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">E-mail</label>
              <input className="input" type="email" autoFocus value={form.email}
                onChange={e => setForm(f => ({ ...f, email: e.target.value }))} placeholder="seu@email.com" required/>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Senha</label>
              <input className="input" type="password" value={form.password}
                onChange={e => setForm(f => ({ ...f, password: e.target.value }))} placeholder="••••••" required/>
            </div>
            {error && <p className="text-sm text-red-500 bg-red-50 dark:bg-red-950/50 px-3 py-2 rounded-lg">{error}</p>}
            <button type="submit" disabled={loading} className="btn-primary w-full py-2.5">
              {loading ? 'Entrando...' : 'Entrar'}
            </button>
          </form>
          <p className="text-center text-sm text-slate-500 mt-4">
            Não tem conta? <Link to="/register" className="text-violet-500 font-medium">Criar conta</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
