/**
 * Data contoh untuk mode demo.
 * Gambar dibuat sebagai SVG data URL agar galeri tetap tampil walau tanpa internet.
 */

function escapeXml(nilai) {
  return String(nilai).replace(/[<>&"']/g, (karakter) => {
    const peta = { '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&apos;' }
    return peta[karakter]
  })
}

function motifMarkup(jenis, aksen) {
  switch (jenis) {
    case 'gunung':
      return `<path d="M0 900 L280 470 L470 700 L700 360 L980 900 Z" fill="${aksen}" opacity="0.34"/>
              <path d="M0 900 L360 590 L610 900 Z" fill="#ffffff" opacity="0.12"/>
              <circle cx="930" cy="190" r="72" fill="#fff7cc" opacity="0.85"/>`
    case 'ombak':
      return `<path d="M0 660 Q180 540 360 660 T720 660 T1080 660 T1440 660 L1200 900 L0 900 Z" fill="${aksen}" opacity="0.38"/>
              <path d="M0 740 Q200 630 400 740 T800 740 T1200 740 L1200 900 L0 900 Z" fill="#ffffff" opacity="0.16"/>`
    case 'kota':
      return `<g fill="${aksen}" opacity="0.32">
                <rect x="80" y="430" width="150" height="470" rx="12"/>
                <rect x="270" y="300" width="190" height="600" rx="12"/>
                <rect x="500" y="470" width="130" height="430" rx="12"/>
                <rect x="670" y="220" width="210" height="680" rx="12"/>
                <rect x="920" y="380" width="180" height="520" rx="12"/>
              </g>
              <g fill="#fff6c4" opacity="0.5">
                <rect x="110" y="470" width="22" height="30"/><rect x="160" y="470" width="22" height="30"/>
                <rect x="310" y="350" width="24" height="34"/><rect x="370" y="420" width="24" height="34"/>
                <rect x="720" y="270" width="26" height="36"/><rect x="790" y="340" width="26" height="36"/>
              </g>`
    case 'daun':
      return `<g fill="${aksen}" opacity="0.34">
                <ellipse cx="300" cy="640" rx="150" ry="260" transform="rotate(-32 300 640)"/>
                <ellipse cx="640" cy="700" rx="140" ry="240" transform="rotate(18 640 700)"/>
                <ellipse cx="960" cy="600" rx="150" ry="270" transform="rotate(36 960 600)"/>
              </g>
              <path d="M180 900 Q600 520 1060 300" stroke="#ffffff" stroke-width="10" fill="none" opacity="0.24"/>`
    case 'kertas':
      return `<rect x="720" y="130" width="330" height="430" rx="24" fill="#ffffff" opacity="0.16" transform="rotate(-8 720 130)"/>
              <rect x="240" y="250" width="360" height="470" rx="24" fill="${aksen}" opacity="0.32" transform="rotate(6 240 250)"/>
              <g stroke="#ffffff" stroke-width="12" stroke-linecap="round" opacity="0.4">
                <path d="M320 380 H510"/><path d="M320 440 H540"/><path d="M320 500 H470"/>
              </g>`
    case 'jalan':
      return `<path d="M520 900 L660 360 L740 360 L900 900 Z" fill="${aksen}" opacity="0.42"/>
              <path d="M690 480 L700 440 M690 590 L715 540 M690 730 L735 660" stroke="#ffffff" stroke-width="16" stroke-linecap="round" opacity="0.55"/>
              <circle cx="600" cy="210" r="90" fill="#fff1c2" opacity="0.6"/>`
    default:
      return `<circle cx="400" cy="420" r="210" fill="${aksen}" opacity="0.3"/>
              <circle cx="820" cy="630" r="260" fill="#ffffff" opacity="0.1"/>`
  }
}

export function buatGambarContoh({ judul, dari, ke, aksen, motif: bentuk = 'langit' }) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="900" viewBox="0 0 1200 900">
    <defs>
      <linearGradient id="latar" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${dari}"/>
        <stop offset="100%" stop-color="${ke}"/>
      </linearGradient>
    </defs>
    <rect width="1200" height="900" fill="url(#latar)"/>
    <circle cx="1020" cy="120" r="300" fill="${aksen}" opacity="0.22"/>
    ${motifMarkup(bentuk, aksen)}
    <text x="72" y="816" fill="#ffffff" opacity="0.95" font-family="system-ui, sans-serif" font-size="58" font-weight="700">${escapeXml(judul)}</text>
    <text x="74" y="864" fill="#ffffff" opacity="0.62" font-family="system-ui, sans-serif" font-size="24">CloudVault Gallery · foto contoh</text>
  </svg>`
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`
}

export const ALBUM_DEFAULT = [
  { id: 'kenangan', nama: 'Kenangan', emoji: '💜', warna: '#c084fc', sistem: true, createdAt: '2024-01-02T08:00:00.000Z' },
  { id: 'perjalanan', nama: 'Perjalanan', emoji: '🧭', warna: '#38bdf8', sistem: true, createdAt: '2024-01-03T08:00:00.000Z' },
  { id: 'dokumen', nama: 'Dokumen', emoji: '📄', warna: '#fbbf24', sistem: true, createdAt: '2024-01-04T08:00:00.000Z' }
]

