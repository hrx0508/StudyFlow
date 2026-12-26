import { addDays, format } from 'date-fns'
const KEY = 'studyflow:v3'
export const day = (n = 0) => format(addDays(new Date(), n), 'yyyy-MM-dd')
export const demo = () => ({
  theme: 'light', goal: 30, user: '',
  timer: { mode: 'Focus', endsAt: null, left: 1500, mins: { Focus: 25, 'Short break': 5, 'Long break': 15 }, subjectId: '', topic: '', kind: 'Learning' },
  subjects: [], topics: [], tasks: [], sessions: [], notes: [], events: [],
})
export const read = () => {
  try {
    const d = JSON.parse(localStorage.getItem(KEY)), base = demo()
    const ok = d && Object.keys(base).every(k => Array.isArray(base[k]) ? Array.isArray(d[k]) : typeof d[k] === typeof base[k])
    return ok ? d : base
  } catch { return demo() }
}
export const write = d => { try { localStorage.setItem(KEY, JSON.stringify(d)) } catch { /* storage full or blocked */ } }
