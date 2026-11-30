/** Logika murni untuk filter/pencarian galeri (mudah diuji). */

export function daftarFilter(albums) {
  return [
    { id: 'all', nama: 'Semua Foto', emoji: '✨', warna: '#a78bfa', sistem: true },
    { id: 'favorites', nama: 'Favorit', emoji: '❤️', warna: '#fb7185', sistem: true },
    ...albums
  ]
}

export function filterFoto({ photos = [], albums = [] }, { filter = 'all', query = '', sort = 'newest' } = {}) {
  const namaAlbum = new Map(albums.map((album) => [album.id, album.nama]))
  let hasil = photos.filter((foto) => {
    if (filter === 'favorites') return Boolean(foto.favorite)
    if (filter === 'all') return true
    return foto.albumId === filter
  })

  const kata = query.trim().toLowerCase()
  if (kata) {
    hasil = hasil.filter((foto) =>
      [foto.title, foto.note, foto.fileName, namaAlbum.get(foto.albumId)]
        .filter(Boolean)
        .some((nilai) => String(nilai).toLowerCase().includes(kata))
    )
  }

  return [...hasil].sort((a, b) => {
    const selisih = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    return sort === 'oldest' ? selisih : -selisih
  })
}
