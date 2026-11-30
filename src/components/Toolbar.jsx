import { daftarFilter } from '../utils/gallery.js'
import { Icon } from './Icons.jsx'

export function Toolbar({
  albums,
  photos,
  filter,
  onFilter,
  query,
  onQuery,
  sort,
  onSort,
  onUpload,
  onBuatAlbum
}) {
  const pilihan = daftarFilter(albums)
  const hitung = (id) => {
    if (id === 'all') return photos.length
    if (id === 'favorites') return photos.filter((foto) => foto.favorite).length
    return photos.filter((foto) => foto.albumId === id).length
  }

  return (
    <section className="mb-5">
      <div className="flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <Icon name="search" className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-500" />
          <input
            type="search"
            value={query}
            onChange={(event) => onQuery(event.target.value)}
            placeholder="Cari judul, catatan, nama file, atau album…"
            className="input !pl-9"
            aria-label="Cari foto"
          />
        </div>
        <div className="flex gap-2">
          <label className="relative flex-1 sm:flex-none">
            <Icon name="sort" className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-500" />
            <select
              value={sort}
              onChange={(event) => onSort(event.target.value)}
              className="input !pl-9 sm:w-40"
              aria-label="Urutkan foto"
            >
              <option value="newest">Terbaru</option>
              <option value="oldest">Terlama</option>
            </select>
          </label>
          <button type="button" onClick={onBuatAlbum} className="tombol-sekunder shrink-0" title="Buat album baru">
            <Icon name="plus" className="h-4 w-4" />
            <span className="hidden sm:inline">Album</span>
          </button>
          <button type="button" onClick={onUpload} className="tombol-utama shrink-0">
            <Icon name="cloudUp" className="h-4 w-4" />
            <span>Unggah</span>
          </button>
        </div>
      </div>

      <div className="-mx-3 mt-4 flex gap-2 overflow-x-auto px-3 pb-2 sm:mx-0 sm:px-0" role="tablist" aria-label="Filter album">
        {pilihan.map((album) => {
          const aktif = filter === album.id
          return (
            <button
              key={album.id}
              type="button"
              role="tab"
              aria-selected={aktif}
              onClick={() => onFilter(album.id)}
              className={`flex shrink-0 items-center gap-2 rounded-full border px-3 py-2 text-xs font-semibold transition ${
                aktif
                  ? 'border-brand-400/60 bg-brand-600/30 text-white shadow-glow'
                  : 'border-white/10 bg-white/5 text-slate-300 hover:bg-white/10'
              }`}
            >
              <span style={{ color: album.warna }}>{album.emoji}</span>
              {album.nama}
              <span className={`rounded-full px-1.5 py-0.5 text-[10px] ${aktif ? 'bg-white/15' : 'bg-white/10 text-slate-400'}`}>
                {hitung(album.id)}
              </span>
            </button>
          )
        })}
      </div>
    </section>
  )
}
