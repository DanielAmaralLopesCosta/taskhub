import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Link } from 'react-router-dom'
import { MapPin, Calendar, Star, MessageSquare, Send, CheckCircle, Trash2 } from 'lucide-react'
import api       from '../api/axios'
import { useAuth }  from '../context/AuthContext'
import { getCat, fmtMoney, fmtDate, STATUS_CONFIG, timeAgo } from '../utils/helpers'
import Chat     from '../components/Chat'
import Modal    from '../components/ui/Modal'
import Spinner  from '../components/ui/Spinner'
import Toast    from '../components/ui/Toast'

export default function TaskDetail() {
  const { id }        = useParams()
  const { user }      = useAuth()
  const navigate      = useNavigate()
  const [task,      setTask]      = useState(null)
  const [proposals, setProposals] = useState([])
  const [loading,   setLoading]   = useState(true)
  const [showChat,  setShowChat]  = useState(false)
  const [propModal, setPropModal] = useState(false)
  const [propForm,  setPropForm]  = useState({ message: '', price: '' })
  const [toast,     setToast]     = useState(null)
  const [submitting, setSubmitting] = useState(false)

  const isPoster   = user?._id === task?.poster?._id
  const isAcceptor = user?._id === task?.acceptor?._id
  const canChat    = (isPoster || isAcceptor) && task?.status === 'in_progress'
  const canPropose = user && !isPoster && task?.status === 'open'

  useEffect(() => {
    api.get(`/tasks/${id}`)
      .then(res => setTask(res.data.task))
      .catch(() => navigate('/'))
      .finally(() => setLoading(false))
  }, [id, navigate])

  useEffect(() => {
    if (isPoster && task) {
      api.get(`/proposals/task/${id}`).then(res => setProposals(res.data.proposals)).catch(() => {})
    }
  }, [id, isPoster, task])

  const submitProposal = async () => {
    if (!propForm.message.trim() || !propForm.price) return
    setSubmitting(true)
    try {
      await api.post(`/proposals/task/${id}`, { message: propForm.message, price: Number(propForm.price) })
      setToast({ msg: 'Proposta enviada!', type: 'success' })
      setPropModal(false)
    } catch (e) {
      setToast({ msg: e.response?.data?.error || 'Erro ao enviar proposta.', type: 'error' })
    } finally { setSubmitting(false) }
  }

  const acceptProposal = async (propId) => {
    try {
      await api.patch(`/proposals/${propId}/accept`)
      setToast({ msg: 'Proposta aceita! Task em andamento.', type: 'success' })
      const res = await api.get(`/tasks/${id}`)
      setTask(res.data.task)
    } catch (e) {
      setToast({ msg: e.response?.data?.error || 'Erro.', type: 'error' })
    }
  }

  const completeTask = async () => {
    try {
      await api.patch(`/tasks/${id}/complete`)
      setToast({ msg: 'Task marcada como concluída!', type: 'success' })
      const res = await api.get(`/tasks/${id}`)
      setTask(res.data.task)
    } catch (e) {
      setToast({ msg: e.response?.data?.error || 'Erro.', type: 'error' })
    }
  }

  if (loading) return <div className="flex justify-center py-20"><Spinner size="lg"/></div>
  if (!task) return null

  const cat    = getCat(task.category)
  const status = STATUS_CONFIG[task.status]

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Coluna principal */}
        <div className="lg:col-span-2 space-y-5">
          <div className="card">
            <div className="flex items-start justify-between gap-3 mb-4">
              <div className="flex items-center gap-2">
                <span className="text-3xl">{cat.emoji}</span>
                <span className="text-sm font-medium px-2 py-0.5 rounded-full" style={{ background: cat.color+'20', color: cat.color }}>
                  {cat.label}
                </span>
              </div>
              <span className={`badge ${status.color}`}>{status.label}</span>
            </div>

            <h1 className="text-2xl font-bold mb-3">{task.title}</h1>
            <p className="text-slate-600 dark:text-slate-400 leading-relaxed mb-4">{task.description}</p>

            <div className="flex flex-wrap gap-4 text-sm text-slate-500">
              {task.location && <span className="flex items-center gap-1"><MapPin size={14}/>{task.location}</span>}
              {task.deadline && <span className="flex items-center gap-1"><Calendar size={14}/>Até {fmtDate(task.deadline)}</span>}
              <span className="text-xs">Publicada {timeAgo(task.createdAt)}</span>
            </div>

            {task.tags?.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-4">
                {task.tags.map(t => <span key={t} className="text-xs px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600">{t}</span>)}
              </div>
            )}
          </div>

          {/* Propostas (só para o poster) */}
          {isPoster && proposals.length > 0 && (
            <div className="card">
              <h2 className="font-semibold mb-4">Propostas ({proposals.length})</h2>
              <div className="space-y-4">
                {proposals.map(p => (
                  <div key={p._id} className="flex items-start gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-800">
                    <div className="w-9 h-9 rounded-full bg-violet-100 dark:bg-violet-900 flex items-center justify-center font-bold text-violet-600 shrink-0">
                      {p.applicant.name?.[0]?.toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="font-medium text-sm">{p.applicant.name}</span>
                        <span className="font-bold text-violet-600">{fmtMoney(p.price)}</span>
                      </div>
                      {p.applicant.rating > 0 && (
                        <span className="flex items-center gap-0.5 text-xs text-amber-500 mb-1">
                          <Star size={10} fill="currentColor"/>{p.applicant.rating.toFixed(1)} · {p.applicant.reviewCount} avaliações
                        </span>
                      )}
                      <p className="text-sm text-slate-600 dark:text-slate-400">{p.message}</p>
                      {task.status === 'open' && p.status === 'pending' && (
                        <button onClick={() => acceptProposal(p._id)} className="btn-primary mt-2 py-1 text-xs flex items-center gap-1">
                          <CheckCircle size={13}/> Aceitar proposta
                        </button>
                      )}
                      {p.status === 'accepted' && <span className="text-xs text-green-500 font-medium mt-1 block">✓ Aceita</span>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Chat */}
          {canChat && (
            <div className="card">
              <h2 className="font-semibold mb-4 flex items-center gap-2">
                <MessageSquare size={18} className="text-violet-500"/> Chat
              </h2>
              <Chat taskId={id}/>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          <div className="card">
            <p className="text-3xl font-bold text-violet-600 dark:text-violet-400 mb-1">{fmtMoney(task.budget)}</p>
            <p className="text-xs text-slate-500 mb-4">Orçamento estimado</p>

            {canPropose && (
              <button onClick={() => setPropModal(true)} className="btn-primary w-full mb-2">
                Enviar proposta
              </button>
            )}
            {isPoster && task.status === 'in_progress' && (
              <button onClick={completeTask} className="w-full py-2 bg-green-500 hover:bg-green-600 text-white font-semibold rounded-lg text-sm transition-colors">
                Marcar como concluída
              </button>
            )}
            {!user && (
              <p className="text-xs text-center text-slate-400">
                <Link to="/login" className="text-violet-500 font-medium">Faça login</Link> para enviar proposta
              </p>
            )}
          </div>

          {/* Poster info */}
          <div className="card">
            <h3 className="font-semibold text-sm mb-3">Publicado por</h3>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-violet-100 dark:bg-violet-900 flex items-center justify-center font-bold text-violet-600">
                {task.poster?.name?.[0]?.toUpperCase()}
              </div>
              <div>
                <p className="font-medium text-sm">{task.poster?.name}</p>
                {task.poster?.rating > 0 && (
                  <span className="flex items-center gap-0.5 text-xs text-amber-500">
                    <Star size={10} fill="currentColor"/>{task.poster.rating.toFixed(1)} · {task.poster.reviewCount} avaliações
                  </span>
                )}
                <span className={`flex items-center gap-1 text-xs ${task.poster?.isOnline ? 'text-green-500' : 'text-slate-400'}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${task.poster?.isOnline ? 'bg-green-500' : 'bg-slate-300'}`}/>
                  {task.poster?.isOnline ? 'Online agora' : 'Offline'}
                </span>
              </div>
            </div>
            {task.poster?.bio && <p className="text-xs text-slate-500 mt-3">{task.poster.bio}</p>}
          </div>
        </div>
      </div>

      {/* Modal proposta */}
      {propModal && (
        <Modal title="Enviar proposta" onClose={() => setPropModal(false)}>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Seu preço (R$)</label>
              <input className="input" type="number" min="1" step="0.01"
                value={propForm.price} onChange={e => setPropForm(f => ({ ...f, price: e.target.value }))}
                placeholder="Quanto você cobra?" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Mensagem</label>
              <textarea className="input resize-none" rows={4} maxLength={500}
                value={propForm.message} onChange={e => setPropForm(f => ({ ...f, message: e.target.value }))}
                placeholder="Apresente-se e explique por que você é a melhor escolha..." />
            </div>
            <div className="flex gap-3">
              <button onClick={submitProposal} disabled={submitting} className="btn-primary flex-1">
                {submitting ? 'Enviando...' : 'Enviar proposta'}
              </button>
              <button onClick={() => setPropModal(false)} className="btn-outline">Cancelar</button>
            </div>
          </div>
        </Modal>
      )}

      {toast && <Toast message={toast.msg} type={toast.type} onDismiss={() => setToast(null)}/>}
    </div>
  )
}
