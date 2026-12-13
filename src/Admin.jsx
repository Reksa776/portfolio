import { useEffect, useRef, useState } from 'react'
import { upload } from '@vercel/blob/client'
import { ArrowDown, ArrowUp, ExternalLink, LogOut, Moon, Plus, Sun, Trash2, Upload } from 'lucide-react'
import { fetchContent, FALLBACK } from './lib/content'
import { useTheme } from './lib/theme'

const TOKEN_KEY = 'admin-token'

const newId = () => (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()))

// Pesan error bawaan Vercel Blob ("Failed to retrieve the client token") tidak
// menjelaskan penyebabnya, jadi tanyakan langsung ke server.
async function explainUploadError(err, token) {
  if (!/client token/i.test(err.message)) return err.message
  try {
    const status = await fetch('/api/status').then((r) => r.json())
    if (!status.blob) {
      return 'Blob store belum terhubung (BLOB_READ_WRITE_TOKEN kosong). Buka Vercel → Storage → Blob → Connect ke project ini, lalu Redeploy.'
    }
    const res = await fetch('/api/upload', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ type: 'blob.generate-client-token', payload: { pathname: 'cek', clientPayload: 'cek' } }),
    })
    const data = await res.json().catch(() => ({}))
    if (res.status === 401) return 'Sesi habis, silakan login ulang.'
    return data.error && data.error !== 'Jenis file tidak dikenal' ? data.error : `Server upload membalas HTTP ${res.status}.`
  } catch {
    return 'API tidak bisa dihubungi. Kalau di lokal, jalankan `vercel dev`, bukan `npm run dev`.'
  }
}

function emptyContent() {
  return {
    profile: { photoUrl: '', cvUrl: '', cvName: '', faviconUrl: '' },
    experience: FALLBACK.experience.map((e) => ({ ...e, id: e.id || newId() })),
  }
}

async function api(path, { token, ...init } = {}) {
  const res = await fetch(path, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...init.headers,
    },
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    const err = new Error(data.error || `HTTP ${res.status}`)
    err.status = res.status
    throw err
  }
  return data
}

function Login({ onLogin }) {
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      const { token } = await api('/api/login', { method: 'POST', body: JSON.stringify({ password }) })
      sessionStorage.setItem(TOKEN_KEY, token)
      onLogin(token)
    } catch (err) {
      setError(err.status === 404 ? 'API tidak ditemukan. Jalankan lewat `vercel dev` atau buka versi yang sudah di-deploy.' : err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="admin-login">
      <form className="panel" onSubmit={submit}>
        <p className="kicker">Dashboard</p>
        <h1 className="display-sm">Masuk untuk mengelola portofolio</h1>
        <label className="field">
          <span>Password admin</span>
          <input type="password" autoFocus required value={password} onChange={(e) => setPassword(e.target.value)} />
        </label>
        {error ? <p className="error">{error}</p> : null}
        <button className="btn btn-primary" disabled={busy}>{busy ? 'Memeriksa…' : 'Masuk'}</button>
        <a className="link" href="/">← Kembali ke situs</a>
      </form>
    </div>
  )
}

function FileCard({ title, hint, accept, kind, token, onUploaded, onAuthError, children }) {
  const input = useRef(null)
  const [progress, setProgress] = useState(null)
  const [error, setError] = useState('')

  const pick = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setError('')
    setProgress(0)
    try {
      const safeName = file.name.toLowerCase().replace(/[^a-z0-9.]+/g, '-')
      const blob = await upload(`${kind}/${safeName}`, file, {
        access: 'public',
        handleUploadUrl: '/api/upload',
        clientPayload: kind,
        headers: { Authorization: `Bearer ${token}` },
        onUploadProgress: ({ percentage }) => setProgress(Math.round(percentage)),
      })
      await onUploaded(blob, file)
    } catch (err) {
      const message = await explainUploadError(err, token)
      if (/login ulang/i.test(message)) onAuthError()
      setError(message)
    } finally {
      setProgress(null)
    }
  }

  return (
    <section className="panel">
      <header className="panel-head">
        <h2>{title}</h2>
        <span className="muted small">{hint}</span>
      </header>
      {children}
      <input ref={input} type="file" accept={accept} hidden onChange={pick} />
      <button className="btn btn-ghost" onClick={() => input.current?.click()} disabled={progress !== null}>
        <Upload size={15} /> {progress === null ? 'Pilih file' : `Mengunggah… ${progress}%`}
      </button>
      {error ? <p className="error">{error}</p> : null}
    </section>
  )
}

