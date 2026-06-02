import { useState, useEffect, useRef } from 'react'
import { Send } from 'lucide-react'
import { getSocket }  from '../api/socket'
import { useAuth }    from '../context/AuthContext'
import { fmtTime }    from '../utils/helpers'
import api            from '../api/axios'
import Spinner        from './ui/Spinner'

export default function Chat({ taskId }) {
  const { user }      = useAuth()
  const [msgs, setMsgs] = useState([])
  const [text, setText] = useState('')
  const [loading, setLoading] = useState(true)
  const bottomRef = useRef(null)

  // Carrega histórico
  useEffect(() => {
    api.get(`/chat/task/${taskId}`)
      .then(res => setMsgs(res.data.messages))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [taskId])

  // Socket: entra na sala e escuta novas mensagens
  useEffect(() => {
    const socket = getSocket()
    socket.emit('join_task', taskId)
    socket.on('new_message', (msg) => setMsgs(prev => [...prev, msg]))
    return () => socket.off('new_message')
  }, [taskId])

  // Auto-scroll
  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [msgs])

  const send = () => {
    if (!text.trim()) return
    getSocket().emit('send_message', { taskId, content: text.trim() })
    setText('')
  }

  if (loading) return <div className="flex justify-center py-8"><Spinner/></div>

  return (
    <div className="flex flex-col h-96">
      <div className="flex-1 overflow-y-auto space-y-3 p-1 pr-2">
        {msgs.length === 0
          ? <p className="text-center text-sm text-slate-400 py-8">Nenhuma mensagem ainda. Diga olá!</p>
          : msgs.map(m => {
              const mine = m.sender._id === user?._id || m.sender === user?._id
              return (
                <div key={m._id} className={`flex gap-2 ${mine ? 'flex-row-reverse' : ''}`}>
                  <div className="w-7 h-7 rounded-full bg-violet-100 dark:bg-violet-900 flex items-center justify-center text-xs font-bold text-violet-600 shrink-0">
                    {m.sender.name?.[0]?.toUpperCase() ?? '?'}
                  </div>
                  <div className={`max-w-[75%] ${mine ? 'items-end' : 'items-start'} flex flex-col`}>
                    <div className={`px-3 py-2 rounded-2xl text-sm ${
                      mine
                        ? 'bg-violet-500 text-white rounded-tr-sm'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-tl-sm'
                    }`}>
                      {m.content}
                    </div>
                    <span className="text-[10px] text-slate-400 mt-0.5 px-1">{fmtTime(m.createdAt)}</span>
                  </div>
                </div>
              )
            })
        }
        <div ref={bottomRef}/>
      </div>

      <div className="flex gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
        <input
          className="input flex-1 py-2"
          value={text}
          onChange={e => setText(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && !e.shiftKey && send()}
          placeholder="Digite uma mensagem..."
          maxLength={1000}
        />
        <button onClick={send} disabled={!text.trim()} className="btn-primary px-3 disabled:opacity-40">
          <Send size={16}/>
        </button>
      </div>
    </div>
  )
}
