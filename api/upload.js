import { handleUpload } from '@vercel/blob/client'
import { isAuthed } from './_lib.js'

const RULES = {
  photo: { types: ['image/jpeg', 'image/png', 'image/webp'], max: 5 * 1024 * 1024 },
  cv: { types: ['application/pdf'], max: 10 * 1024 * 1024 },
  favicon: {
    types: ['image/png', 'image/svg+xml', 'image/x-icon', 'image/vnd.microsoft.icon'],
    max: 1024 * 1024,
  },
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })

  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    return res.status(500).json({
      error: 'BLOB_READ_WRITE_TOKEN belum ada. Hubungkan Blob store ke project lalu redeploy.',
    })
  }
  if (!isAuthed(req)) {
    return res.status(401).json({ error: 'Sesi habis, login ulang' })
  }

  try {
    const result = await handleUpload({
      body: req.body,
      request: req,
      onBeforeGenerateToken: async (pathname, clientPayload) => {
        const rule = RULES[clientPayload]
        if (!rule) throw new Error('Jenis file tidak dikenal')
        if (!pathname.startsWith(`${clientPayload}/`)) throw new Error('Path tidak valid')
        return {
          allowedContentTypes: rule.types,
          maximumSizeInBytes: rule.max,
          addRandomSuffix: true,
        }
      },
    })
    return res.status(200).json(result)
  } catch (err) {
    console.error(err)
    return res.status(400).json({ error: err.message })
  }
}
