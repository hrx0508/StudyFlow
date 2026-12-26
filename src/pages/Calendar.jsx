import { useState } from 'react'
import { format, addMonths, startOfMonth, startOfWeek, addDays } from 'date-fns'
import { ChevronLeft, ChevronRight, Trash2 } from 'lucide-react'
import { useStore } from '../context/Store'
import { day } from '../services/storageService'
import { Head, Bar_ } from '../components/ui'

export default function Calendar() {
  const { data, save, remove } = useStore()
  const [month, setMonth] = useState(startOfMonth(new Date())), [sel, setSel] = useState(day()), [title, setTitle] = useState(''), [kind, setKind] = useState('tasks')
  const first = startOfWeek(month, { weekStartsOn: 1 }), key = format(month, 'yyyy-MM')
  const inMonth = data.tasks.filter(t => t.date.startsWith(key)), done = inMonth.filter(t => t.status === 'Completed').length
  const p = inMonth.length ? Math.round(done * 100 / inMonth.length) : 0
  const on = k => [...data.tasks.filter(t => t.date === k), ...data.events.filter(e => e.date === k).map(e => ({ ...e, exam: true }))]
  const add = e => { e.preventDefault(); if (!title.trim()) return; save(kind, { title: title.trim(), date: sel, subjectId: '', ...(kind === 'tasks' ? { status: 'Pending', priority: 'Medium' } : { type: 'Exam' }) }); setTitle('') }
  return <div className="space-y-4">
    <Head title="Calendar" sub="Add tasks to a date, tick them off and track your month"><button className="ghost" aria-label="Previous month" onClick={() => setMonth(addMonths(month, -1))}><ChevronLeft size={16} /></button><b className="w-32 self-center text-center">{format(month, 'MMMM yyyy')}</b><button className="ghost" aria-label="Next month" onClick={() => setMonth(addMonths(month, 1))}><ChevronRight size={16} /></button></Head>
    <div className="card flex items-center gap-4 text-sm"><b>Month progress</b><Bar_ v={p} c="#16A36A" /><span>{done} of {inMonth.length} tasks done ({p}%)</span></div>
    <div className="grid items-start gap-4 xl:grid-cols-[1fr_300px]">
      <div className="card grid grid-cols-7 gap-1 !p-2">{['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(d => <div key={d} className="text-center text-xs font-semibold text-muted">{d}</div>)}
        {Array.from({ length: 42 }, (_, i) => { const d = addDays(first, i), k = format(d, 'yyyy-MM-dd'), list = on(k); return <button key={k} onClick={() => setSel(k)} aria-pressed={k === sel} aria-label={`${format(d, 'd MMMM')}, ${list.length} items`} className={`flex h-24 min-w-0 flex-col items-stretch gap-1 overflow-hidden rounded-lg border p-1 text-left text-xs ${k === sel ? 'border-primary bg-primary/10' : 'border-line'} ${k.startsWith(key) ? '' : 'opacity-40'}`}>
          <span className={`w-6 rounded-full text-center leading-6 ${k === day() ? 'on font-bold' : ''}`}>{format(d, 'd')}</span>
          {list.slice(0, 2).map(t => <span key={t.id} className={`truncate rounded px-1 ${t.exam ? 'bg-amber-500/20' : t.status === 'Completed' ? 'bg-green-500/20 line-through' : 'bg-primary/15'}`}>{t.title}</span>)}{list.length > 2 && <span>+{list.length - 2}</span>}</button> })}</div>
      <section className="card space-y-3 text-sm"><h2 className="font-semibold">{format(new Date(sel + 'T00:00'), 'EEEE, d MMMM')}</h2>
        {!on(sel).length && <p className="text-muted">Nothing on this day yet.</p>}
        {on(sel).map(t => <div key={t.id} className="flex items-center gap-2">{t.exam ? <span>🎓</span> : <input type="checkbox" aria-label={`Done: ${t.title}`} checked={t.status === 'Completed'} onChange={() => save('tasks', { ...t, status: t.status === 'Completed' ? 'Pending' : 'Completed' })} />}<span className="min-w-0 flex-1 break-words">{t.title}</span><button aria-label={`Delete ${t.title}`} onClick={() => remove(t.exam ? 'events' : 'tasks', t.id)}><Trash2 size={15} /></button></div>)}
        <form onSubmit={add} className="space-y-2"><input aria-label="Title" placeholder="Add to this day" className="field" value={title} onChange={e => setTitle(e.target.value)} /><select aria-label="Kind" className="field" value={kind} onChange={e => setKind(e.target.value)}><option value="tasks">Task</option><option value="events">Exam</option></select><button className="btn w-full">Add</button></form>
      </section></div></div>
}
