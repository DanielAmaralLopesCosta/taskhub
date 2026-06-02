import { Link } from 'react-router-dom'
import { MapPin, Calendar, Star, Users } from 'lucide-react'
import { getCat, fmtMoney, fmtDate, STATUS_CONFIG } from '../utils/helpers'

export default function TaskCard({ task }) {
  const cat    = getCat(task.category)
  const status = STATUS_CONFIG[task.status]

  return (
    <Link to={`/tasks/${task._id}`}
      className="card block hover:border-violet-300 dark:hover:border-violet-700 hover:shadow-md transition-all group">
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-center gap-2">
          <span className="text-2xl">{cat.emoji}</span>
          <span className="text-xs font-medium px-2 py-0.5 rounded-full" style={{ background: cat.color + '20', color: cat.color }}>
            {cat.label}
          </span>
        </div>
        <span className={`badge ${status.color}`}>{status.label}</span>
      </div>

      <h3 className="font-semibold text-slate-900 dark:text-white group-hover:text-violet-600 dark:group-hover:text-violet-400 transition-colors line-clamp-2 mb-2">
        {task.title}
      </h3>

      <p className="text-sm text-slate-500 dark:text-slate-400 line-clamp-2 mb-4">{task.description}</p>

      <div className="flex items-center justify-between flex-wrap gap-2">
        <span className="text-lg font-bold text-violet-600 dark:text-violet-400">{fmtMoney(task.budget)}</span>
        <div className="flex items-center gap-3 text-xs text-slate-400">
          {task.location && (
            <span className="flex items-center gap-1"><MapPin size={11}/>{task.location}</span>
          )}
          {task.deadline && (
            <span className="flex items-center gap-1"><Calendar size={11}/>{fmtDate(task.deadline)}</span>
          )}
        </div>
      </div>

      {task.poster && (
        <div className="flex items-center gap-2 mt-3 pt-3 border-t border-slate-100 dark:border-slate-800">
          <div className="w-6 h-6 rounded-full bg-violet-100 dark:bg-violet-900 flex items-center justify-center text-xs font-bold text-violet-600">
            {task.poster.name?.[0]?.toUpperCase()}
          </div>
          <span className="text-xs text-slate-500 flex-1 truncate">{task.poster.name}</span>
          <div className="flex items-center gap-2 flex-shrink-0">
            {task.poster.rating > 0 && (
              <span className="flex items-center gap-0.5 text-xs text-amber-500">
                <Star size={10} fill="currentColor"/>{task.poster.rating.toFixed(1)}
              </span>
            )}
            <span className="flex items-center gap-1 text-xs text-slate-400">
              <span className={`w-1.5 h-1.5 rounded-full ${task.poster.isOnline ? 'bg-green-500' : 'bg-slate-300'}`}/>
              {task.poster.isOnline ? 'online' : 'offline'}
            </span>
          </div>
        </div>
      )}
    </Link>
  )
}
