import { useState } from 'react'
import { Link } from 'react-router-dom'
import { format, addDays, startOfWeek } from 'date-fns'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { Clock, CircleCheck, BookOpen, Target, Sparkles, CalendarDays, ClipboardList, ArrowRight, Check } from 'lucide-react'
import { useStore } from '../context/Store'
import { recommend } from '../services/aiService'
import { day } from '../services/storageService'
import { Bar_, Head, Stat, pct, hrs } from '../components/ui'

const dots = ['#8B7CF6', '#3B82F6', '#4CBF8F'], tints = ['#E05D65', '#E8893B', '#635BDB']
const time = (t, add = 0) => format(new Date(2000, 0, 1, +t.slice(0, 2), +t.slice(3) + add), 'h:mm a')
const Robot = () => <svg aria-hidden="true" width="92" height="96" viewBox="0 0 92 96" className="shrink-0"><ellipse cx="46" cy="76" rx="22" ry="18" fill="#C9C3FA" /><rect x="12" y="10" width="68" height="52" rx="24" fill="#EDEBFF" /><rect x="22" y="20" width="48" height="32" rx="14" fill="#1E1B4B" /><path d="M31 37q5-8 10 0M51 37q5-8 10 0" stroke="#A5F3FC" strokeWidth="3" fill="none" strokeLinecap="round" /><circle cx="10" cy="36" r="7" fill="#7C6CF0" /><circle cx="82" cy="36" r="7" fill="#7C6CF0" /></svg>
const Box = ({ title, to, action = 'View All', right, children }) => <section className="card min-w-0"><div className="mb-3 flex items-center justify-between"><h2 className="font-bold">{title}</h2>{right}{to && <Link className="flex items-center gap-1 text-xs font-semibold text-primary" to={to}>{action}<ArrowRight size={13} /></Link>}</div><div className="space-y-3">{children}</div></section>
export default function Dashboard() {
  const { data, save } = useStore(), [back, setBack] = useState(0)
  const monday = startOfWeek(new Date(), { weekStartsOn: 1 })
  const weekOf = n => Array.from({ length: 7 }, (_, i) => { const d = addDays(monday, i - n * 7), k = format(d, 'yyyy-MM-dd'); return { label: format(d, 'EEE'), hours: hrs(data.sessions.filter(s => s.date === k)) } })
  const sum = w => +w.reduce((a, b) => a + b.hours, 0).toFixed(1)
  const h = sum(weekOf(0))
  const today = data.sessions.filter(s => s.date === day()).sort((a, b) => a.startTime.localeCompare(b.startTime))
  const open = data.tasks.filter(t => t.status !== 'Completed').sort((a, b) => a.date.localeCompare(b.date)).slice(0, 3)
  const none = text => <p className="text-sm text-muted">{text}</p>
  return <div className="space-y-4">
    <Head title={`Welcome back, ${data.user}! 👋`} sub="Keep going, one session at a time!"><span className="ghost flex gap-2 bg-surface"><CalendarDays size={16} />{format(new Date(), 'EEE, MMM d, yyyy')}</span></Head>
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <Stat icon={Clock} c="#635BDB" value={`${h}h`} label="Weekly Study Hours" />
      <Stat icon={CircleCheck} c="#16A36A" value={`${data.tasks.filter(t => t.status === 'Completed').length}/${data.tasks.length}`} label="Tasks Completed" />
      <Stat icon={BookOpen} c="#3B82F6" value={data.subjects.length} label="Active Subjects" />
      <Stat icon={Target} c="#E8893B" value={`${Math.min(100, Math.round(h * 100 / data.goal))}%`} label="Weekly Goal" />
    </div>
    <div className="grid gap-3 lg:grid-cols-[1.35fr_1.1fr_1fr]">
      <Box title="Your Weekly Activity" right={<select aria-label="Week" className="ghost bg-surface text-xs" value={back} onChange={e => setBack(+e.target.value)}><option value="0">This Week</option><option value="1">Last Week</option></select>}><ResponsiveContainer width="100%" height={175}><BarChart data={weekOf(back)}><CartesianGrid vertical={false} stroke="var(--line)" /><XAxis dataKey="label" axisLine={false} tickLine={false} fontSize={11} /><YAxis width={22} domain={[0, m => Math.max(8, Math.ceil(m))]} axisLine={false} tickLine={false} fontSize={11} /><Tooltip /><Bar dataKey="hours" fill="#9C8CF5" radius={[4, 4, 0, 0]} barSize={16} /></BarChart></ResponsiveContainer></Box>
      <Box title="Today’s Schedule" to="/planner">{!today.length && none('Nothing planned today.')}{today.slice(0, 3).map((s, i) => { const done = s.status === 'Completed'; return <div key={s.id} className="flex items-center gap-3"><span className="h-3 w-3 rounded-full" style={{ background: dots[i] }} /><div className="min-w-0 flex-1"><p className="truncate font-semibold">{s.title}</p><p className="text-xs text-muted">{time(s.startTime)} – {time(s.startTime, +s.duration)}</p></div><button aria-label={`Done: ${s.title}`} aria-pressed={done} onClick={() => save('sessions', { ...s, status: done ? 'Pending' : 'Completed' })} className={`grid h-5 w-5 place-items-center rounded-full border ${done ? 'border-green-600 bg-green-600 text-white' : 'border-muted'}`}>{done && <Check size={13} />}</button></div> })}</Box>
      <Box title="Upcoming Tasks" to="/tasks">{!open.length && none('No open tasks.')}{open.map((t, i) => <div key={t.id} className="flex items-center gap-3"><span className="rounded-lg p-1.5" style={{ background: tints[i] + '22', color: tints[i] }}><ClipboardList size={16} /></span><div className="min-w-0"><p className="truncate font-semibold">{t.title}</p><p className={`text-xs ${t.date <= day(1) ? 'text-red-600' : 'text-muted'}`}>{t.date < day() ? 'Overdue' : t.date === day() ? 'Due Today' : t.date === day(1) ? 'Due Tomorrow' : format(new Date(t.date + 'T00:00'), 'MMM d, yyyy')}</p></div></div>)}</Box>
      <Box title="Subject Progress" to="/subjects" action="View Details">{!data.subjects.length && none('Add a subject to see progress.')}{data.subjects.slice(0, 3).map(s => <div key={s.id} className="flex items-center gap-3 text-xs font-medium"><span className="w-24 truncate">{s.title}</span><Bar_ v={pct(data, s.id)} c={s.color} /><span>{pct(data, s.id)}%</span></div>)}</Box>
      <section className="card flex items-center gap-4 !bg-primary/10 lg:col-span-2"><div className="flex-1"><h2 className="mb-2 flex items-center gap-2 text-base font-bold"><Sparkles className="text-primary" />AI Recommendation</h2><p className="mb-3">{recommend(data)[0]}</p><Link to="/assistant" className="btn inline-flex items-center gap-1">View Plan<ArrowRight size={14} /></Link></div><Robot /></section>
    </div>
  </div>
}
