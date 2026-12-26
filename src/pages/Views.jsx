import { useState } from 'react'
import { addDays, format } from 'date-fns'
import { BarChart, Bar, AreaChart, Area, CartesianGrid, Legend, PieChart, Pie, Cell, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'
import { Code2, Calculator, Atom, Monitor, Database, Cpu, Clock, CalendarDays, CheckCircle2, GraduationCap } from 'lucide-react'
import { useStore } from '../context/Store'
import { day } from '../services/storageService'
import { Bar_, Head, Stat, pct, hrs, lastDays } from '../components/ui'

const icons = [Code2, Calculator, Atom, Monitor, Database, Cpu]
export function Subjects({ items, edit }) {
  const { data } = useStore(), [id, setId] = useState(null)
  const sel = items.find(s => s.id === id) ?? items[0]
  return <div className="space-y-4"><Head title="My Subjects" sub="Manage your subjects and track your progress"><button className="btn" onClick={() => edit({})}>+ Add Subject</button></Head>
    {!items.length && <p className="card text-muted">No subjects yet. Add your first one.</p>}<div className="grid gap-4 xl:grid-cols-[1fr_260px]"><div className="grid content-start gap-3 sm:grid-cols-2 lg:grid-cols-3">{items.map((s, i) => { const I = icons[i % 6]; return <button key={s.id} onClick={() => setId(s.id)} aria-pressed={sel?.id === s.id} className="card space-y-3 text-left aria-pressed:border-primary" style={{ background: `color-mix(in srgb, ${s.color || '#635BDB'} 7%, var(--surface))` }}>
      <I color={s.color || '#635BDB'} size={30} /><h2 className="min-h-12 font-semibold">{s.title}</h2><div className="text-xs">{pct(data, s.id)}%</div><div className="flex"><Bar_ v={pct(data, s.id)} c={s.color} /></div><p className="flex gap-1 text-xs"><Clock size={14} />{hrs(data.sessions.filter(x => x.subjectId === s.id))}h</p></button> })}</div>
      {sel && <aside className="card space-y-3 text-sm"><h2 className="font-semibold">Subject details</h2><div className="grid h-24 place-items-center rounded-lg bg-primary/15 text-primary"><GraduationCap size={48} /></div><div><b>{sel.title}</b><p className="text-muted">{sel.instructor}</p></div><div className="flex"><Bar_ v={pct(data, sel.id)} /></div>
        <p>Topics completed: {data.topics.filter(t => t.subjectId === sel.id && t.completed).length} / {data.topics.filter(t => t.subjectId === sel.id).length}</p><p>Next topic: {data.topics.find(t => t.subjectId === sel.id && !t.completed)?.title ?? 'All done'}</p><button className="btn w-full" onClick={() => edit(sel)}>View topics</button></aside>}</div></div>
}
export function Planner({ items, edit }) {
  const { data } = useStore(), [mode, setMode] = useState('Weekly'), [off, setOff] = useState(0)
  const start = addDays(new Date(), mode === 'Daily' ? off : off * 7 - (new Date().getDay() + 6) % 7)
  const days = Array.from({ length: mode === 'Daily' ? 1 : 7 }, (_, i) => addDays(start, i))
  const at = t => +t.slice(0, 2) * 60 + +t.slice(3)
  const first = Math.min(8, ...items.filter(s => days.some(d => format(d, 'yyyy-MM-dd') === s.date)).map(s => Math.floor(at(s.startTime) / 60)))
  const top = t => (at(t) / 60 - first) * 28
  const lanes = list => {
    const out = []; let group = [], ends = [], limit = 0
    const flush = () => { group.forEach(g => { g.cols = ends.length }); group = []; ends = [] }
    for (const s of [...list].sort((a, b) => at(a.startTime) - at(b.startTime))) {
      const start = at(s.startTime), end = start + Math.max(+s.duration, 80)
      if (start >= limit) flush()
      let col = ends.findIndex(e => e <= start); if (col < 0) col = ends.length
      ends[col] = end; limit = Math.max(limit, end)
      const item = { s, col }; group.push(item); out.push(item)
    }
    flush(); return out
  }
  return <div className="space-y-4"><Head title="Study Planner" sub="Plan your study schedule efficiently">{['Daily', 'Weekly'].map(m => <button key={m} className={`ghost ${m === mode ? 'on' : ''}`} onClick={() => { setMode(m); setOff(0) }}>{m}</button>)}<button className="ghost" aria-label="Previous" onClick={() => setOff(off - 1)}>‹</button><button className="ghost" aria-label="Next" onClick={() => setOff(off + 1)}>›</button><button className="btn" onClick={() => edit({})}>+ Add</button></Head>
    <div className="card overflow-x-auto"><div className="flex" style={{ minWidth: days.length * 95 }}>
      <div className="w-12 pt-12 text-xs text-muted">{Array.from({ length: Math.ceil((24 - first) / 2) }, (_, i) => first + i * 2).map(h => <div key={h} className="h-14">{h}:00</div>)}</div>
      {days.map(d => { const k = format(d, 'yyyy-MM-dd'); return <div key={k} className="flex-1 border-l border-line"><div className={`h-12 text-center text-xs ${k === day() ? 'bg-primary/15 font-bold' : ''}`}>{format(d, 'EEE')}<br />{format(d, 'MMM d')}</div>
        <div className="relative" style={{ height: (24 - first) * 28 + 36 }}>{lanes(items.filter(s => s.date === k)).map(({ s, col, cols }) => { const c = data.subjects.find(x => x.id === s.subjectId)?.color || '#635BDB'; return <button key={s.id} onClick={() => edit(s)} title={`${s.title}, ${s.startTime}, ${s.duration} min`} className="absolute overflow-hidden rounded-md border-l-2 p-1 text-left text-xs" style={{ left: `${col * 100 / cols}%`, width: `calc(${100 / cols}% - 3px)`, top: top(s.startTime), height: Math.max(36, s.duration * 28 / 60), background: c + '26', borderColor: c }}><b>{s.title}</b><br />{s.startTime}, {s.duration}m</button> })}</div></div> })}
    </div></div></div>
}
export function Tasks({ items, edit }) {
  const { save } = useStore()
  const [tab, setTab] = useState('Both')
  const list = [...items].sort((a, b) => a.date.localeCompare(b.date))
  return <div className="space-y-4"><Head title="Tasks & Assignments" sub="Stay on top of your tasks and deadlines">{['Both', 'List', 'Kanban'].map(m => <button key={m} className={`ghost ${m === tab ? 'on' : ''}`} onClick={() => setTab(m)}>{m}</button>)}<button className="btn" onClick={() => edit({})}>+ Add Task</button></Head>
    <div className={`grid gap-4 ${tab === 'Both' ? 'xl:grid-cols-[1fr_1.8fr]' : ''}`}>
      {tab !== 'Kanban' && <ul className="card divide-y divide-line">{list.filter(t => t.status !== 'Completed').map(t => <li key={t.id} className="flex items-center gap-3 py-3 text-sm"><input type="checkbox" aria-label={`Complete ${t.title}`} checked={false} onChange={() => save('tasks', { ...t, status: 'Completed' })} /><div className="flex-1"><b className="font-medium">{t.title}</b><br /><small className={t.date < day() ? 'text-red-600' : 'text-muted'}>{t.date}, {t.priority}{t.date < day() && ', overdue'}</small></div><button aria-label={`Edit ${t.title}`} onClick={() => edit(t)}>⋮</button></li>)}</ul>}
      {tab !== 'List' && <div className="grid gap-3 sm:grid-cols-3">{[['Pending', '#E8893B'], ['In Progress', '#4F7BE8'], ['Completed', '#16A36A']].map(([st, c]) => <section key={st} className="space-y-2 rounded-xl p-3" style={{ background: c + '14' }}><h2 className="text-sm font-semibold" style={{ color: c }}>{st} ({list.filter(t => t.status === st).length})</h2>{list.filter(t => t.status === st).map(t => <button key={t.id} className="card block w-full text-left text-sm" onClick={() => edit(t)}>{t.title}</button>)}<button className="ghost w-full" onClick={() => edit({ status: st })}>+ Add Task</button></section>)}</div>}
    </div></div>
}
export function Analytics() {
  const { data } = useStore(), [n, setN] = useState(28)
  const all = lastDays(data, n * 2), days = all.slice(n)
  const sum = l => l.reduce((a, d) => a + d.hours, 0), total = sum(days), before = sum(all.slice(0, n))
  const change = before ? Math.round((total - before) * 100 / before) : null
  const weeks = Array.from({ length: Math.ceil(n / 7) }, (_, i) => { const end = n - (Math.ceil(n / 7) - 1 - i) * 7; return { label: `W${i + 1}`, hours: +sum(days.slice(Math.max(0, end - 7), end)).toFixed(1) } })
  const ranked = data.subjects.map(s => ({ name: s.title, value: hrs(data.sessions.filter(x => x.subjectId === s.id && x.date >= days[0].key && x.date <= day())) })).sort((a, b) => b.value - a.value)
  const dist = [...ranked.slice(0, 3), { name: 'Others', value: +ranked.slice(3).reduce((a, s) => a + s.value, 0).toFixed(1) }]
  const colors = ['#7A66F0', '#73AFC0', '#F5A64C', '#C5C6D0'], whole = dist.reduce((a, d) => a + d.value, 0) || 1
  const stat = (I, label, value, c, delta) => <div className="card flex items-center gap-4"><span className="rounded-full p-3" style={{ background: c + '1c', color: c }}><I /></span><div className="flex-1"><p className="text-sm">{label}</p><b className="text-2xl">{value}</b></div>{delta != null && <span className={`self-end text-xs ${delta < 0 ? 'text-red-600' : 'text-green-600'}`}>{delta < 0 ? '↓' : '↑'} {Math.abs(delta)}%</span>}</div>
  const box = (title, el) => <section className="card min-w-0"><h2 className="mb-3 font-semibold">{title}</h2><ResponsiveContainer width="100%" height={200}>{el}</ResponsiveContainer></section>
  return <div className="space-y-4"><Head title="Analytics" sub="Track your progress and productivity"><select aria-label="Date range" className="field" value={n} onChange={e => setN(+e.target.value)}><option value="7">Last 7 days</option><option value="28">Last 4 Weeks</option><option value="90">Last 90 days</option></select></Head>
    <div className="grid gap-4 lg:grid-cols-3">{stat(Clock, 'Total Study Hours', `${total.toFixed(1)}h`, '#635BDB', change)}{stat(CalendarDays, 'Avg Daily Study', `${(total / n).toFixed(1)}h`, '#635BDB', change)}{stat(CheckCircle2, 'Task Completion', `${Math.round(data.tasks.filter(t => t.status === 'Completed').length * 100 / (data.tasks.length || 1))}%`, '#16A36A')}</div>
    <div className="grid gap-4 xl:grid-cols-[1.35fr_1fr_1fr]">
      {box('Weekly Study Activity', <BarChart data={weeks}><CartesianGrid vertical={false} stroke="var(--line)" /><XAxis dataKey="label" axisLine={false} tickLine={false} /><YAxis width={28} axisLine={false} tickLine={false} /><Tooltip /><Bar dataKey="hours" fill="#9C8CF5" radius={[5, 5, 0, 0]} barSize={38} /></BarChart>)}
      {box('Subject Distribution', <PieChart><Pie data={dist} dataKey="value" cx="35%" innerRadius={45} outerRadius={70}>{dist.map((d, i) => <Cell key={d.name} fill={colors[i]} />)}</Pie><Tooltip /><Legend layout="vertical" align="right" verticalAlign="middle" iconType="circle" wrapperStyle={{ width: '45%', fontSize: 12 }} formatter={(v, e) => `${v} ${Math.round(e.payload.value * 100 / whole)}%`} /></PieChart>)}
      {box('Productivity Trend', <AreaChart data={n === 90 ? weeks : days.slice(-7)}><XAxis dataKey="label" hide /><Tooltip /><Area type="monotone" dataKey="hours" stroke="#7A66F0" strokeWidth={2} fill="#7A66F0" fillOpacity={0.15} dot={{ r: 3, fill: '#7A66F0' }} /></AreaChart>)}
    </div></div>
}
