import test from 'node:test'
import assert from 'node:assert/strict'
import { formatBytes, formatDate } from '../src/utils/format.js'
import { daftarFilter, filterFoto } from '../src/utils/gallery.js'
import { buatGambarContoh, buatSnapshotDemoUtama } from '../src/data/seed.js'

test('formatBytes memakai satuan Indonesia', () => {
  assert.equal(formatBytes(0), '0 B')
  assert.equal(formatBytes(512), '512 B')
  assert.equal(formatBytes(2048), '2 KB')
  assert.equal(formatBytes(5 * 1024 * 1024), '5 MB')
})

test('formatDate memakai locale id-ID', () => {
  assert.equal(formatDate('2025-01-02T00:00:00.000Z').includes('Januari 2025'), true)
})

test('daftarFilter memuat filter bawaan dan album pengguna', () => {
  const daftar = daftarFilter([{ id: 'custom', nama: 'Liburan' }])
  assert.deepEqual(daftar.map((item) => item.id), ['all', 'favorites', 'custom'])
})

test('filterFoto menyaring album, teks, dan urutan', () => {
  const data = {
    photos: [
      { id: '1', title: 'Pantai', note: 'Liburan', fileName: 'a.jpg', albumId: 'perjalanan', createdAt: '2025-01-01', favorite: false },
      { id: '2', title: 'Kucing', note: 'Rumah', fileName: 'b.jpg', albumId: 'kenangan', createdAt: '2025-03-01', favorite: true },
      { id: '3', title: 'Pantai Lagi', note: 'Catatan khusus', fileName: 'c.jpg', albumId: 'perjalanan', createdAt: '2025-02-01', favorite: false }
    ],
    albums: [
      { id: 'perjalanan', nama: 'Perjalanan' },
      { id: 'kenangan', nama: 'Kenangan' }
    ]
  }
  assert.deepEqual(filterFoto(data, { filter: 'favorites' }).map((f) => f.id), ['2'])
  assert.deepEqual(filterFoto(data, { filter: 'perjalanan', sort: 'oldest' }).map((f) => f.id), ['1', '3'])
  assert.deepEqual(filterFoto(data, { filter: 'all', sort: 'newest' }).map((f) => f.id), ['2', '3', '1'])
  assert.deepEqual(filterFoto(data, { filter: 'all', query: 'khusus' }).map((f) => f.id), ['3'])
  // Pencarian memakai nama album; urutan default tetap Terbaru.
  assert.deepEqual(filterFoto(data, { filter: 'all', query: 'perjalanan' }).map((f) => f.id), ['3', '1'])
})

test('data contoh valid dan bisa dipakai offline', () => {
  const snapshot = buatSnapshotDemoUtama()
  assert.equal(snapshot.photos.length, 12)
  assert.equal(snapshot.albums.length, 3)
  assert.equal(snapshot.photos.every((foto) => foto.src.startsWith('data:image/svg+xml')), true)
  const gambar = buatGambarContoh({ judul: 'Sore & Pagi', dari: '#000000', ke: '#ffffff', aksen: '#ff0000' })
  assert.equal(gambar.includes('Sore'), true)
  assert.equal(gambar.startsWith('data:image/svg+xml;charset=UTF-8,'), true)
})
