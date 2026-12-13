import crypto from 'node:crypto'
import { get, put, del } from '@vercel/blob'

const CONTENT_PATH = 'site/content.json'
const TOKEN_TTL_MS = 1000 * 60 * 60 * 12 // 12 jam

function secret() {
  const s = process.env.ADMIN_SECRET || process.env.ADMIN_PASSWORD
  if (!s) throw new Error('ADMIN_PASSWORD belum di-set di environment Vercel')
  return s
}

function sign(payload) {
  return crypto.createHmac('sha256', secret()).update(payload).digest('base64url')
}

function safeEqual(a, b) {
  const ba = Buffer.from(String(a))
  const bb = Buffer.from(String(b))
  return ba.length === bb.length && crypto.timingSafeEqual(ba, bb)
}

export function checkPassword(input) {
  const pw = process.env.ADMIN_PASSWORD
  return Boolean(pw) && typeof input === 'string' && safeEqual(input, pw)
}

export function issueToken() {
  const payload = String(Date.now() + TOKEN_TTL_MS)
  return `${payload}.${sign(payload)}`
}

export function verifyToken(token) {
  if (typeof token !== 'string' || !token.includes('.')) return false
  const [payload, sig] = token.split('.')
  if (!safeEqual(sig, sign(payload))) return false
  return Number(payload) > Date.now()
}

export function isAuthed(req) {
  try {
    const h = req.headers.authorization || ''
    return verifyToken(h.replace(/^Bearer\s+/i, ''))
  } catch {
    return false
  }
}

export async function readContent() {
  try {
    const res = await get(CONTENT_PATH, { access: 'public', useCache: false })
    if (!res || res.statusCode !== 200) return null
    return JSON.parse(await new Response(res.stream).text())
  } catch (err) {
    if (err?.name === 'BlobNotFoundError') return null
    throw err
  }
}

export async function writeContent(content) {
  await put(CONTENT_PATH, JSON.stringify(content), {
    access: 'public',
    contentType: 'application/json',
    addRandomSuffix: false,
    allowOverwrite: true,
    cacheControlMaxAge: 60,
  })
}

export async function deleteBlobQuietly(url) {
  if (typeof url !== 'string' || !url.includes('.blob.vercel-storage.com')) return
  try { await del(url) } catch { /* file lama gagal dihapus: abaikan */ }
}

const str = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '')
const url = (v) => (typeof v === 'string' && /^https:\/\//.test(v) ? v.slice(0, 1000) : '')

export function sanitize(input) {
  const profile = input?.profile ?? {}
  const experience = Array.isArray(input?.experience) ? input.experience.slice(0, 30) : []
  return {
    profile: {
      photoUrl: url(profile.photoUrl),
      cvUrl: url(profile.cvUrl),
      cvName: str(profile.cvName, 120),
      faviconUrl: url(profile.faviconUrl),
    },
    experience: experience
      .map((e) => ({
        id: str(e?.id, 40) || crypto.randomUUID(),
        role: str(e?.role, 120),
        company: str(e?.company, 120),
        period: str(e?.period, 80),
        current: Boolean(e?.current),
        points: (Array.isArray(e?.points) ? e.points : [])
          .map((p) => str(p, 400))
          .filter(Boolean)
          .slice(0, 12),
      }))
      .filter((e) => e.role),
    updatedAt: new Date().toISOString(),
  }
}
