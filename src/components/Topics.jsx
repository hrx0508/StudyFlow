import { useState } from 'react'
import { useStore } from '../context/Store'
export default function Topics({ subjectId }) {
  const { data, save, remove } = useStore(), [title, setTitle] = useState('')
  const list = data.topics.filter(t => t.subjectId === subjectId), done = list.filter(t => t.completed).length
  return <div className="mt-3 space-y-2 text-sm">
    <progress aria-label="Topic progress" className="w-full accent-[var(--primary)]" value={done} max={list.length || 1} />
    <p className="text-muted">{done} of {list.length} topics done</p>
    {list.map(t => <div key={t.id} className="flex justify-between gap-2"><label className="flex gap-2"><input type="checkbox" checked={t.completed} onChange={() => save('topics', { ...t, completed: !t.completed })} />{t.title}</label><button aria-label={`Delete ${t.title}`} onClick={() => remove('topics', t.id)}>✕</button></div>)}
    <form className="flex gap-2" onSubmit={e => { e.preventDefault(); if (title.trim()) save('topics', { subjectId, title: title.trim(), completed: false }); setTitle('') }}><input aria-label="New topic" placeholder="New topic" className="field" value={title} onChange={e => setTitle(e.target.value)} /><button className="ghost">Add</button></form>
  </div>
}
