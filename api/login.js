import { checkPassword, issueToken } from './_lib.js'

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })
  if (!process.env.ADMIN_PASSWORD) {
    return res.status(500).json({ error: 'ADMIN_PASSWORD belum di-set di Vercel' })
  }
  // jeda kecil supaya brute force lebih lambat
  await new Promise((r) => setTimeout(r, 400))
  if (!checkPassword(req.body?.password)) {
    return res.status(401).json({ error: 'Password salah' })
  }
  return res.status(200).json({ token: issueToken() })
}
