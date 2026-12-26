import { createContext, useContext, useEffect, useState } from 'react'
import { read, write, demo } from '../services/storageService'
const Ctx = createContext(null)
export const useStore = () => useContext(Ctx)
export function StoreProvider({ children }) {
  const [data, setData] = useState(read)
  useEffect(() => { write(data); document.documentElement.classList.toggle('dark', data.theme === 'dark') }, [data])
  const set = patch => setData(d => ({ ...d, ...patch }))
  const save = (key, item) => setData(d => ({ ...d, [key]: item.id ? d[key].map(x => x.id === item.id ? item : x) : [...d[key], { ...item, id: crypto.randomUUID() }] }))
  const remove = (key, id) => setData(d => {
    const next = { ...d, [key]: d[key].filter(x => x.id !== id) }
    if (key === 'subjects') ['topics', 'tasks', 'sessions', 'notes', 'events'].forEach(k => { next[k] = d[k].filter(x => x.subjectId !== id) })
    return next
  })
  return <Ctx.Provider value={{ data, set, save, remove, reset: () => setData(demo()) }}>{children}</Ctx.Provider>
}
