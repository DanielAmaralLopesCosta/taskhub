import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import api from '../api/axios'
import { CATEGORIES } from '../utils/helpers'
import Toast from '../components/ui/Toast'

const EMPTY = { title:'', description:'', category:'tecnologia', budget:'', location:'Remoto', deadline:'', tags:'' }

export default function NewTask() {
  const navigate = useNavigate()
  const [form, setForm] = useState(EMPTY)
  const [toast, setToast] = useState(null)
  const [loading, setLoading] = useState(false)
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.title || !form.description || !form.budget) return
    setLoading(true)
    try {
      const res = await api.post('/tasks', {
        ...form,
        budget: Number(form.budget),
        tags: form.tags.split(',').map(t => t.trim()).filter(Boolean),
        deadline: form.deadline || undefined,
      })
      navigate(`/tasks/${res.data.task._id}`)
    } catch (err) {
      setToast({ msg: err.response?.data?.error || 'Erro ao criar task.', type: 'error' })
    } finally { setLoading(false) }
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <div className="flex items-center gap-3 mb-6">
        <Link to="/" className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors text-sm">
          ← Voltar
        </Link>
        <h1 className="text-2xl font-bold">Publicar nova task</h1>
      </div>
      <div className="card">
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium mb-1">Título *</label>
            <input className="input" value={form.title} onChange={e => set('title', e.target.value)}
              placeholder="Ex: Criar logo para startup de tecnologia" maxLength={100} required/>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Descrição *</label>
            <textarea className="input resize-none" rows={5} value={form.description}
              onChange={e => set('description', e.target.value)}
              placeholder="Descreva detalhadamente o que precisa ser feito, requisitos, entregáveis..." maxLength={1000} required/>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Categoria *</label>
              <select className="input" value={form.category} onChange={e => set('category', e.target.value)}>
                {CATEGORIES.map(c => <option key={c.value} value={c.value}>{c.emoji} {c.label}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Orçamento (R$) *</label>
              <input className="input" type="number" min="5" step="0.01" value={form.budget}
                onChange={e => set('budget', e.target.value)} placeholder="150,00" required/>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Local</label>
              <input className="input" value={form.location} onChange={e => set('location', e.target.value)} placeholder="Remoto / São Paulo..."/>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Prazo</label>
              <input className="input" type="date" value={form.deadline} onChange={e => set('deadline', e.target.value)}/>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Tags <span className="text-slate-400">(separadas por vírgula)</span></label>
            <input className="input" value={form.tags} onChange={e => set('tags', e.target.value)} placeholder="react, figma, urgente"/>
          </div>
          <button type="submit" disabled={loading} className="btn-primary w-full py-2.5">
            {loading ? 'Publicando...' : '🚀 Publicar task'}
          </button>
        </form>
      </div>
      {toast && <Toast message={toast.msg} type={toast.type} onDismiss={() => setToast(null)}/>}
    </div>
  )
}
