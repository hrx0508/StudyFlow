import { useState } from 'react'
import { Link, Routes, Route } from 'react-router-dom'
import { CloudUpload, MessageSquareMore, ChartColumn, ArrowRight, ArrowLeft, Bot, Lightbulb, FileText, ClipboardCheck, Layers, Send, Paperclip, Clock, CircleCheck, Check, Sparkles } from 'lucide-react'
import { useStore } from '../context/Store'
import { reply, study, recommend } from '../services/aiService'
import { Head, Stat, pct, hrs, lastDays } from '../components/ui'

const Back = () => <Link to="/assistant" className="flex items-center gap-1 text-sm font-medium"><ArrowLeft size={16} />Back</Link>
function Home() {
  const cards = [['upload', CloudUpload, 'Upload Content', 'Upload notes, PDFs or documents to study from'], ['chat', MessageSquareMore, 'Chat with AI', 'Ask about your studies'], ['progress', ChartColumn, 'Summarize My Progress', 'Get insights and personalised advice']]
  return <div className="space-y-4">
    <section className="flex flex-col items-center gap-8 rounded-2xl bg-gradient-to-r from-primary/15 to-primary/5 p-8 sm:flex-row"><Bot size={130} strokeWidth={1.2} className="text-primary" /><div><h1 className="mb-3 text-3xl font-bold">Your AI Study Assistant</h1><p>Get personalised help, upload your content,<br />or chat with StudyFlow AI</p></div></section>
    <div className="grid gap-3 md:grid-cols-3">{cards.map(([to, I, t, d]) => <Link key={to} to={to} className="card flex flex-col items-center gap-2 text-center hover:border-primary"><I size={34} className="text-primary" /><h2 className="font-semibold">{t}</h2><p className="text-xs text-muted">{d}</p><span className="on mt-auto rounded-full p-1.5"><ArrowRight size={16} /></span></Link>)}</div>
    <section className="flex items-center gap-4 rounded-xl border border-line bg-primary/10 p-5"><Lightbulb size={32} className="text-amber-500" /><div><b>Study Smarter, Not Harder</b><p className="text-xs">Learn better, stay organised and achieve more!</p></div></section>
  </div>
}
async function extract(file) {
  if (file.size > 10e6) throw new Error('That file is over 10 MB.')
  if (/\.(txt|md)$/i.test(file.name)) return file.text()
  const buffer = await file.arrayBuffer()
  if (/\.docx$/i.test(file.name)) return (await (await import('mammoth')).default.extractRawText({ arrayBuffer: buffer })).value
  if (!/\.pdf$/i.test(file.name)) throw new Error('Use a PDF, DOCX, TXT or MD file.')
  const pdf = await import('pdfjs-dist')
  pdf.GlobalWorkerOptions.workerSrc = new URL('pdfjs-dist/build/pdf.worker.min.mjs', import.meta.url).href
  const doc = await pdf.getDocument({ data: buffer }).promise
  const pages = []
  for (let n = 1; n <= doc.numPages; n++) pages.push((await (await doc.getPage(n)).getTextContent()).items.map(i => i.str).join(' '))
  return pages.join(' ')
}
const tools = [['Summarize Notes', FileText, '#635BDB'], ['Generate Quiz', ClipboardCheck, '#16A36A'], ['Create FlashCards', Layers, '#E8893B'], ['Explain Topic', Lightbulb, '#4F7BE8']]
function Upload() {
  const [doc, setDoc] = useState(null), [msg, setMsg] = useState(''), [out, setOut] = useState(null), [topic, setTopic] = useState(''), [shown, setShown] = useState({})
  const load = async file => { if (!file) return; setOut(null); setDoc(null); setMsg('Reading file…'); try { const text = await extract(file); if (!text.trim()) throw new Error('No readable text found. Scanned pages aren’t supported.'); setDoc({ name: file.name, text }); setMsg(`${file.name} is ready. Choose an option below.`) } catch (e) { setMsg(e.message) } }
  const run = tool => { if (!doc) return setMsg('Upload a file first.'); if (tool === 'Explain Topic' && !topic.trim()) return setMsg('Type a topic first.'); setShown({}); setOut({ tool, items: study(tool, doc.text, topic.trim()) }) }
  return <div className="space-y-4"><Back /><Head title="Upload Content" sub="Upload your notes, PDFs or any study material" />
    <div onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); load(e.dataTransfer.files[0]) }} className="flex flex-col items-center gap-2 rounded-xl border-2 border-dashed border-primary/30 p-8 text-center">
      <CloudUpload size={46} className="text-primary" /><b>Drag and drop your file here</b><span className="text-sm">or</span><label className="btn cursor-pointer focus-within:ring-2">Browse Files<input type="file" accept=".pdf,.docx,.txt,.md" className="sr-only" onChange={e => load(e.target.files[0])} /></label><p className="text-xs text-muted">PDF, DOCX, TXT, MD. Max size: 10MB</p></div>
    <p role="status" className="text-sm">{msg}</p>
    <h2 className="font-semibold">What would you like to do?</h2>
    <input aria-label="Topic to explain" placeholder="Topic (for Explain Topic)" className="field max-w-sm" value={topic} onChange={e => setTopic(e.target.value)} />
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">{tools.map(([t, I, c]) => <button key={t} onClick={() => run(t)} className="flex aspect-[4/3] flex-col items-center justify-center gap-2 rounded-xl border border-line font-semibold" style={{ background: c + '18', color: c }}><I size={30} />{t}</button>)}</div>
    {out && <section className="card space-y-2 text-sm"><h2 className="font-semibold">{out.tool}</h2>{!out.items.length && <p>Nothing matched. Try a longer file or another topic.</p>}{out.items.map((x, i) => <div key={i} className="rounded-lg border border-line p-3"><p>{x.q}</p>{x.a && (shown[i] ? <b>{x.a}</b> : <button className="ghost mt-2" onClick={() => setShown({ ...shown, [i]: true })}>Show answer</button>)}</div>)}</section>}
  </div>
}
function Chat() {
  const { data, set } = useStore(), [text, setText] = useState('')
  const chat = data.chat ?? []
  const send = e => { e.preventDefault(); const q = text.trim(); if (!q) return; set({ chat: [...chat, { me: true, text: q }, { text: reply(q, data) }] }); setText('') }
  return <div className="space-y-4"><Back /><Head title="Chat with StudyFlow AI" sub="Demo mode: answers come from built-in rules and your study data"><button className="ghost" onClick={() => set({ chat: [] })}>Clear chat</button></Head>
    <div aria-live="polite" className="max-h-[55vh] min-h-64 space-y-4 overflow-auto">{[{ text: 'Hi! I’m your StudyFlow assistant. Ask about your studies, schedule or study priorities.' }, ...chat].map((m, i) => <div key={i} ref={i === chat.length ? el => el?.scrollIntoView({ block: 'nearest' }) : null} className={`flex gap-2 ${m.me ? 'justify-end' : ''}`}>{!m.me && <Bot className="shrink-0 text-primary" />}<p className={`max-w-md whitespace-pre-line rounded-xl border border-line p-3 text-sm ${m.me ? 'bg-primary/20' : 'bg-surface'}`}>{m.text}</p></div>)}</div>
    <form onSubmit={send} className="card flex items-center gap-3"><Link to="/assistant/upload" aria-label="Attach a file"><Paperclip /></Link><input aria-label="Message" placeholder="Type your message..." className="field" value={text} onChange={e => setText(e.target.value)} /><button aria-label="Send" className="btn"><Send size={18} /></button></form>
  </div>
}
function Progress() {
  const { data } = useStore(), [n, setN] = useState(28)
  const days = lastDays(data, n), total = days.reduce((a, d) => a + d.hours, 0)
  const done = Math.round(data.tasks.filter(t => t.status === 'Completed').length * 100 / (data.tasks.length || 1))
  const ranked = data.subjects.map(s => ({ ...s, p: pct(data, s.id), h: hrs(data.sessions.filter(x => x.subjectId === s.id)) })).sort((a, b) => b.p - a.p)
  const overall = Math.round(ranked.reduce((a, s) => a + s.p, 0) / (ranked.length || 1))
  const late = data.tasks.filter(t => t.status !== 'Completed' && t.date < days.at(-1).key).length
  const active = days.filter(d => d.hours).length, best = ranked[0], weak = ranked.at(-1)
  const points = !best ? [] : [[active >= n * 0.6, `Studied on ${active} of ${n} days`], [done >= 60, `${done}% of tasks completed`], [!late, late ? `${late} missed deadline(s)` : 'No missed deadlines'], [best?.p >= 70, `${best?.title}: ${best?.p}% covered`], [weak?.p >= 70, `${weak?.title}: ${weak?.p}% covered`]]
  return <div className="space-y-4"><Back /><Head title="Your Study Progress Summary" sub="A detailed look at your academic journey"><select aria-label="Date range" className="field" value={n} onChange={e => setN(+e.target.value)}><option value="7">Last 7 days</option><option value="28">Last 4 Weeks</option><option value="90">Last 90 days</option></select></Head>
    <div className="grid gap-3 sm:grid-cols-3"><Stat icon={Clock} c="#635BDB" value={`${total.toFixed(1)}h`} label="Total study hours" /><Stat icon={CircleCheck} c="#16A36A" value={`${done}%`} label="Task completion" /><Stat icon={ChartColumn} c="#8B6CF0" value={`${overall}%`} label="Overall progress" /></div>
    <div className="grid gap-4 xl:grid-cols-[1fr_2fr]"><section className="card flex flex-col items-center gap-3"><h2 className="font-semibold">Performance Overview</h2><div className="grid h-40 w-40 place-items-center rounded-full" style={{ background: `conic-gradient(var(--primary) ${overall * 3.6}deg, var(--line) 0)` }}><b className="grid h-32 w-32 place-items-center rounded-full bg-surface text-3xl">{overall}%</b></div></section>
      <div className="grid gap-3 sm:grid-cols-2">{[['Your Strengths', true, '#16A36A'], ['Areas to Improve', false, '#E05D65']].map(([t, good, c]) => <section key={t} className="card"><h2 className="mb-3 font-semibold" style={{ color: c }}>{t}</h2>{points.filter(p => !!p[0] === good).map(p => <p key={p[1]} className="mb-2 flex gap-2 text-sm"><Check size={16} color={c} />{p[1]}</p>)}</section>)}</div></div>
    <section className="card flex flex-wrap items-center justify-between gap-3 !bg-primary/10"><div><h2 className="flex gap-2 font-semibold"><Sparkles className="text-primary" />AI Advice</h2><p className="text-sm">{weak && `Give ${weak.title} 1–2 extra hours a week. `}{recommend(data)[0]}</p></div><Link to="/planner" className="btn">View Plan</Link></section>
  </div>
}
export default () => <Routes><Route index element={<Home />} /><Route path="upload" element={<Upload />} /><Route path="chat" element={<Chat />} /><Route path="progress" element={<Progress />} /></Routes>
