/** Utilitas format tanggal/ukuran — semuanya memakai locale Indonesia. */

export function formatBytes(bytes = 0) {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B'
  const satuan = ['B', 'KB', 'MB', 'GB']
  const indeks = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), satuan.length - 1)
  const nilai = bytes / 1024 ** indeks
  const angka = nilai >= 100 || indeks === 0 ? Math.round(nilai) : nilai.toFixed(1).replace('.0', '')
  return `${angka} ${satuan[indeks]}`
}

export function formatDate(iso) {
  if (!iso) return '—'
  const tanggal = new Date(iso)
  if (Number.isNaN(tanggal.getTime())) return '—'
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  }).format(tanggal)
}

export function formatDateTime(iso) {
  if (!iso) return '—'
  const tanggal = new Date(iso)
  if (Number.isNaN(tanggal.getTime())) return '—'
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }).format(tanggal)
}

export function formatRelative(iso, sekarang = Date.now()) {
  if (!iso) return '—'
  const waktu = new Date(iso).getTime()
  if (Number.isNaN(waktu)) return '—'
  const detik = Math.round((waktu - sekarang) / 1000)
  const rtf = new Intl.RelativeTimeFormat('id-ID', { numeric: 'auto' })
  const satuan = [
    ['year', 31536000],
    ['month', 2592000],
    ['day', 86400],
    ['hour', 3600],
    ['minute', 60]
  ]
  for (const [nama, jumlahDetik] of satuan) {
    if (Math.abs(detik) >= jumlahDetik) return rtf.format(Math.round(detik / jumlahDetik), nama)
  }
  return rtf.format(detik, 'second')
}

/** Inisial nama untuk avatar akun. */
export function inisial(nama = '') {
  return nama
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((kata) => kata[0]?.toUpperCase() ?? '')
    .join('')
}
