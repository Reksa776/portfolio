import { handleUpload } from '@vercel/blob/client'
import { isAuthed } from './_lib.js'

const RULES = {
  photo: { types: ['image/jpeg', 'image/png', 'image/webp'], max: 5 * 1024 * 1024 },
  cv: { types: ['application/pdf'], max: 10 * 1024 * 1024 },
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })

  const body = req.body
  // Callback "upload selesai" datang dari server Vercel Blob, bukan dari browser admin,
  // jadi hanya permintaan token yang wajib login.
  if (body?.type === 'blob.generate-client-token' && !isAuthed(req)) {
    return res.status(401).json({ error: 'Sesi habis, login ulang' })
  }

  try {
    const result = await handleUpload({
      body,
      request: req,
      onBeforeGenerateToken: async (pathname, clientPayload) => {
        const rule = RULES[clientPayload]
        if (!rule) throw new Error('Jenis file tidak dikenal')
        const folder = clientPayload === 'cv' ? 'cv/' : 'photo/'
        if (!pathname.startsWith(folder)) throw new Error('Path tidak valid')
        return {
          allowedContentTypes: rule.types,
          maximumSizeInBytes: rule.max,
          addRandomSuffix: true,
        }
      },
    })
    return res.status(200).json(result)
  } catch (err) {
    return res.status(400).json({ error: err.message })
  }
}