function ExperienceEditor({ items, onChange }) {
  const update = (i, patch) => onChange(items.map((it, j) => (j === i ? { ...it, ...patch } : it)))
  const move = (i, d) => {
    const next = [...items]
    const [it] = next.splice(i, 1)
    next.splice(i + d, 0, it)
    onChange(next)
  }
  const remove = (i) => {
    if (confirm(`Hapus "${items[i].role || 'pengalaman ini'}"?`)) onChange(items.filter((_, j) => j !== i))
  }
  const add = () =>
    onChange([{ id: newId(), role: '', company: '', period: '', current: false, points: [] }, ...items])

  return (
    <section className="panel panel-wide">
      <header className="panel-head">
        <h2>Pengalaman kerja</h2>
        <button className="btn btn-ghost" onClick={add}><Plus size={15} /> Tambah</button>
      </header>
      <p className="muted small">Urutan di sini sama dengan urutan di situs. Taruh yang terbaru paling atas.</p>
      {items.length === 0 ? <p className="muted">Belum ada pengalaman.</p> : null}
      <ol className="exp-list">
        {items.map((it, i) => (
          <li key={it.id} className="exp-item">
            <div className="exp-grid">
              <label className="field">
                <span>Posisi</span>
                <input value={it.role} placeholder="NOC Staff" onChange={(e) => update(i, { role: e.target.value })} />
              </label>
              <label className="field">
                <span>Perusahaan</span>
                <input value={it.company} placeholder="PT. Contoh" onChange={(e) => update(i, { company: e.target.value })} />
              </label>
              <label className="field">
                <span>Periode</span>
                <input value={it.period} placeholder="Jun 2026 — Present" onChange={(e) => update(i, { period: e.target.value })} />
              </label>
              <label className="check">
                <input type="checkbox" checked={Boolean(it.current)} onChange={(e) => update(i, { current: e.target.checked })} />
                <span>Masih bekerja di sini</span>
              </label>
            </div>
            <label className="field">
              <span>Tanggung jawab (satu per baris)</span>
              <textarea
                rows={4}
                value={(it.points || []).join('\n')}
                onChange={(e) => update(i, { points: e.target.value.split('\n') })}
              />
            </label>
            <div className="exp-actions">
              <button className="icon-btn" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Naik"><ArrowUp size={15} /></button>
              <button className="icon-btn" onClick={() => move(i, 1)} disabled={i === items.length - 1} aria-label="Turun"><ArrowDown size={15} /></button>
              <button className="icon-btn danger" onClick={() => remove(i)} aria-label="Hapus"><Trash2 size={15} /></button>
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}

function Dashboard({ token, onLogout }) {
  const [content, setContent] = useState(null)
  const [saved, setSaved] = useState(null)
  const [status, setStatus] = useState({ type: 'idle', text: '' })
  const [config, setConfig] = useState(null)

  useEffect(() => {
    fetch('/api/status').then((r) => r.json()).then(setConfig).catch(() => {})
  }, [])

  useEffect(() => {
    fetchContent()
      .then((data) => {
        const base = emptyContent()
        const next = {
          profile: { ...base.profile, ...(data.profile || {}) },
          experience: data.experience?.length ? data.experience : base.experience,
        }
        setContent(next)
        setSaved(JSON.stringify(next))
      })
      .catch((err) => setStatus({ type: 'error', text: `Gagal memuat data: ${err.message}` }))
  }, [])

  const save = async (next = content, message = 'Tersimpan. Situs akan menampilkan perubahan dalam ±1 menit.') => {
    setStatus({ type: 'busy', text: 'Menyimpan…' })
    try {
      const cleaned = {
        ...next,
        experience: next.experience.map((e) => ({ ...e, points: e.points.map((p) => p.trim()).filter(Boolean) })),
      }
      const result = await api('/api/content', { method: 'PUT', token, body: JSON.stringify(cleaned) })
      const merged = { profile: result.profile, experience: result.experience }
      setContent(merged)
      setSaved(JSON.stringify(merged))
      setStatus({ type: 'ok', text: message })
    } catch (err) {
      if (err.status === 401) return onLogout('Sesi habis, silakan login ulang.')
      setStatus({ type: 'error', text: err.message })
    }
  }

  if (!content) {
    return <p className="muted admin-loading">{status.text || 'Memuat…'}</p>
  }

  const dirty = saved !== JSON.stringify(content)
  const expired = () => onLogout('Sesi habis, silakan login ulang.')

  return (
    <div className="admin-grid">
      {config && !config.blob ? (
        <div className="panel panel-wide notice">
          <strong>Upload belum bisa dipakai.</strong>
          <span>
            Blob store belum terhubung ke project. Di Vercel buka <b>Storage → Create → Blob</b>, hubungkan ke
            project ini (centang Production &amp; Preview), lalu <b>Deployments → Redeploy</b>. Blob gratis di plan Hobby.
          </span>
        </div>
      ) : null}
      <FileCard
        title="Foto profil"
        hint="JPG, PNG, atau WebP. Maks 5 MB."
        accept="image/jpeg,image/png,image/webp"
        kind="photo"
        token={token}
        onAuthError={expired}
        onUploaded={(blob) => save({ ...content, profile: { ...content.profile, photoUrl: blob.url } }, 'Foto profil diperbarui.')}
      >
        <div className="photo-preview">
          <img src={content.profile.photoUrl || FALLBACK.profile.photoUrl} alt="Foto profil saat ini" />
          {!content.profile.photoUrl ? <span className="muted small">Masih memakai foto bawaan</span> : null}
        </div>
      </FileCard>

      <FileCard
        title="Curriculum vitae"
        hint="PDF. Maks 10 MB."
        accept="application/pdf"
        kind="cv"
        token={token}
        onAuthError={expired}
        onUploaded={(blob, file) =>
          save({ ...content, profile: { ...content.profile, cvUrl: blob.url, cvName: file.name } }, 'CV diperbarui.')
        }
      >
        {content.profile.cvUrl ? (
          <div className="cv-row">
            <a className="link" href={content.profile.cvUrl} target="_blank" rel="noreferrer">
              {content.profile.cvName || 'cv.pdf'} <ExternalLink size={13} />
            </a>
            <button
              className="icon-btn danger"
              aria-label="Hapus CV"
              onClick={() => confirm('Hapus CV dari situs?') && save({ ...content, profile: { ...content.profile, cvUrl: '', cvName: '' } }, 'CV dihapus.')}
            >
              <Trash2 size={15} />
            </button>
          </div>
        ) : (
          <p className="muted small">Belum ada CV. Tombol "Download CV" di situs disembunyikan sampai kamu mengunggah satu.</p>
        )}
      </FileCard>

      <FileCard
        title="Favicon"
        hint="PNG persegi (512×512 ideal), SVG, atau ICO. Maks 1 MB."
        accept="image/png,image/svg+xml,image/x-icon,.ico"
        kind="favicon"
        token={token}
        onAuthError={expired}
        onUploaded={(blob) => save({ ...content, profile: { ...content.profile, faviconUrl: blob.url } }, 'Favicon diperbarui.')}
      >
        <div className="favicon-preview">
          <img src={content.profile.faviconUrl || '/favicon.svg'} alt="Favicon saat ini" />
          <span className="muted small">
            {content.profile.faviconUrl ? 'Favicon custom' : 'Masih memakai favicon bawaan'}
          </span>
          {content.profile.faviconUrl ? (
            <button
              className="icon-btn danger"
              aria-label="Kembalikan favicon bawaan"
              onClick={() => save({ ...content, profile: { ...content.profile, faviconUrl: '' } }, 'Favicon dikembalikan ke bawaan.')}
            >
              <Trash2 size={15} />
            </button>
          ) : null}
        </div>
      </FileCard>

      <ExperienceEditor items={content.experience} onChange={(experience) => setContent((c) => ({ ...c, experience }))} />

      <div className="savebar">
        <span className={`status status-${status.type}`}>{dirty && status.type !== 'busy' ? 'Ada perubahan yang belum disimpan' : status.text}</span>
        <button className="btn btn-primary" onClick={() => save()} disabled={!dirty || status.type === 'busy'}>
          Simpan perubahan
        </button>
      </div>
    </div>
  )
}

export default function Admin() {
  const [theme, toggleTheme] = useTheme()
  const [token, setToken] = useState(() => sessionStorage.getItem(TOKEN_KEY))
  const [notice, setNotice] = useState('')

  useEffect(() => {
    document.title = 'Dashboard — Portfolio'
  }, [])

  const logout = (message = '') => {
    sessionStorage.removeItem(TOKEN_KEY)
    setToken(null)
    setNotice(message)
  }

  return (
    <div className="admin">
      <header className="header is-scrolled">
        <div className="wrap header-inner">
          <a href="/" className="wordmark">Dashboard</a>
          <nav className="nav admin-nav">
            <a href="/" target="_blank" rel="noreferrer">Lihat situs <ExternalLink size={13} /></a>
            {token ? (
              <button className="link" onClick={() => logout()}><LogOut size={14} /> Keluar</button>
            ) : null}
          </nav>
          <button className="icon-btn" onClick={toggleTheme} aria-label="Ganti tema">
            {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
          </button>
        </div>
      </header>
      <main className="wrap admin-main">
        {notice && !token ? <p className="error">{notice}</p> : null}
        {token ? <Dashboard token={token} onLogout={logout} /> : <Login onLogin={(t) => { setNotice(''); setToken(t) }} />}
      </main>
    </div>
  )
}
