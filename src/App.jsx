import { useState } from 'react'
import { Link, NavLink, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { LayoutDashboard, BookOpen, CalendarClock, CheckSquare, CalendarDays, Timer, NotebookPen, Moon, Sun, Menu, ChartLine, Bot, Settings, User, Bell, GraduationCap, Sparkles } from 'lucide-react'
import { useStore } from './context/Store'
import Collection from './components/Collection'
import Topics from './components/Topics'
import Dashboard from './pages/Dashboard'
import Calendar from './pages/Calendar'
import Focus from './pages/Focus'
import Assistant from './pages/Assistant'
import Landing from './pages/Landing'
import { Subjects, Planner, Tasks, Analytics } from './pages/Views'
import { recommend } from './services/aiService'

const f = (k, label, type = 'text', opts) => [k, type, opts, label]
const title = f('title', 'Title'), subject = f('subjectId', 'Subject'), date = f('date', 'Date', 'date')
const pages = [
  ['/', 'Dashboard', LayoutDashboard, <Dashboard />],
  ['/subjects', 'My Subjects', BookOpen, <Collection key="su" name="subjects" view={(i, e) => <Subjects items={i} edit={e} />} fields={[title, f('instructor', 'Instructor'), f('description', 'Description', 'textarea')]} extra={s => <Topics subjectId={s.id} />} />],
  ['/planner', 'Study Planner', CalendarClock, <Collection key="se" name="sessions" view={(i, e) => <Planner items={i} edit={e} />} fields={[f('title', 'Topic'), subject, date, f('startTime', 'Start time', 'time'), f('duration', 'Minutes', 'number'), f('type', 'Type', 'select', ['Learning', 'Revision', 'Practice', 'Assignment', 'Exam Preparation']), f('status', 'Status', 'select', ['Pending', 'Completed']), f('content', 'Notes', 'textarea')]} />],
  ['/tasks', 'Tasks & Assignments', CheckSquare, <Collection key="ta" name="tasks" view={(i, e) => <Tasks items={i} edit={e} />} fields={[title, subject, f('date', 'Due date', 'date'), f('priority', 'Priority', 'select', ['Low', 'Medium', 'High']), f('status', 'Status', 'select', ['Pending', 'In Progress', 'Completed']), f('duration', 'Estimated minutes', 'number'), f('description', 'Description', 'textarea')]} />],
  ['/calendar', 'Calendar', CalendarDays, <Calendar />],
  ['/focus', 'Focus Mode', Timer, <Focus />],
  ['/notes', 'Notes', NotebookPen, <Collection key="no" name="notes" fields={[title, subject, f('tags', 'Tags'), f('pinned', 'Pinned', 'select', ['No', 'Yes']), f('content', 'Note', 'textarea')]} />],
  ['/analytics', 'Analytics', ChartLine, <Analytics />],
  ['/assistant', 'AI Study Assistant', Sparkles, <Assistant />],
  ['/settings', 'Settings', Settings, <Profile />],
  ['/profile', 'Profile', User, <Profile />],
]
function Profile() {
  const { data, set } = useStore()
  return <div className="card max-w-md space-y-3"><label className="block text-sm">Name<input className="field" value={data.user} onChange={e => set({ user: e.target.value })} /></label><label className="block text-sm">Weekly goal (hours)<input type="number" min="1" className="field" value={data.goal} onChange={e => set({ goal: Math.max(1, +e.target.value) })} /></label></div>
}
function TopBar() {
  const { data, set } = useStore(), [q, setQ] = useState(''), [bell, setBell] = useState(false)
  const hits = q ? [['subjects', '/subjects'], ['tasks', '/tasks'], ['sessions', '/planner'], ['notes', '/notes']].flatMap(([k, to]) => data[k].filter(i => i.title.toLowerCase().includes(q.toLowerCase())).map(i => ({ ...i, to }))).slice(0, 6) : []
  return <header className="relative mb-4 flex items-center gap-3">
    <div className="relative max-w-sm flex-1"><input aria-label="Search" placeholder="Search anything..." className="field" value={q} onChange={e => setQ(e.target.value)} />
      {q && <div className="card absolute inset-x-0 top-11 z-20">{hits.length ? hits.map(h => <Link key={h.id} to={h.to} onClick={() => setQ('')} className="block py-1 text-sm">{h.title}</Link>) : 'No matches'}</div>}</div>
    <button className="ml-auto" aria-label={data.theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'} onClick={() => set({ theme: data.theme === 'dark' ? 'light' : 'dark' })}>{data.theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}</button>
    <button aria-label="Notifications" aria-expanded={bell} onClick={() => setBell(!bell)}><Bell size={20} /></button>
    {bell && <ul className="card absolute right-0 top-11 z-20 max-w-xs space-y-2 text-sm">{recommend(data).map(r => <li key={r}>{r}</li>)}</ul>}
    <Link to="/profile" aria-label="Profile" className="on grid h-9 w-9 place-items-center rounded-full font-semibold">{data.user[0]?.toUpperCase()}</Link>
  </header>
}
export default function App() {
  const { data, set, reset } = useStore(), [open, setOpen] = useState(false), path = useLocation().pathname
  if (!data.onboarded) return <Landing />
  return <div className="min-h-screen md:flex">
    <aside className="border-b border-line bg-surface p-3 md:sticky md:top-0 md:h-screen md:overflow-y-auto md:w-56 md:shrink-0 md:border-b-0 md:border-r">
      <div className="flex items-center justify-between"><strong className="flex items-center gap-2 text-lg"><GraduationCap className="text-primary" />StudyFlow</strong><button className="md:hidden" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)}><Menu /></button></div>
      <nav className={`${open ? 'block' : 'hidden'} mt-4 space-y-1 md:block`}>
        {pages.map(([to, label, Icon]) => <div key={to} className={to === '/settings' ? '!mt-3 border-t border-line pt-3' : ''}><NavLink key={to} to={to} end={to === '/'} onClick={() => setOpen(false)} className={({ isActive }) => `flex gap-3 rounded-lg px-3 py-2 font-medium ${isActive ? 'bg-primary/10 font-semibold text-primary' : 'text-ink/70 hover:bg-primary/5'}`}><Icon size={17} />{label}</NavLink></div>)}
        <button className="ghost !mt-3 w-full text-muted" onClick={() => confirm('Delete all your data? This cannot be undone.') && reset()}>Clear all data</button>
      </nav>
    </aside>
    <main className="min-w-0 flex-1 p-4 md:p-8">
      <TopBar />
      {!['/', '/subjects', '/planner', '/tasks', '/analytics', '/calendar', '/focus'].includes(path) && !path.startsWith('/assistant') && <h1 className="mb-4 text-2xl font-bold">{pages.find(p => p[0] === path)?.[1]}</h1>}
      <Routes>{pages.map(([p, , , el]) => <Route key={p} path={p === '/assistant' ? '/assistant/*' : p} element={el} />)}<Route path="*" element={<Navigate to="/" />} /></Routes>
    </main>
  </div>
}
