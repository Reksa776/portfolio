import { isAuthed, readContent, writeContent, sanitize, deleteBlobQuietly } from './_lib.js'

export default async function handler(req, res) {
  try {
    if (req.method === 'GET') {
      const content = await readContent()
      res.setHeader('Cache-Control', 'public, s-maxage=10, stale-while-revalidate=60')
      return res.status(200).json(content ?? {})
    }

    if (req.method === 'PUT') {
      if (!isAuthed(req)) return res.status(401).json({ error: 'Sesi habis, login ulang' })
      const previous = (await readContent()) ?? {}
      const next = sanitize(req.body)
      await writeContent(next)

      // hapus file lama yang sudah diganti supaya storage tidak numpuk
      const old = previous.profile ?? {}
      if (old.photoUrl && old.photoUrl !== next.profile.photoUrl) await deleteBlobQuietly(old.photoUrl)
      if (old.cvUrl && old.cvUrl !== next.profile.cvUrl) await deleteBlobQuietly(old.cvUrl)
      if (old.faviconUrl && old.faviconUrl !== next.profile.faviconUrl) await deleteBlobQuietly(old.faviconUrl)

      return res.status(200).json(next)
    }

    res.setHeader('Allow', 'GET, PUT')
    return res.status(405).json({ error: 'Method not allowed' })
  } catch (err) {
    console.error(err)
    return res.status(500).json({ error: err.message || 'Server error' })
  }
}
