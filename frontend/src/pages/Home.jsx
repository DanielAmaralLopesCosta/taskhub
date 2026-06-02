import { useState, useEffect, useCallback } from 'react'
import { Search, SlidersHorizontal } from 'lucide-react'
import api        from '../api/axios'
import TaskCard   from '../components/TaskCard'
import Spinner    from '../components/ui/Spinner'
import { CATEGORIES } from '../utils/helpers'

export default function Home() {
  const [tasks,   setTasks]   = useState([])
  const [loading, setLoading] = useState(true)
  const [q,       setQ]       = useState('')
  const [debouncedQ, setDebouncedQ] = useState('')
  const [cat,     setCat]     = useState('')
  const [page,    setPage]    = useState(1)
  const [pagination, setPagination] = useState({ pages: 1 })

  // Debounce de 400ms para não disparar request a cada tecla
  useEffect(() => {
    const t = setTimeout(() => setDebouncedQ(q), 400)
    return () => clearTimeout(t)
  }, [q])

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await api.get('/tasks', { params: { q: debouncedQ, category: cat, page } })
      setTasks(res.data.tasks)
      setPagination(res.data.pagination)
    } catch {/* silencioso */}
    finally { setLoading(false) }
  }, [debouncedQ, cat, page])

  useEffect(() => { load() }, [load])

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Hero */}
      <div className="text-center mb-10">
        <h1 className="text-4xl font-bold mb-3">
          Encontre a tarefa <span className="text-violet-500">certa</span> para você
        </h1>
        <p className="text-slate-500 dark:text-slate-400 max-w-lg mx-auto">
          Marketplace de micro-tarefas com pagamento seguro, chat em tempo real e sistema de avaliações.
        </p>
      </div>

      {/* Search + filtros */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"/>
          <input className="input pl-9" placeholder="Buscar tarefas..." value={q}
            onChange={e => { setQ(e.target.value); setPage(1) }}/>
        </div>
        <select className="input w-auto" value={cat} onChange={e => { setCat(e.target.value); setPage(1) }}>
          <option value="">Todas as categorias</option>
          {CATEGORIES.map(c => <option key={c.value} value={c.value}>{c.emoji} {c.label}</option>)}
        </select>
      </div>

      {/* Category pills */}
      <div className="flex gap-2 flex-wrap mb-8">
        <button onClick={() => { setCat(''); setPage(1) }}
          className={`badge px-3 py-1 cursor-pointer transition-all ${!cat ? 'bg-violet-500 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-violet-50'}`}>
          ✦ Todas
        </button>
        {CATEGORIES.map(c => (
          <button key={c.value} onClick={() => { setCat(c.value); setPage(1) }}
            className={`badge px-3 py-1 cursor-pointer transition-all ${cat === c.value ? 'text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'}`}
            style={cat === c.value ? { background: c.color } : {}}>
            {c.emoji} {c.label}
          </button>
        ))}
      </div>

      {/* Grid */}
      {loading
        ? <div className="flex justify-center py-20"><Spinner size="lg"/></div>
        : tasks.length === 0
          ? <div className="text-center py-20">
              <p className="text-5xl mb-4">🔍</p>
              <p className="text-slate-500">Nenhuma task encontrada. Tente outros filtros.</p>
            </div>
          : <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {tasks.map(t => <TaskCard key={t._id} task={t}/>)}
            </div>
      }

      {/* Paginação */}
      {pagination.pages > 1 && (
        <div className="flex justify-center gap-2 mt-8">
          {Array.from({ length: pagination.pages }, (_, i) => i + 1).map(p => (
            <button key={p} onClick={() => setPage(p)}
              className={`w-9 h-9 rounded-lg text-sm font-medium transition-colors ${page === p ? 'bg-violet-500 text-white' : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700'}`}>
              {p}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
