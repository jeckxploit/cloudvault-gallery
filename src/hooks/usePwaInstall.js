import { useEffect, useState } from 'react'

/**
 * Mengelola prompt install PWA.
 * Chrome/Edge memicu `beforeinstallprompt`; iOS/Safari tidak, jadi UI perlu
 * menampilkan panduan manual (tombol Bagikan → Tambahkan ke Layar Utama).
 */
export function usePwaInstall() {
  const [acaraInstall, setAcaraInstall] = useState(null)
  const [terinstal, setTerinstal] = useState(() => {
    if (typeof window === 'undefined') return false
    return (
      window.matchMedia('(display-mode: standalone)').matches ||
      window.navigator.standalone === true
    )
  })

  useEffect(() => {
    const tangkapPrompt = (acara) => {
      // Mencegah prompt default agar bisa dipicu dari tombol di UI kita.
      acara.preventDefault()
      setAcaraInstall(acara)
    }
    const saatTerinstal = () => {
      setTerinstal(true)
      setAcaraInstall(null)
    }
    window.addEventListener('beforeinstallprompt', tangkapPrompt)
    window.addEventListener('appinstalled', saatTerinstal)
    return () => {
      window.removeEventListener('beforeinstallprompt', tangkapPrompt)
      window.removeEventListener('appinstalled', saatTerinstal)
    }
  }, [])

  const perangkatApple =
    typeof navigator !== 'undefined' && /iphone|ipad|ipod/i.test(navigator.userAgent)

  const install = async () => {
    if (!acaraInstall) return false
    await acaraInstall.prompt()
    const pilihan = await acaraInstall.userChoice
    if (pilihan.outcome === 'accepted') setTerinstal(true)
    setAcaraInstall(null)
    return pilihan.outcome === 'accepted'
  }

  return {
    isInstallable: Boolean(acaraInstall) && !terinstal,
    isInstalled: terinstal,
    butuhPanduanManual: perangkatApple && !terinstal,
    install
  }
}
