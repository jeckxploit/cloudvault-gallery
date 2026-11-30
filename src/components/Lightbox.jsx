import { useEffect, useState } from 'react'
import { formatBytes, formatDateTime } from '../utils/format.js'
import { Icon } from './Icons.jsx'

/** Modal pratinjau foto ukuran penuh + metadata + aksi. */
export function Lightbox({ foto, posisi, total, namaAlbum, onClose, onPrev, onNext, onFavorit, onHapus, onUnduh }) {
  const [konfirmasiHapus, setKonfirmasiHapus] = useState(false)

  useEffect(() => setKonfirmasiHapus(false), [foto.id])

  useEffect(() => {
    const lama = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const padaTombol = (acara) => {
      if (acara.key === 'Escape') onClose()
      if (acara.key === 'ArrowLeft') onPrev()
      if (acara.key === 'ArrowRight') onNext()
    }
    window.addEventListener('keydown', padaTombol)
    return () => {
      document.body.style.overflow = lama
      window.removeEventListener('keydown', padaTombol)
    }
  }, [onClose, onPrev, onNext])

  const metadata = [
    { label: 'Nama file', nilai: foto.fileName || '—' },
    { label: 'Tanggal', nilai: formatDateTime(foto.createdAt) },
    { label: 'Ukuran asli', nilai: formatBytes(foto.size) },
    { label: 'Album', nilai: namaAlbum || 'Tanpa album' },
    {
      label: 'Status cloud',
      nilai: foto.cloudStatus === 'synced' ? 'Tersimpan di cloud' : 'Menunggu sinkronisasi'
    }
  ]

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-black/95 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label={`Pratinjau ${foto.title}`}>
      <div className="flex items-center gap-3 border-b border-white/10 px-3 py-3 sm:px-6">
        <button type="button" onClick={onClose} className="tombol-halus !px-2" title="Tutup (Esc)">
          <Icon name="close" className="h-5 w-5" />
        </button>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-bold text-white">{foto.title}</p>
          <p className="text-[11px] text-slate-400">{posisi + 1} dari {total} foto</p>
        </div>
        <button type="button" onClick={onPrev} className="tombol-halus !px-2" title="Foto sebelumnya">
          <Icon name="chevronLeft" className="h-5 w-5" />
        </button>
        <button type="button" onClick={onNext} className="tombol-halus !px-2" title="Foto berikutnya">
          <Icon name="chevronRight" className="h-5 w-5" />
        </button>
      </div>

      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        <div className="relative flex min-h-0 flex-1 items-center justify-center p-3 sm:p-6">
          <img src={foto.src} alt={foto.title} className="max-h-full max-w-full rounded-xl object-contain shadow-2xl" />
        </div>

        <aside className="w-full shrink-0 overflow-y-auto border-t border-white/10 bg-ink-950 p-4 sm:p-6 lg:w-96 lg:border-l lg:border-t-0">
          <h3 className="text-base font-bold text-white">Detail foto</h3>
          <dl className="mt-4 space-y-3">
            {metadata.map((item) => (
              <div key={item.label} className="flex items-start justify-between gap-4 border-b border-white/5 pb-3">
                <dt className="text-[11px] uppercase tracking-wide text-slate-500">{item.label}</dt>
                <dd className="max-w-[60%] break-words text-right text-xs font-medium text-slate-200">{item.nilai}</dd>
              </div>
            ))}
          </dl>

          {foto.note && (
            <div className="mt-4 rounded-xl border border-white/10 bg-white/5 p-3">
              <p className="text-[11px] uppercase tracking-wide text-slate-500">Catatan</p>
              <p className="mt-1 text-sm leading-relaxed text-slate-200">{foto.note}</p>
            </div>
          )}

          <div className="mt-5 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => onFavorit(foto.id)}
              className={`tombol-sekunder ${foto.favorite ? '!border-rose-400/40 !text-rose-300' : ''}`}
            >
              <Icon name="heart" className="h-4 w-4" fill={foto.favorite ? 'currentColor' : 'none'} />
              {foto.favorite ? 'Favorit' : 'Sukai'}
            </button>
            <button type="button" onClick={() => onUnduh(foto.id)} className="tombol-sekunder">
              <Icon name="download" className="h-4 w-4" /> Unduh
            </button>
          </div>

          {konfirmasiHapus ? (
            <div className="mt-3 rounded-xl border border-rose-400/30 bg-rose-500/10 p-3">
              <p className="text-xs text-rose-100">Hapus foto ini dari perangkat dan cloud?</p>
              <div className="mt-3 flex gap-2">
                <button
                  type="button"
                  className="tombol flex-1 bg-rose-500 text-white hover:bg-rose-400"
                  onClick={() => onHapus(foto.id)}
                >
                  Ya, hapus
                </button>
                <button type="button" className="tombol-sekunder flex-1" onClick={() => setKonfirmasiHapus(false)}>
                  Batal
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setKonfirmasiHapus(true)}
              className="tombol-sekunder mt-3 w-full !border-rose-400/25 !text-rose-300"
            >
              <Icon name="trash" className="h-4 w-4" /> Hapus foto
            </button>
          )}
        </aside>
      </div>
    </div>
  )
}
