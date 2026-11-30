import { useState } from 'react'
import { LOCAL_KEYS } from '../services/DemoCloudAdapter.js'
import { Icon } from './Icons.jsx'

/** Banner panduan install PWA (native prompt atau panduan manual iOS). */
export function InstallBanner({ pwa }) {
  const [ditutup, setDitutup] = useState(() => {
    try {
      return localStorage.getItem(LOCAL_KEYS.installDismissed) === '1'
    } catch {
      return false
    }
  })

  if (ditutup || pwa.isInstalled || (!pwa.isInstallable && !pwa.butuhPanduanManual)) return null

  const tutup = () => {
    try {
      localStorage.setItem(LOCAL_KEYS.installDismissed, '1')
    } catch {
      // Abaikan jika penyimpanan penuh.
    }
    setDitutup(true)
  }

  return (
    <div className="panel relative mb-5 overflow-hidden border-brand-400/25 bg-gradient-to-r from-brand-600/20 to-sky-500/10 p-4 sm:p-5">
      <div className="flex items-start gap-3">
        <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-500/25 text-brand-300">
          <Icon name="install" className="h-5 w-5" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="font-bold text-white">Pasang di layar utama</p>
          <p className="mt-1 text-sm leading-relaxed text-slate-300">
            {pwa.butuhPanduanManual
              ? 'Di iPhone/iPad: ketuk tombol Bagikan, lalu pilih “Tambahkan ke Layar Utama”.'
              : 'Pasang aplikasi ini agar bisa dibuka seperti aplikasi native, lengkap dengan dukungan offline.'}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {pwa.isInstallable && (
              <button type="button" className="tombol-utama !py-2" onClick={pwa.install}>
                <Icon name="install" className="h-4 w-4" /> Instal sekarang
              </button>
            )}
            <button type="button" className="tombol-halus !py-2" onClick={tutup}>
              Nanti saja
            </button>
          </div>
        </div>
        <button type="button" onClick={tutup} className="rounded-lg p-1 text-slate-400 hover:bg-white/10" title="Tutup">
          <Icon name="close" className="h-4 w-4" />
        </button>
      </div>
    </div>
  )
}
