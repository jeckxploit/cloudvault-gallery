/**
 * Generator ikon PWA tanpa dependensi native.
 * Output: public/icons/icon-192.png, icon-512.png, icon-512-maskable.png, icon.svg
 * Cara pakai: npm run icons
 */
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { deflateSync } from 'node:zlib'

const __dirname = dirname(fileURLToPath(import.meta.url))
const OUTPUT = resolve(__dirname, '../public/icons')

const TABEL_CRC = (() => {
  const tabel = new Uint32Array(256)
  for (let n = 0; n < 256; n += 1) {
    let c = n
    for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
    tabel[n] = c >>> 0
  }
  return tabel
})()

function crc32(buffer) {
  let c = 0xffffffff
  for (const byte of buffer) c = TABEL_CRC[(c ^ byte) & 0xff] ^ (c >>> 8)
  return (c ^ 0xffffffff) >>> 0
}

function chunkPng(tipe, data) {
  const panjang = Buffer.alloc(4)
  panjang.writeUInt32BE(data.length)
  const isi = Buffer.concat([Buffer.from(tipe, 'ascii'), data])
  const crc = Buffer.alloc(4)
  crc.writeUInt32BE(crc32(isi))
  return Buffer.concat([panjang, isi, crc])
}

function tulisPng(path, lebar, tinggi, piksel) {
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(lebar, 0)
  ihdr.writeUInt32BE(tinggi, 4)
  ihdr[8] = 8 // bit depth
  ihdr[9] = 6 // RGBA
  const baris = Buffer.alloc((lebar * 4 + 1) * tinggi)
  for (let y = 0; y < tinggi; y += 1) {
    const awal = y * (lebar * 4 + 1)
    baris[awal] = 0 // filter:none
    piksel.copy(baris, awal + 1, y * lebar * 4, (y + 1) * lebar * 4)
  }
  const png = Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunkPng('IHDR', ihdr),
    chunkPng('IDAT', deflateSync(baris, { level: 9 })),
    chunkPng('IEND', Buffer.alloc(0))
  ])
  writeFileSync(path, png)
}

const clamp = (n, min, max) => Math.min(max, Math.max(min, n))
const lerp = (a, b, t) => a + (b - a) * t
const halus = (tepi0, tepi1, x) => {
  const t = clamp((x - tepi0) / (tepi1 - tepi0), 0, 1)
  return t * t * (3 - 2 * t)
}

function jarakLingkaran(px, py, cx, cy, r) {
  return Math.hypot(px - cx, py - cy) - r
}

function jarakPersegi(px, py, cx, cy, hx, hy, r) {
  const qx = Math.abs(px - cx) - hx + r
  const qy = Math.abs(py - cy) - hy + r
  return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r
}

function jarakGaris(px, py, ax, ay, bx, by, tebal) {
  const pax = px - ax
  const pay = py - ay
  const bax = bx - ax
  const bay = by - ay
  const h = clamp((pax * bax + pay * bay) / (bax * bax + bay * bay), 0, 1)
  return Math.hypot(pax - h * bax, pay - h * bay) - tebal
}

function render(ukuran, maskable = false) {
  const piksel = Buffer.alloc(ukuran * ukuran * 4)
  const skalaGambar = maskable ? 0.72 : 1

  for (let y = 0; y < ukuran; y += 1) {
    for (let x = 0; x < ukuran; x += 1) {
      const nx = (x + 0.5) / ukuran
      const ny = (y + 0.5) / ukuran

      // Latar gradien ungu → biru + cahaya lembut.
      const t = clamp((nx + ny) / 2, 0, 1)
      let r = lerp(124, 14, t)
      let g = lerp(58, 165, t)
      let b = lerp(237, 233, t)
      const cahaya = Math.max(0, 1 - Math.hypot(nx - 0.72, ny - 0.22) / 0.65)
      r = lerp(r, 196, cahaya * 0.35)
      g = lerp(g, 181, cahaya * 0.35)
      b = lerp(b, 253, cahaya * 0.35)

      let alpha = 255
      if (!maskable) {
        // Persegi sudut membulat untuk ikon "any".
        const sudut = jarakPersegi(nx, ny, 0.5, 0.5, 0.47, 0.47, 0.2)
        alpha = Math.round((1 - halus(-0.002, 0.002, sudut)) * 255)
      }

      // Bentuk awan (tiga lingkaran + badan membulat).
      const px = (nx - 0.5) / skalaGambar + 0.5
      const py = (ny - 0.5) / skalaGambar + 0.5
      const awan = Math.min(
        jarakLingkaran(px, py, 0.385, 0.55, 0.125),
        jarakLingkaran(px, py, 0.5, 0.465, 0.165),
        jarakLingkaran(px, py, 0.625, 0.55, 0.12),
        jarakPersegi(px, py, 0.505, 0.585, 0.155, 0.075, 0.055)
      )
      const dalamAwan = 1 - halus(-0.004, 0.004, awan)
      r = lerp(r, 255, dalamAwan)
      g = lerp(g, 255, dalamAwan)
      b = lerp(b, 255, dalamAwan)

      // Centang di tengah awan.
      const centang = Math.min(
        jarakGaris(px, py, 0.44, 0.565, 0.495, 0.62, 0.016),
        jarakGaris(px, py, 0.495, 0.62, 0.605, 0.495, 0.016)
      )
      const dalamCentang = 1 - halus(-0.003, 0.003, centang)
      r = lerp(r, 109, dalamCentang)
      g = lerp(g, 40, dalamCentang)
      b = lerp(b, 190, dalamCentang)

      const indeks = (y * ukuran + x) * 4
      piksel[indeks] = Math.round(clamp(r, 0, 255))
      piksel[indeks + 1] = Math.round(clamp(g, 0, 255))
      piksel[indeks + 2] = Math.round(clamp(b, 0, 255))
      piksel[indeks + 3] = alpha
    }
  }
  return piksel
}

mkdirSync(OUTPUT, { recursive: true })
tulisPng(resolve(OUTPUT, 'icon-192.png'), 192, 192, render(192))
tulisPng(resolve(OUTPUT, 'icon-512.png'), 512, 512, render(512))
tulisPng(resolve(OUTPUT, 'icon-512-maskable.png'), 512, 512, render(512, true))

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#7c3aed"/><stop offset="1" stop-color="#0ea5e9"/></linearGradient></defs>
  <rect width="512" height="512" rx="112" fill="url(#g)"/>
  <path d="M188 300h136a52 52 0 0 0 4-104 78 78 0 0 0-148-12 56 56 0 0 0 8 116Z" fill="#fff"/>
  <path d="m220 288 28 28 58-62" fill="none" stroke="#6d28d9" stroke-width="20" stroke-linecap="round" stroke-linejoin="round"/>
</svg>
`
writeFileSync(resolve(OUTPUT, 'icon.svg'), svg)
console.log('Ikon PWA berhasil dibuat di public/icons/')
