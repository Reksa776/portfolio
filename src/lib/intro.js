import { useEffect, useState } from 'react'

// true setelah loader di index.html selesai (atau langsung, kalau loader dilewati)
export function useIntroDone() {
  const [done, setDone] = useState(() => Boolean(window.__introDone))
  useEffect(() => {
    if (done) return
    const on = () => setDone(true)
    window.addEventListener('intro:done', on)
    return () => window.removeEventListener('intro:done', on)
  }, [done])
  return done
}
