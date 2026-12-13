import { useEffect, useState } from 'react'
import { DEFAULT_EXPERIENCE } from '../data'
import fallbackPhoto from '../assets/profil.jpg'

export const FALLBACK = {
  profile: { photoUrl: fallbackPhoto, cvUrl: '', cvName: '', faviconUrl: '' },
  experience: DEFAULT_EXPERIENCE,
}

export function mergeContent(remote) {
  const profile = remote?.profile ?? {}
  return {
    profile: {
      photoUrl: profile.photoUrl || FALLBACK.profile.photoUrl,
      cvUrl: profile.cvUrl || '',
      cvName: profile.cvName || '',
      faviconUrl: profile.faviconUrl || '',
    },
    experience: remote?.experience?.length ? remote.experience : FALLBACK.experience,
    updatedAt: remote?.updatedAt ?? null,
  }
}

export async function fetchContent() {
  const res = await fetch('/api/content', { cache: 'no-store' })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  const type = res.headers.get('content-type') || ''
  // `vite dev` tanpa `vercel dev` mengembalikan index.html, bukan JSON
  if (!type.includes('application/json')) throw new Error('API tidak tersedia')
  return res.json()
}

export function setFavicon(href) {
  let link = document.querySelector("link[rel='icon']")
  if (!link) {
    link = document.createElement('link')
    link.rel = 'icon'
    document.head.appendChild(link)
  }
  link.removeAttribute('type')
  link.href = href
}

export function useContent() {
  const [content, setContent] = useState(FALLBACK)
  useEffect(() => {
    let alive = true
    fetchContent()
      .then((data) => {
        if (!alive) return
        const merged = mergeContent(data)
        setContent(merged)
        if (merged.profile.faviconUrl) setFavicon(merged.profile.faviconUrl)
      })
      .catch(() => {})
    return () => { alive = false }
  }, [])
  return content
}
