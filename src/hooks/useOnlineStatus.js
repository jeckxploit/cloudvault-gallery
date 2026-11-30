import { useEffect, useState } from 'react'

/** Memantau status koneksi browser secara real-time. */
export function useOnlineStatus() {
  const [online, setOnline] = useState(() =>
    typeof navigator === 'undefined' ? true : navigator.onLine
  )

  useEffect(() => {
    const saatOnline = () => setOnline(true)
    const saatOffline = () => setOnline(false)
    window.addEventListener('online', saatOnline)
    window.addEventListener('offline', saatOffline)
    return () => {
      window.removeEventListener('online', saatOnline)
      window.removeEventListener('offline', saatOffline)
    }
  }, [])

  return online
}
