import { formatDate } from '../utils/format.js'
import { Icon } from './Icons.jsx'

export function PhotoCard({ foto, namaAlbum, onBuka, onFavorit }) {
  const tersimpan = foto.cloudStatus === 'synced'
  return (
    <article className="group relative aspect-square overflow-hidden rounded-2xl border border-white/10 bg-ink-800 shadow-card">
      <button
        type="button"
        onClick={() => onBuka(foto.id)}
        className="absolute inset-0 z-0 h-full w-full"
        aria-label={`Buka foto ${foto.title}`}
      >
        <img
          src={foto.src}
          alt={foto.title}
          loading="lazy"
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
      </button>

      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/5 to-black/25" />

      <span
        className={`pointer-events-none absolute left-2 top-2 z-10 inline-flex items-center gap-1 rounded-full border px-2 py-1 text-[10px] font-bold backdrop-blur ${
          tersimpan
            ? 'border-emerald-300/30 bg-emerald-500/25 text-emerald-100'
            : 'border-amber-300/30 bg-amber-500/25 text-amber-100'
        }`}
        title={tersimpan ? 'Tersimpan di cloud' : 'Menunggu sinkronisasi cloud'}
      >
        <Icon name={tersimpan ? 'cloudCheck' : 'cloudUp'} className="h-3 w-3" />
        <span className="hidden sm:inline">{tersimpan ? 'Cloud' : 'Pending'}</span>
      </span>

      <button
        type="button"
        onClick={() => onFavorit(foto.id)}
        className={`absolute right-2 top-2 z-10 grid h-8 w-8 place-items-center rounded-full border backdrop-blur transition hover:scale-110 ${
          foto.favorite
            ? 'border-rose-300/40 bg-rose-500/80 text-white'
            : 'border-white/20 bg-black/40 text-white/80 hover:bg-black/70'
        }`}
        title={foto.favorite ? 'Hapus dari favorit' : 'Tambahkan ke favorit'}
      >
        <Icon name="heart" className="h-4 w-4" fill={foto.favorite ? 'currentColor' : 'none'} />
      </button>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 p-3">
        <p className="truncate text-xs font-bold text-white sm:text-sm">{foto.title}</p>
        <p className="mt-0.5 truncate text-[10px] text-slate-300 sm:text-[11px]">
          {namaAlbum || 'Tanpa album'} · {formatDate(foto.createdAt)}
        </p>
      </div>
    </article>
  )
}
