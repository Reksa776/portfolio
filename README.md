# Portfolio — M. Reksa Maulidan

React + Vite, di-deploy ke Vercel. Halaman publik di `/`, dashboard admin di `/admin`.

## Dashboard `/admin`

Bisa ganti **foto profil**, **upload CV (PDF)**, dan **tambah/edit/hapus/urutkan pengalaman kerja**.
Semua tersimpan di **Vercel Blob** lewat serverless function di folder `api/`:

| Endpoint            | Fungsi                                                        |
| ------------------- | ------------------------------------------------------------- |
| `POST /api/login`   | Cek `ADMIN_PASSWORD`, balikin token (berlaku 12 jam)          |
| `GET /api/content`  | Data publik: foto, CV, pengalaman (`site/content.json`)       |
| `PUT /api/content`  | Simpan data (butuh token). File lama yang diganti ikut dihapus |
| `POST /api/upload`  | Token upload langsung dari browser ke Blob (butuh token)      |

File di-upload langsung dari browser ke Blob, jadi tidak kena batas body 4,5 MB serverless function.
Kalau data belum pernah disimpan, situs pakai isi bawaan di `src/data.js`.

## Setup di Vercel (sekali saja)

1. Vercel → project → **Storage** → **Create** → **Blob** (akses *public*) → hubungkan ke project ini.
   Ini otomatis menambah env `BLOB_READ_WRITE_TOKEN`.
2. **Settings → Environment Variables**, tambahkan:
   - `ADMIN_PASSWORD` — password untuk masuk `/admin` (pakai yang panjang).
   - `ADMIN_SECRET` *(opsional)* — string acak untuk menandatangani token. Kalau kosong, pakai `ADMIN_PASSWORD`.
3. Redeploy.

## Development

```bash
npm install
npm run dev        # hanya frontend; API tidak jalan, situs pakai data bawaan
vercel env pull    # ambil env dari Vercel
vercel dev         # frontend + API, untuk ngetes dashboard
```

Konten statis lain (proyek, sertifikat, toolkit, sosial media) ada di `src/data.js`.
Buku tamu tetap pakai Firestore (`src/firebase.js`), form kontak pakai EmailJS.
