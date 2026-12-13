import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { collection, addDoc, onSnapshot, query, orderBy, limit, serverTimestamp } from 'firebase/firestore'
import { db } from './firebase'

const reveal = {
  initial: { opacity: 0, y: 16 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.1 },
  transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] },
}

export default function Guestbook() {
  const [entries, setEntries] = useState([])
  const [form, setForm] = useState({ name: '', msg: '' })
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    const q = query(collection(db, 'comments'), orderBy('createdAt', 'desc'), limit(50))
    return onSnapshot(
      q,
      (snap) => setEntries(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
      (err) => console.error(err),
    )
  }, [])

  const submit = async (e) => {
    e.preventDefault()
    const name = form.name.trim().slice(0, 60)
    const msg = form.msg.trim().slice(0, 500)
    if (!name || !msg) return
    setBusy(true)
    try {
      await addDoc(collection(db, 'comments'), { name, msg, createdAt: serverTimestamp() })
      setForm({ name: '', msg: '' })
    } finally {
      setBusy(false)
    }
  }

  return (
    <motion.div className="guestbook" {...reveal}>
      <div className="guestbook-head">
        <h3 className="display-sm">Guestbook</h3>
        <span className="mono muted">{entries.length} notes</span>
      </div>
      <form className="guestbook-form" onSubmit={submit}>
        <input
          placeholder="Your name"
          value={form.name}
          onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
          required
        />
        <input
          placeholder="Leave a short note"
          value={form.msg}
          onChange={(e) => setForm((f) => ({ ...f, msg: e.target.value }))}
          required
        />
        <button className="btn btn-ghost" disabled={busy}>Sign</button>
      </form>
      <ul className="guestbook-list">
        {entries.map((c) => (
          <li key={c.id}>
            <p>{c.msg}</p>
            <span className="mono muted">
              {c.name} · {c.createdAt?.toDate ? c.createdAt.toDate().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : 'just now'}
            </span>
          </li>
        ))}
        {entries.length === 0 ? <li className="muted">No notes yet. Be the first.</li> : null}
      </ul>
    </motion.div>
  )
}
