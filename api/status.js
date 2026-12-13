// Cek konfigurasi tanpa membocorkan nilai rahasia apa pun.
export default function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store')
  return res.status(200).json({
    blob: Boolean(process.env.BLOB_READ_WRITE_TOKEN),
    admin: Boolean(process.env.ADMIN_PASSWORD),
  })
}