const DAFTAR_FOTO = [
  { judul: 'Senja di Danau', dari: '#f97316', ke: '#7c3aed', aksen: '#fde68a', motif: 'gunung', albumId: 'kenangan', tanggal: '2025-11-18T17:24:00.000Z', favorit: true, catatan: 'Cahaya terakhir yang nggak mau pulang.' },
  { judul: 'Pantai Pagi Hari', dari: '#0ea5e9', ke: '#1e3a8a', aksen: '#67e8f9', motif: 'ombak', albumId: 'perjalanan', tanggal: '2025-10-02T07:12:00.000Z', favorit: false, catatan: 'Air masih tenang sebelum ramai.' },
  { judul: 'Lampu Kota', dari: '#312e81', ke: '#db2777', aksen: '#fbbf24', motif: 'kota', albumId: 'perjalanan', tanggal: '2025-09-21T20:05:00.000Z', favorit: true, catatan: 'Jakarta setelah hujan.' },
  { judul: 'Kebun Raya', dari: '#166534', ke: '#65a30d', aksen: '#bef264', motif: 'daun', albumId: 'kenangan', tanggal: '2025-08-14T09:40:00.000Z', favorit: false, catatan: 'Jalan santai sore itu.' },
  { judul: 'Ijazah & Berkas', dari: '#78350f', ke: '#b45309', aksen: '#fde68a', motif: 'kertas', albumId: 'dokumen', tanggal: '2025-07-30T11:15:00.000Z', favorit: false, catatan: 'Scan penting, jangan sampai hilang.' },
  { judul: 'Jalan ke Puncak', dari: '#0f766e', ke: '#1e293b', aksen: '#5eead4', motif: 'jalan', albumId: 'perjalanan', tanggal: '2025-06-11T06:30:00.000Z', favorit: true, catatan: 'Awalnya mau sampai titik tertentu, eh malah terus saja.' },
  { judul: 'Ulang Tahun Kecil', dari: '#be185d', ke: '#7c3aed', aksen: '#fbcfe8', motif: 'langit', albumId: 'kenangan', tanggal: '2025-05-05T19:00:00.000Z', favorit: true, catatan: 'Kue kecil, senyum besar.' },
  { judul: 'Kontrak Kerja', dari: '#334155', ke: '#0f172a', aksen: '#94a3b8', motif: 'kertas', albumId: 'dokumen', tanggal: '2025-04-22T14:20:00.000Z', favorit: false, catatan: 'Arsip pribadi.' },
  { judul: 'Hutan Hujan', dari: '#065f46', ke: '#0f766e', aksen: '#a7f3d0', motif: 'daun', albumId: 'kenangan', tanggal: '2025-03-09T10:10:00.000Z', favorit: false, catatan: 'Bau tanah setelah hujan.' },
  { judul: 'Pelabuhan Senja', dari: '#c2410c', ke: '#4338ca', aksen: '#fed7aa', motif: 'ombak', albumId: 'perjalanan', tanggal: '2025-02-17T18:02:00.000Z', favorit: false, catatan: 'Perahu-perahu pulang satu per satu.' },
  { judul: 'Catatan Kuliah', dari: '#1e40af', ke: '#0f172a', aksen: '#bfdbfe', motif: 'kertas', albumId: 'dokumen', tanggal: '2025-01-28T13:45:00.000Z', favorit: false, catatan: 'Versi akhir sebelum ujian.' },
  { judul: 'Langit Ungu', dari: '#6d28d9', ke: '#f472b6', aksen: '#ddd6fe', motif: 'langit', albumId: 'kenangan', tanggal: '2024-12-19T17:50:00.000Z', favorit: true, catatan: 'Favorit saya sampai sekarang.' }
]

function bentukFoto(item, indeks) {
  const namaFile = `foto-contoh-${String(indeks + 1).padStart(2, '0')}.svg`
  return {
    id: `seed-${String(indeks + 1).padStart(2, '0')}`,
    title: item.judul,
    note: item.catatan,
    albumId: item.albumId,
    src: buatGambarContoh(item),
    fileName: namaFile,
    mime: 'image/svg+xml',
    size: 78000 + indeks * 3120,
    createdAt: item.tanggal,
    updatedAt: item.tanggal,
    favorite: item.favorit,
    cloudStatus: 'synced',
    source: 'seed'
  }
}

/** Snapshot awal untuk akun demo utama. */
export function buatSnapshotDemoUtama() {
  return {
    photos: DAFTAR_FOTO.map(bentukFoto),
    albums: ALBUM_DEFAULT.map((album) => ({ ...album })),
    updatedAt: '2025-11-18T17:30:00.000Z'
  }
}

/** Snapshot kecil untuk akun demo kedua (simulasi perangkat/akun lain). */
export function buatSnapshotDemoTraveler() {
  const indeks = [1, 5, 9]
  return {
    photos: indeks.map((i) => bentukFoto(DAFTAR_FOTO[i], i)),
    albums: [ALBUM_DEFAULT[1]].map((album) => ({ ...album })),
    updatedAt: '2025-10-02T07:20:00.000Z'
  }
}
