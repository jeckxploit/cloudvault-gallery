import { useEffect, useMemo, useRef, useState } from 'react'
import { formatBytes } from '../utils/format.js'
import { Icon } from './Icons.jsx'

const BATAS_UKURAN = 12 * 1024 * 1024

/** Modal unggah multi-file dengan pratinjau dan simulasi kompresi/upload. */
export function UploadModal({ albums, defaultAlbum, onClose, onUpload, onSelesai }) {
  const [files, setFiles] = useState([])
  const [judul, setJudul] = useState('')
  const [catatan, setCatatan] = useState('')
  const [albumId, setAlbumId] = useState(defaultAlbum || '')
  const [proses, setProses] = useState(false)
  const [progres, setProgres] = useState(0)
  const [labelProgres, setLabelProgres] = useState('')
  const [error, setError] = useState('')
  const [seret, setSeret] = useState(false)
  const inputRef = useRef(null)

  const pratinjau = useMemo(() => files.map((file) => ({ file, url: URL.createObjectURL(file) })), [files])

  useEffect(() => {
    return () => pratinjau.forEach(({ url }) => URL.revokeObjectURL(url))
  }, [pratinjau])

  useEffect(() => {
    const padaTombol = (acara) => {
      if (acara.key === 'Escape' && !proses) onClose()
    }
    window.addEventListener('keydown', padaTombol)
    return () => window.removeEventListener('keydown', padaTombol)
  }, [onClose, proses])

  const tambahBerkas = (daftar) => {
    const gambar = Array.from(daftar || []).filter((file) => file.type.startsWith('image/'))
    const ditolak = Array.from(daftar || []).length - gambar.length
    const tua = gambar.filter((file) => file.size > BATAS_UKURAN)
    const valid = gambar.filter((file) => file.size <= BATAS_UKURAN)
    setFiles((sebelumnya) => {
      const kunci = new Set(sebelumnya.map((file) => `${file.name}-${file.size}-${file.lastModified}`))
      const baru = valid.filter((file) => !kunci.has(`${file.name}-${file.size}-${file.lastModified}`))
      return [...sebelumnya, ...baru]
    })
    setError(
      ditolak || tua.length
        ? `${ditolak ? `${ditolak} berkas bukan gambar. ` : ''}${tua.length ? `${tua.length} gambar melebihi 12 MB dan dilewati.` : ''}`
        : ''
    )
  }

  const unggah = async (acara) => {
    acara.preventDefault()
    if (files.length === 0) {
      setError('Pilih minimal satu foto terlebih dahulu.')
      return
    }
    setError('')
    setProses(true)
    setProgres(2)
    setLabelProgres('Menyiapkan berkas')
    try {
      const jumlah = await onUpload(
        { files, judul, catatan, albumId },
        (persen, label) => {
          setProgres(persen)
          setLabelProgres(label)
        }
      )
      onSelesai(jumlah)
      onClose()
    } catch (kesalahan) {
      setError(kesalahan.message || 'Gagal mengunggah foto.')
      setProses(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/80 backdrop-blur-sm sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-label="Unggah foto">
      <form
        onSubmit={unggah}
        className="panel max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-b-none p-5 sm:rounded-2xl sm:p-6"
      >
        <div className="flex items-start gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-brand-500/20 text-brand-300">
            <Icon name="cloudUp" className="h-5 w-5" />
          </div>
          <div className="flex-1">
            <h2 className="text-lg font-extrabold text-white">Unggah foto</h2>
            <p className="text-xs text-slate-400">Foto akan dikompresi lalu disimpan ke cloud secara otomatis.</p>
          </div>
          <button type="button" onClick={onClose} disabled={proses} className="tombol-halus !px-2" title="Tutup">
            <Icon name="close" className="h-5 w-5" />
          </button>
        </div>

        <div
          onDragOver={(acara) => {
            acara.preventDefault()
            setSeret(true)
          }}
          onDragLeave={() => setSeret(false)}
          onDrop={(acara) => {
            acara.preventDefault()
            setSeret(false)
            tambahBerkas(acara.dataTransfer.files)
          }}
          onClick={() => !proses && inputRef.current?.click()}
          className={`mt-5 cursor-pointer rounded-2xl border-2 border-dashed p-7 text-center transition ${
            seret ? 'border-brand-400 bg-brand-500/10' : 'border-white/15 bg-white/5 hover:border-brand-400/50'
          }`}
        >
          <Icon name="image" className="mx-auto h-8 w-8 text-brand-300" />
          <p className="mt-2 text-sm font-semibold text-white">Tarik foto ke sini atau ketuk untuk memilih</p>
          <p className="mt-1 text-[11px] text-slate-400">Mendukung banyak file gambar, maksimal 12 MB per file.</p>
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={(acara) => {
              tambahBerkas(acara.target.files)
              acara.target.value = ''
            }}
          />
        </div>

        {pratinjau.length > 0 && (
          <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-4">
            {pratinjau.map(({ file, url }, indeks) => (
              <div key={`${file.name}-${indeks}`} className="group relative aspect-square overflow-hidden rounded-xl border border-white/10">
                <img src={url} alt={file.name} className="h-full w-full object-cover" />
                <button
                  type="button"
                  disabled={proses}
                  onClick={() => setFiles((daftar) => daftar.filter((_, i) => i !== indeks))}
                  className="absolute right-1 top-1 grid h-6 w-6 place-items-center rounded-full bg-black/70 text-white opacity-0 transition group-hover:opacity-100 focus:opacity-100"
                  title="Hapus dari daftar"
                >
                  <Icon name="close" className="h-3.5 w-3.5" />
                </button>
                <span className="absolute inset-x-0 bottom-0 truncate bg-black/70 px-1.5 py-1 text-[9px] text-slate-200">
                  {file.name} · {formatBytes(file.size)}
                </span>
              </div>
            ))}
          </div>
        )}

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="label" htmlFor="judul-foto">Judul (opsional)</label>
            <input
              id="judul-foto"
              className="input"
              value={judul}
              onChange={(event) => setJudul(event.target.value)}
              placeholder=" Kosongkan untuk memakai nama file"
              disabled={proses}
            />
          </div>
          <div className="sm:col-span-2">
            <label className="label" htmlFor="catatan-foto">Catatan</label>
            <textarea
              id="catatan-foto"
              rows={2}
              className="input resize-none"
              value={catatan}
              onChange={(event) => setCatatan(event.target.value)}
              placeholder="Kenangan apa di balik foto ini?"
              disabled={proses}
            />
          </div>
          <div className="sm:col-span-2">
            <label className="label" htmlFor="album-foto">Album</label>
            <select id="album-foto" className="input" value={albumId} onChange={(event) => setAlbumId(event.target.value)} disabled={proses}>
              <option value="">Tanpa album</option>
              {albums.map((album) => (
                <option key={album.id} value={album.id}>
                  {album.emoji} {album.nama}
                </option>
              ))}
            </select>
          </div>
        </div>

        {error && <p className="mt-3 rounded-lg border border-rose-400/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-200">{error}</p>}

        {proses && (
          <div className="mt-4">
            <div className="mb-1.5 flex justify-between text-[11px] text-slate-300">
              <span>{labelProgres}</span>
              <span>{progres}%</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-white/10">
              <div className="h-full rounded-full bg-gradient-to-r from-brand-500 to-sky-400 transition-all duration-200" style={{ width: `${progres}%` }} />
            </div>
          </div>
        )}

        <div className="mt-6 flex justify-end gap-2">
          <button type="button" onClick={onClose} disabled={proses} className="tombol-sekunder">Batal</button>
          <button type="submit" disabled={proses || files.length === 0} className="tombol-utama">
            <Icon name={proses ? 'refresh' : 'cloudUp'} className={`h-4 w-4 ${proses ? 'animate-spin' : ''}`} />
            {proses ? 'Mengunggah…' : `Unggah ${files.length || ''} Foto`}
          </button>
        </div>
      </form>
    </div>
  )
}
