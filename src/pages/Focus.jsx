import { useEffect, useState } from 'react'
import { Play, Pause, RotateCcw, SkipForward, Code2, ChartColumn } from 'lucide-react'
import { useStore } from '../context/Store'
import { day } from '../services/storageService'
import { Bar_ } from '../components/ui'

export default function Focus() {
  const { data, set, save } = useStore(), t = data.timer
  const [now, setNow] = useState(Date.now())
  const left = t.endsAt ? Math.max(0, Math.ceil((t.endsAt - now) / 1000)) : t.left
  const total = t.mins[t.mode] * 60
  const update = p => set({ timer: { ...t, ...p } })
  const switchTo = mode => update({ mode, endsAt: null, left: t.mins[mode] * 60 })
  const next = () => switchTo(t.mode === 'Focus' ? 'Short break' : 'Focus')
  useEffect(() => { if (!t.endsAt) return; setNow(Date.now()); const id = setInterval(() => setNow(Date.now()), 250); return () => clearInterval(id) }, [t.endsAt])
  useEffect(() => {
    if (!t.endsAt || left > 0) return
    if (t.mode === 'Focus') save('sessions', { title: t.topic || 'Focus session', focus: true, subjectId: t.subjectId, date: day(), startTime: new Date(t.endsAt - total * 1000).toTimeString().slice(0, 5), duration: t.mins.Focus, type: t.kind, status: 'Completed' })
    next()
  }, [left, t.endsAt])
  const count = data.sessions.filter(s => s.focus && s.date === day()).length, progress = Math.min(100, Math.round(count * 100 / 6))
  const round = 'grid h-11 w-11 place-items-center rounded-full border border-line bg-surface disabled:opacity-40'
  const field = 'field mt-1.5 !py-2.5 font-semibold'
  return <div className="grid items-start gap-6 lg:grid-cols-[1fr_1.1fr]">
    <div className="flex flex-col items-center gap-6 pt-2">
      <div className="relative h-60 w-60"><svg viewBox="0 0 100 100" className="-rotate-90" aria-hidden="true"><circle cx="50" cy="50" r="47" fill="none" stroke="var(--primary)" strokeOpacity=".35" strokeWidth="3" /><circle cx="50" cy="50" r="47" fill="none" stroke="var(--primary)" strokeWidth="3" strokeLinecap="round" pathLength="100" strokeDasharray={`${left * 100 / total} 100`} /></svg>
        <div role="timer" className="absolute inset-0 flex flex-col items-center justify-center"><b className="text-5xl font-extrabold tabular-nums">{String(Math.floor(left / 60)).padStart(2, '0')}:{String(left % 60).padStart(2, '0')}</b><span className="font-medium">{t.mode === 'Focus' ? 'Focus Session' : t.mode}</span></div></div>
      <div className="flex items-center gap-3">
        <button className="btn flex h-11 items-center gap-2 !rounded-full !px-7" disabled={!!t.endsAt} onClick={() => update({ endsAt: Date.now() + left * 1000 })}><Play size={16} fill="currentColor" />{!t.endsAt && left < total ? 'Resume' : 'Start'}</button>
        <button className={round} aria-label="Pause" disabled={!t.endsAt} onClick={() => update({ endsAt: null, left })}><Pause size={18} /></button>
        <button className={round} aria-label="Reset" onClick={() => switchTo(t.mode)}><RotateCcw size={18} /></button>
        <button className={round} aria-label="Skip" onClick={next}><SkipForward size={18} /></button>
      </div>
      <details className="text-center text-sm text-muted"><summary className="cursor-pointer">Breaks and length</summary><div className="my-2 flex gap-2">{Object.keys(t.mins).map(m => <button key={m} className={`ghost ${m === t.mode ? 'on' : ''}`} onClick={() => switchTo(m)}>{m}</button>)}</div><label>Minutes <input type="number" min="1" disabled={!!t.endsAt} className="field !w-24" value={t.mins[t.mode]} onChange={e => { const n = Math.max(1, +e.target.value); update({ mins: { ...t.mins, [t.mode]: n }, left: n * 60 }) }} /></label></details>
    </div>
    <div className="space-y-3">
      <div className="card space-y-3 font-semibold">
        <label className="block"><span className="flex items-center gap-2"><Code2 size={16} className="text-primary" />Subject</span><select className={field} value={t.subjectId} onChange={e => update({ subjectId: e.target.value, topic: '' })}><option value="">{data.subjects.length ? 'No subject' : 'Add a subject in My Subjects'}</option>{data.subjects.map(s => <option key={s.id} value={s.id}>{s.title}</option>)}</select></label>
        <label className="block">Topic<select className={field} value={t.topic} onChange={e => update({ topic: e.target.value })}><option value="">General</option>{data.topics.filter(x => x.subjectId === t.subjectId).map(x => <option key={x.id}>{x.title}</option>)}</select></label>
        <div>Session Type<div className="mt-1.5 grid grid-cols-2 gap-2 sm:grid-cols-4">{[['Learning', 'Focus'], ['Revision', 'Revision'], ['Practice', 'Practice'], ['Exam Preparation', 'Exam Prep']].map(([k, label]) => <button key={k} aria-pressed={t.kind === k} className={`ghost !rounded-full !py-2 ${t.kind === k ? 'on' : ''}`} onClick={() => update({ kind: k })}>{label}</button>)}</div></div>
      </div>
      <div className="card"><div className="flex justify-between"><div><h2 className="font-bold">Today’s Progress</h2><p>{count} / 6 sessions</p></div><ChartColumn className="text-primary" size={32} /></div><div className="mt-2 flex items-center gap-3"><Bar_ v={progress} /><b className="text-xs text-primary">{progress}%</b></div></div>
    </div>
  </div>
}
