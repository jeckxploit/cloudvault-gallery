/**
 * Kompresi gambar sisi klien untuk mode demo.
 * Di produksi, lakukan kompresi/thumbnail di server atau gunakan layanan
 * image processing (Cloudflare Images, Supabase Storage, dsb.).
 */

const UKURAN_MAKSIMAL = 1280
const KUALITAS = 0.76

function bacaSebagaiDataUrl(file) {
  return new Promise((resolve, reject) => {
    const pembaca = new FileReader()
    pembaca.onload = () => resolve(pembaca.result)
    pembaca.onerror = () => reject(new Error(`Gagal membaca berkas ${file.name}.`))
    pembaca.readAsDataURL(file)
  })
}

function kompresDataUrl(dataUrl) {
  return new Promise((resolve, reject) => {
    const gambar = new Image()
    gambar.onload = () => {
      try {
        const rasio = Math.min(1, UKURAN_MAKSIMAL / Math.max(gambar.width, gambar.height))
        const kanvas = document.createElement('canvas')
        kanvas.width = Math.max(1, Math.round(gambar.width * rasio))
        kanvas.height = Math.max(1, Math.round(gambar.height * rasio))
        const konteks = kanvas.getContext('2d')
        konteks.fillStyle = '#0b1020'
        konteks.fillRect(0, 0, kanvas.width, kanvas.height)
        konteks.drawImage(gambar, 0, 0, kanvas.width, kanvas.height)
        resolve(kanvas.toDataURL('image/jpeg', KUALITAS))
      } catch (kesalahan) {
        // Beberapa browser menolak canvas untuk SVG; pakai berkas aslinya.
        resolve(dataUrl)
      }
    }
    gambar.onerror = () => reject(new Error('Gambar tidak dapat diproses.'))
    gambar.src = dataUrl
  })
}

function jeda(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

/**
 * Mengubah berkas menjadi data URL terkompresi sekaligus melaporkan progres.
 * @param {File} file
 * @param {(persen:number, label:string)=>void} onProgress
 */
export async function fileToCompressedDataUrl(file, onProgress = () => {}) {
  onProgress(6, 'Membaca berkas')
  const mentah = await bacaSebagaiDataUrl(file)
  onProgress(34, 'Mengompresi gambar')
  const hasil = await kompresDataUrl(mentah)
  onProgress(72, 'Menyiapkan unggahan')
  // Simulasi jaringan agar tahap "unggah ke cloud" terlihat jelas di mode demo.
  await jeda(180)
  onProgress(100, 'Selesai')
  return hasil
}

/** Mengubah data URL hasil kompresi menjadi Blob untuk diunggah ke Supabase Storage. */
export function dataUrlKeBlob(dataUrl, mimeFallback = 'image/jpeg') {
  const [header, isi] = String(dataUrl).split(',')
  const mime = header?.match(/data:([^;]+)/)?.[1] || mimeFallback
  const biner = atob(isi || '')
  const bytes = new Uint8Array(biner.length)
  for (let i = 0; i < biner.length; i += 1) bytes[i] = biner.charCodeAt(i)
  return new Blob([bytes], { type: mime })
}

/** Versi Supabase: kompresi canvas lalu Blob (tanpa jeda simulasi). */
export async function fileToCompressedBlob(file, onProgress = () => {}) {
  const dataUrl = await fileToCompressedDataUrl(file, onProgress)
  return dataUrlKeBlob(dataUrl, file.type || 'image/jpeg')
}
