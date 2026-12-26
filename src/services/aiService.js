// Rule-based recommendations. Swap for a backend call later; keep API keys server-side.
import { differenceInCalendarDays as diff, parseISO } from 'date-fns'
export function recommend({ tasks, events, topics, subjects }) {
  const name = id => subjects.find(s => s.id === id)?.title ?? 'General'
  const due = d => diff(parseISO(d), new Date())
  const when = n => n < 0 ? `${-n} day(s) overdue` : n === 0 ? 'today' : `in ${n} day(s)`
  const out = []
  tasks.filter(t => t.status !== 'Completed' && due(t.date) <= 3).sort((a, b) => a.date.localeCompare(b.date))
    .forEach(t => out.push(`Finish “${t.title}” (${name(t.subjectId)}), due ${when(due(t.date))}.`))
  events.filter(e => e.type === 'Exam' && due(e.date) >= 0 && due(e.date) <= 14)
    .forEach(e => out.push(`Revise for ${e.title}, ${when(due(e.date))}.`))
  const next = topics.find(t => !t.completed)
  if (next) out.push(`Next unfinished topic: ${next.title} in ${name(next.subjectId)}.`)
  return out.length ? out.slice(0, 4) : ['You’re caught up. Plan your next study session.']
}

// Demo mode: local rules only, no language model is connected.
const FACTS = { dsa: 'DSA (Data Structures and Algorithms) is about storing data well and solving problems efficiently. Key structures: arrays, linked lists, stacks, queues, trees, graphs and heaps.', dbms: 'A DBMS stores and manages data. Key ideas: SQL, keys, joins, normalisation and transactions.', 'operating system': 'An operating system manages hardware for programs: processes, scheduling, memory and files.', network: 'Computer networks move data between devices using layered protocols such as IP, TCP and HTTP.' }
export function reply(q, data) {
  const fact = Object.keys(FACTS).find(k => q.toLowerCase().includes(k))
  if (fact) return FACTS[fact]
  if (/plan|priorit|task|assign|exam|revis|today/i.test(q)) return recommend(data).join('\n')
  return 'I’m running in demo mode, so I can only answer about your plan, tasks, exams, DSA, DBMS, operating systems and networks. Open-ended answers need an AI model connected through a backend.'
}
const sentences = t => t.replace(/\s+/g, ' ').split(/(?<=[.!?])\s+/).filter(s => s.length > 30)
const keyword = s => (s.match(/[A-Za-z]{6,}/g) ?? []).sort((a, b) => b.length - a.length)[0]
export function study(tool, text, topic) {
  const all = sentences(text)
  if (tool === 'Explain Topic') return all.filter(s => s.toLowerCase().includes(topic.toLowerCase())).slice(0, 5).map(q => ({ q }))
  if (tool === 'Summarize Notes') {
    const freq = {}; (text.toLowerCase().match(/[a-z]{5,}/g) ?? []).forEach(w => { freq[w] = (freq[w] || 0) + 1 })
    const score = s => (s.toLowerCase().match(/[a-z]{5,}/g) ?? []).reduce((n, w) => n + freq[w], 0) / s.length
    return [...all].sort((a, b) => score(b) - score(a)).slice(0, 5).map(q => ({ q }))
  }
  return all.filter(keyword).slice(0, 6).map(s => ({ q: s.replace(keyword(s), '_____'), a: keyword(s) }))
}
