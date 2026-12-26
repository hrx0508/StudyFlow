import { useState } from 'react'
import { GraduationCap, CalendarClock, Timer, ChartLine, Sparkles } from 'lucide-react'
import { useStore } from '../context/Store'
const info = [[CalendarClock, 'Plan', 'Schedule sessions and keep deadlines in view.'], [Timer, 'Focus', 'Study in timed blocks that are logged for you.'], [ChartLine, 'Track', 'See where your hours go, subject by subject.'], [Sparkles, 'Get help', 'Turn notes into summaries, quizzes and flashcards.']]
export default function Landing() {
  const { set } = useStore(), [asking, setAsking] = useState(false), [name, setName] = useState(''), [pick, setPick] = useState(0)
  const [I, t, d] = info[pick]
  return <main className="flex min-h-screen flex-col items-center justify-center gap-6 bg-gradient-to-b from-primary/20 to-bg p-6 text-center">
    <GraduationCap size={64} className="text-primary" />
    <h1 className="text-4xl font-bold tracking-tight sm:text-6xl">StudyFlow</h1>
    <p className="max-w-lg text-muted">Your college study planner: subjects, schedules, tasks, focus time and study help in one place.</p>
    {asking ? <form className="card w-full max-w-sm space-y-3" onSubmit={e => { e.preventDefault(); if (name.trim()) set({ user: name.trim(), onboarded: true }) }}><label className="block font-semibold">What should I call you?<input autoFocus required className="field mt-2" value={name} onChange={e => setName(e.target.value)} /></label><button className="btn w-full">Continue</button></form>
      : <><div className="flex flex-wrap justify-center gap-2">{info.map(([Icon, label], i) => <button key={label} aria-pressed={i === pick} onClick={() => setPick(i)} className={`ghost flex gap-2 bg-surface ${i === pick ? '!border-primary text-primary' : ''}`}><Icon size={18} />{label}</button>)}</div>
        <section aria-live="polite" className="card flex w-full max-w-md flex-col items-center gap-3 py-8"><I size={48} className="text-primary" /><h2 className="text-xl font-semibold">{t}</h2><p>{d}</p></section>
        <button className="btn !px-8 !py-3" onClick={() => setAsking(true)}>Get started</button></>}
  </main>
}
