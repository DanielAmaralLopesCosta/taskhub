import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Briefcase } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export default function Register() {
  const { register } = useAuth()
  const navigate     = useNavigate()
  const [form, setForm]     = useState({ name:'', email:'', password:'', role:'user' })
  const [error, setError]   = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault(); setError(''); setLoading(true)
    try { await register(form); navigate('/') }
    catch (err) { setError(err.response?.data?.error || 'Erro ao criar conta.') }
    finally { setLoading(false) }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 px-4">
      <div className="w-full max-w-sm">
        <div className="flex flex-col items-center mb-8">
          <Briefcase size={32} className="text-violet-500 mb-2"/>
          <span className="text-2xl font-bold">Task<span className="text-violet-500">Hub</span></span>
          <p className="text-slate-500 text-sm mt-1">Crie sua conta gratuita</p>
        </div>
        <div className="card shadow-sm">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Nome completo</label>
              <input className="input" autoFocus value={form.name}
                onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="Seu nome" required/>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">E-mail</label>
              <input className="input" type="email" value={form.email}
                onChange={e => setForm(f => ({ ...f, email: e.target.value }))} placeholder="seu@email.com" required/>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Senha</label>
              <input className="input" type="password" value={form.password}
                onChange={e => setForm(f => ({ ...f, password: e.target.value }))} placeholder="Mínimo 6 caracteres" required/>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Tipo de conta</label>
              <div className="grid grid-cols-2 gap-2">
                {[{ v:'user', label:'👷 Executar tasks' }, { v:'poster', label:'📋 Publicar tasks' }].map(opt => (
                  <button key={opt.v} type="button" onClick={() => setForm(f => ({ ...f, role: opt.v }))}
                    className={`py-2 text-sm rounded-lg border transition-all ${form.role === opt.v ? 'border-violet-500 bg-violet-50 dark:bg-violet-950/50 text-violet-600 font-semibold' : 'border-slate-200 dark:border-slate-700 text-slate-500'}`}>
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
            {error && <p className="text-sm text-red-500 bg-red-50 dark:bg-red-950/50 px-3 py-2 rounded-lg">{error}</p>}
            <button type="submit" disabled={loading} className="btn-primary w-full py-2.5">
              {loading ? 'Criando conta...' : 'Criar conta'}
            </button>
          </form>
          <p className="text-center text-sm text-slate-500 mt-4">
            Já tem conta? <Link to="/login" className="text-violet-500 font-medium">Entrar</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
