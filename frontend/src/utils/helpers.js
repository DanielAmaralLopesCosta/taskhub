export const CATEGORIES = [
  { value: 'tecnologia', label: 'Tecnologia', emoji: '💻', color: '#6366f1' },
  { value: 'design',     label: 'Design',     emoji: '🎨', color: '#ec4899' },
  { value: 'redação',    label: 'Redação',    emoji: '✍️', color: '#f59e0b' },
  { value: 'marketing',  label: 'Marketing',  emoji: '📣', color: '#3b82f6' },
  { value: 'entrega',    label: 'Entrega',    emoji: '📦', color: '#10b981' },
  { value: 'limpeza',    label: 'Limpeza',    emoji: '🧹', color: '#06b6d4' },
  { value: 'montagem',   label: 'Montagem',   emoji: '🔧', color: '#f97316' },
  { value: 'aulas',      label: 'Aulas',      emoji: '📚', color: '#8b5cf6' },
  { value: 'outro',      label: 'Outro',      emoji: '📌', color: '#94a3b8' },
]

export const STATUS_CONFIG = {
  open:        { label: 'Aberta',       color: 'bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-400' },
  in_progress: { label: 'Em andamento', color: 'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-400' },
  completed:   { label: 'Concluída',    color: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400' },
  cancelled:   { label: 'Cancelada',    color: 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-400' },
}

export const getCat    = (v) => CATEGORIES.find(c => c.value === v) ?? CATEGORIES.at(-1)
export const fmtMoney  = (v) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(v)
export const fmtDate   = (d) => new Date(d).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' })
export const fmtTime   = (d) => new Date(d).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
export const timeAgo   = (d) => {
  const s = Math.floor((Date.now() - new Date(d)) / 1000)
  if (s < 60) return 'agora'
  if (s < 3600) return `${Math.floor(s/60)}min atrás`
  if (s < 86400) return `${Math.floor(s/3600)}h atrás`
  return fmtDate(d)
}
