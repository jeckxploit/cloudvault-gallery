import { Icon } from './Icons.jsx'
import { PhotoCard } from './PhotoCard.jsx'

export function PhotoGrid({ photos, albums, onBuka, onFavorit, onUpload, onResetFilter }) {
  const namaAlbum = (id) => albums.find((album) => album.id === id)?.nama
  const kosong = photos.length === 0

  if (kosong) {
    return (
      <div className="panel flex flex-col items-center px-6 py-16 text-center">
        <div className="grid h-16 w-16 place-items-center rounded-2xl bg-brand-500/15 text-brand-300">
          <Icon name="image" className="h-7 w-7" />
        </div>
        <h3 className="mt-4 text-lg font-bold text-white">Belum ada foto di sini</h3>
        <p className="mt-1 max-w-sm text-sm text-slate-400">
          Coba kata kunci lain, ganti album, atau unggah foto baru untuk mengisi galeri.
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          <button type="button" className="tombol-utama" onClick={onUpload}>
            <Icon name="plus" className="h-4 w-4" /> Unggah foto
          </button>
          <button type="button" className="tombol-sekunder" onClick={onResetFilter}>
            <Icon name="grid" className="h-4 w-4" /> Lihat semua
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
      {photos.map((foto) => (
        <PhotoCard
          key={foto.id}
          foto={foto}
          namaAlbum={namaAlbum(foto.albumId)}
          onBuka={onBuka}
          onFavorit={onFavorit}
        />
      ))}
    </div>
  )
}
