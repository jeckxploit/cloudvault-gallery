import { useEffect, useState } from 'react'
import { Icon } from './Icons.jsx'

const EMOTI = ['📁', '🧭', '📸', '🌊', '🌸', '🎒', '🏔️', '🎂', '📄', '🐾', '🌙', '🎨']
const WARNA = ['#8b5cf6', '#38bdf8', '#34d399', '#fbbf24', '#fb7185', '#f472b6', '#a3e635', '#f97316']

export function CreateAlbumModal({ onClose, onBuat, onSelesai }) {
  const [nama, setNama] = useState('')
  const [emoji, setEmoji] = useState('📁')
  const [warna, setWarna] = useState(WARNA[0])
  const [menyimpan, setMenyimpan] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const padaTombol = (acara) => {
      if (acara.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', padaTombol)
    return () => window.removeEventListener('keydown', padaTombol)
  }, [onClose])

  const simpan = async (acara) => {
    acara.preventDefault()
    if (!nama.trim() || menyimpan) return
    setError('')
    setMenyimpan(true)
    try {
      const album = await onBuat({ nama, emoji, warna })
      onSelesai(album)
      onClose()
    } catch (kesalahan) {
      setError(kesalahan.message || 'Gagal membuat album.')
      setMenyimpan(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label="Buat album baru">
      <form onSubmit={simpan} className="panel w-full max-w-md p-6">
        <div className="flex items-start gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-brand-500/20 text-brand-300">
            <Icon name="album" className="h-5 w-5" />
          </div>
          <div className="flex-1">
            <h2 className="text-lg font-extrabold text-white">Buat album baru</h2>
            <p className="text-xs text-slate-400">Kelompokkan foto sesuai seuasana.</p>
          </div>
          <button type="button" onClick={onClose} className="tombol-halus !px-2" title="Tutup">
            <Icon name="close" className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5">
          <label className="label" htmlFor="nama-album">Nama album</label>
          <input
            id="nama-album"
            autoFocus
            className="input"
            value={nama}
            onChange={(event) => setNama(event.target.value)}
            placeholder="Misalnya: Liburan Lebaran"
            maxLength={40}
          />
        </div>

        <div className="mt-4">
          <p className="label">Ikon</p>
          <div className="flex flex-wrap gap-2">
            {EMOTI.map((pilihan) => (
              <button
                key={pilihan}
                type="button"
                onClick={() => setEmoji(pilihan)}
                className={`grid h-9 w-9 place-items-center rounded-lg border text-lg transition ${
                  emoji === pilihan ? 'border-brand-400 bg-brand-500/25' : 'border-white/10 bg-white/5 hover:bg-white/10'
                }`}
              >
                {pilihan}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4">
          <p className="label">Warna</p>
          <div className="flex flex-wrap gap-2">
            {WARNA.map((pilihan) => (
              <button
                key={pilihan}
                type="button"
                onClick={() => setWarna(pilihan)}
                style={{ backgroundColor: pilihan }}
                className={`h-8 w-8 rounded-full border-2 transition ${warna === pilihan ? 'scale-110 border-white' : 'border-transparent'}`}
                title={pilihan}
              />
            ))}
          </div>
        </div>

        <div className="mt-5 flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 p-3">
          <span className="text-2xl">{emoji}</span>
          <span className="text-sm font-semibold text-white">{nama.trim() || 'Nama album'}</span>
        </div>

        {error && (
          <p className="mt-3 rounded-lg border border-rose-400/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-200">{error}</p>
        )}

        <div className="mt-6 flex justify-end gap-2">
          <button type="button" onClick={onClose} disabled={menyimpan} className="tombol-sekunder">Batal</button>
          <button type="submit" disabled={!nama.trim() || menyimpan} className="tombol-utama">
            <Icon name={menyimpan ? 'refresh' : 'plus'} className={`h-4 w-4 ${menyimpan ? 'animate-spin' : ''}`} />
            {menyimpan ? 'Menyimpan…' : 'Buat Album'}
          </button>
        </div>
      </form>
    </div>
  )
}
