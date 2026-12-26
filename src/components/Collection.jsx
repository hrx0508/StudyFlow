import { useState } from 'react'
import { useStore } from '../context/Store'
import { day } from '../services/storageService'

const mins = t => { const [h, m] = t.split(':'); return +h * 60 + +m }
const overlaps = (a, b) => a.id !== b.id && a.date === b.date && mins(a.startTime) < mins(b.startTime) + +b.duration && mins(b.startTime) < mins(a.startTime) + +a.duration

export default function Collection({ name, fields, extra, view }) {
  const { data, save, remove } = useStore()
  const [form, setForm] = useState(null), [q, setQ] = useState(''), [subject, setSubject] = useState(''), [sort, setSort] = useState('date')
  const subjectName = id => data.subjects.find(s => s.id === id)?.title
  const blank = Object.fromEntries(fields.map(([k, type, opts]) => [k, k === 'subjectId' ? data.subjects[0]?.id ?? '' : type === 'date' ? day() : type === 'select' ? opts[0] : '']))
  const items = data[name]
    .filter(i => (!subject || i.subjectId === subject) && Object.values(i).join(' ').toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => String(a[sort] ?? a.title).localeCompare(String(b[sort] ?? b.title)))
  const edit = item => setForm({ ...blank, ...item })
  const submit = e => { e.preventDefault(); if (!form.title.trim()) return; save(name, { ...form, updatedAt: new Date().toLocaleString() }); setForm(null) }
  const pick = (value, onChange, label) => <select aria-label={label} className="field" value={value} onChange={onChange}><option value="">All subjects</option>{data.subjects.map(s => <option key={s.id} value={s.id}>{s.title}</option>)}</select>
  return <div className="space-y-4">
    {!view && <div className="flex flex-wrap gap-2">
      <input aria-label="Search" placeholder={`Search ${name}`} className="field !w-56" value={q} onChange={e => setQ(e.target.value)} />
      {name !== 'subjects' && <div>{pick(subject, e => setSubject(e.target.value), 'Filter by subject')}</div>}
      <select aria-label="Sort" className="field !w-40" value={sort} onChange={e => setSort(e.target.value)}><option value="date">Sort by date</option><option value="title">Sort by title</option></select>
      <button className="btn ml-auto" onClick={() => setForm(blank)}>Add {name.slice(0, -1)}</button>
    </div>}
    {view?.(data[name], edit)}
    {form && <div className="fixed inset-0 z-30 grid place-items-center overflow-auto bg-black/40 p-4"><div role="dialog" aria-modal="true" className="card grid max-h-full w-full max-w-lg gap-3 overflow-auto ">
      <form onSubmit={submit} className="grid gap-3 sm:grid-cols-2">
      {fields.map(([k, type, opts, label]) => <label key={k} className="text-sm text-muted">{label}
        {type === 'select' || k === 'subjectId' ? <select required={k !== 'subjectId'} className="field mt-1 text-ink" value={form[k]} onChange={e => setForm({ ...form, [k]: e.target.value })}>
          {k === 'subjectId' && <option value="">No subject</option>}{k === 'subjectId' ? data.subjects.map(s => <option key={s.id} value={s.id}>{s.title}</option>) : opts.map(o => <option key={o}>{o}</option>)}</select>
        : type === 'textarea' ? <textarea rows="5" className="field mt-1 text-ink" value={form[k] ?? ''} onChange={e => setForm({ ...form, [k]: e.target.value })} />
        : <input required={['title', 'date', 'time', 'number'].includes(type) || k === 'title'} min={type === 'number' ? 1 : undefined} type={type} className="field mt-1 text-ink" value={form[k] ?? ''} onChange={e => setForm({ ...form, [k]: e.target.value })} />}
      </label>)}
      <div className="flex gap-2 sm:col-span-2"><button className="btn">Save</button><button type="button" className="ghost" onClick={() => setForm(null)}>Cancel</button>{form.id && <button type="button" className="ghost ml-auto text-red-600" onClick={() => { if (confirm(`Delete “${form.title}”?`)) { remove(name, form.id); setForm(null) } }}>Delete</button>}</div>
      </form>
      {form.id && extra && <div className="sm:col-span-2">{extra(form)}</div>}
    </div></div>}
    {!view && !items.length && <p className="card text-muted">No {name} to show. Add one or clear your search.</p>}
    {!view && <ul className="grid gap-3 lg:grid-cols-2">{items.map(i => <li key={i.id} className="card min-w-0 break-words">
      <h2 className="font-semibold">{i.pinned === 'Yes' && '📌 '}{i.title}</h2>
      <p className="text-sm text-muted">{[subjectName(i.subjectId), i.instructor, i.date, i.startTime, i.duration && `${i.duration} min`, i.type, i.priority, i.status, i.tags].filter(Boolean).join(', ')}</p>
      {(i.description || i.content) && <p className="mt-2 whitespace-pre-wrap text-sm">{i.description || i.content}</p>}
      {name === 'tasks' && i.status !== 'Completed' && i.date < day() && <p className="text-sm font-medium text-red-600">Overdue</p>}
      {name === 'sessions' && data.sessions.some(s => overlaps(i, s)) && <p className="text-sm font-medium text-amber-600">Overlaps another session</p>}
      {name === 'notes' && <p className="mt-2 text-xs text-muted">{i.updatedAt && `Edited ${i.updatedAt}`}</p>}
      {extra?.(i)}
      <div className="mt-3 flex gap-2">
        {['tasks', 'sessions'].includes(name) && i.status !== 'Completed' && <button className="ghost" onClick={() => save(name, { ...i, status: 'Completed' })}>Complete</button>}
        <button className="ghost" onClick={() => { setForm(i); scrollTo(0, 0) }}>Edit</button>
        <button className="ghost" onClick={() => confirm(`Delete “${i.title}”${name === 'subjects' ? ' and everything in it' : ''}?`) && remove(name, i.id)}>Delete</button>
      </div>
    </li>)}</ul>}
  </div>
}
