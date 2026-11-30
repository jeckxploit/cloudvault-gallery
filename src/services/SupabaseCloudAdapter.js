import { CloudStorageAdapter } from './CloudStorageAdapter.js'
import { bucketName, bucketPublic, pastikanSupabase, supabase } from '../lib/supabase.js'
import { uuid } from '../utils/id.js'

/**
 * Adapter sungguhan untuk Supabase:
 *   Auth  -> supabase.auth (sesi persisten di browser)
 *   DB    -> public.albums & public.photos (RLS: auth.uid() = user_id)
 *   File  -> Storage bucket `gallery-photos`
 *
 * Semua method memakai klien Supabase dari src/lib/supabase.js.
 * Bila env belum diisi, adapter ini tidak dipakai (store memakai DemoCloudAdapter).
 */

const KOLOM_ALBUM = 'id, user_id, name, created_at'
const KOLOM_FOTO =
  'id, user_id, title, note, album, storage_path, file_name, file_size, mime_type, is_favorite, created_at'
const MASA_SIGNED_URL = 60 * 60 * 24 // 24 jam

const GAMBAR_GAGAL =
  'data:image/svg+xml;charset=UTF-8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600">
      <rect width="800" height="600" fill="#1b2542"/>
      <path d="M100 430 280 250l120 120 110-100 190 160Z" fill="#334155"/>
      <circle cx="620" cy="130" r="55" fill="#475569"/>
      <text x="400" y="530" fill="#94a3b8" font-family="sans-serif" font-size="28" text-anchor="middle">Foto tidak tersedia</text>
    </svg>`
  )

const EMOTI_ALBUM = ['📁', '🧭', '📸', '🌊', '🌸', '🎒', '🏔️', '🎂', '📄', '🐾', '🌙', '🎨']
const WARNA_ALBUM = ['#8b5cf6', '#38bdf8', '#34d399', '#fbbf24', '#fb7185', '#f472b6', '#a3e635', '#f97316']

/** Gaya tampilan album diturunkan dari nama (tabel albums hanya punya kolom name). */
function gayaDariNama(nama = '') {
  let hash = 0
  for (const karakter of String(nama)) hash = (hash * 31 + karakter.charCodeAt(0)) >>> 0
  return {
    emoji: EMOTI_ALBUM[hash % EMOTI_ALBUM.length],
    warna: WARNA_ALBUM[(hash >> 4) % WARNA_ALBUM.length]
  }
}

function akunDariUser(user, token) {
  const nama =
    user?.user_metadata?.full_name ||
    user?.user_metadata?.name ||
    user?.email?.split('@')[0] ||
    'Pengguna'
  return {
    accountId: user.id,
    email: user.email || '',
    name: nama,
    token: token || null
  }
}

/** Menerjemahkan pesan error Supabase ke bahasa Indonesia. */
function pesanSupabase(kesalahan) {
  const teks = String(kesalahan?.message || kesalahan || '')
  if (/invalid login credentials/i.test(teks)) return 'Email atau kata sandi salah.'
  if (/email not confirmed/i.test(teks)) return 'Email belum dikonfirmasi. Cek inbox email kamu.'
  if (/user already registered/i.test(teks)) return 'Email ini sudah terdaftar. Silakan masuk.'
  if (/password should be at least/i.test(teks)) return 'Kata sandi minimal 6 karakter.'
  if (/unable to validate email/i.test(teks)) return 'Format email tidak valid.'
  if (/failed to fetch|networkerror|fetch failed/i.test(teks)) return 'Tidak dapat terhubung ke Supabase. Periksa koneksi internet.'
  if (/row-level security|permission denied|policy/i.test(teks)) return 'Akses ditolak. Periksa kebijakan RLS / storage policy di Supabase.'
  if (/already exists|duplicate/i.test(teks)) return 'Data sudah ada di Supabase.'
  if (/object not found|not found/i.test(teks)) return 'Berkas tidak ditemukan di bucket Storage.'
  return teks || 'Terjadi kesalahan pada Supabase.'
}

/** Nama file aman untuk path storage: tanpa aksara aneh / spasi. */
function namaFileAman(nama = 'foto.jpg') {
  const hasil = String(nama)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9._-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(-64)
  return hasil || 'foto.jpg'
}

function angkaAman(nilai) {
  const angka = Number(nilai)
  return Number.isFinite(angka) ? angka : 0
}

export class SupabaseCloudAdapter extends CloudStorageAdapter {
  get mode() {
    return 'record'
  }

  get nama() {
    return 'Supabase · Auth + Database + Storage'
  }

  get tersedia() {
    return Boolean(supabase)
  }

  // ===== Autentikasi =====

  async signIn({ email, password }) {
    const sb = pastikanSupabase()
    const { data, error } = await sb.auth.signInWithPassword({
      email: String(email || '').trim(),
      password: String(password || '')
    })
    if (error) throw new Error(pesanSupabase(error))
    if (!data.user) throw new Error('Login berhasil tetapi data akun tidak ditemukan.')
    return akunDariUser(data.user, data.session?.access_token)
  }

  async signUp({ email, password }) {
    const sb = pastikanSupabase()
    const { data, error } = await sb.auth.signUp({
      email: String(email || '').trim(),
      password: String(password || ''),
      options: {
        emailRedirectTo: typeof window !== 'undefined' ? window.location.origin : undefined
      }
    })
    if (error) throw new Error(pesanSupabase(error))
    if (!data.user) throw new Error('Pendaftaran gagal. Coba lagi beberapa saat.')
    return {
      ...akunDariUser(data.user, data.session?.access_token),
      // true = project mengaktifkan konfirmasi email, jadi belum ada sesi aktif.
      needsConfirmation: !data.session
    }
  }

  async getSession() {
    const sb = pastikanSupabase()
    const { data, error } = await sb.auth.getSession()
    if (error) throw new Error(pesanSupabase(error))
    if (!data.session?.user) return null
    return akunDariUser(data.session.user, data.session.access_token)
  }

  async signOut() {
    const sb = pastikanSupabase()
    // scope 'local': hanya keluar di perangkat ini, tidak mencabut sesi perangkat lain.
    const { error } = await sb.auth.signOut({ scope: 'local' })
    if (error) throw new Error(pesanSupabase(error))
  }

  // ===== Database: albums & photos =====

  async fetchAlbums(userId) {
    const sb = pastikanSupabase()
    const { data, error } = await sb
      .from('albums')
      .select(KOLOM_ALBUM)
      .eq('user_id', userId)
      .order('created_at', { ascending: true })
    if (error) throw new Error(pesanSupabase(error))
    return (data || []).map((baris) => ({
      id: baris.id,
      nama: baris.name || 'Album tanpa nama',
      ...gayaDariNama(baris.name || ''),
      sistem: false,
      createdAt: baris.created_at || new Date().toISOString()
    }))
  }

  async fetchPhotos(userId, albums) {
    const sb = pastikanSupabase()
    // Bisa dipanggil hanya dengan userId; album tetap diambil untuk memetakan `album` -> albumId.
    const daftarAlbum = albums || (await this.fetchAlbums(userId))
    const { data, error } = await sb
      .from('photos')
      .select(KOLOM_FOTO)
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
    if (error) throw new Error(pesanSupabase(error))

    const petaUrl = await this.#urlFotoBatch((data || []).map((baris) => baris.storage_path))
    const petaAlbum = new Map()
    daftarAlbum.forEach((album) => {
      petaAlbum.set(album.id, album.id)
      petaAlbum.set(album.nama, album.id)
    })

    return (data || []).map((baris) => this.#barisKeFoto(baris, petaAlbum, petaUrl))
  }

  async createAlbum(userId, nama) {
    const sb = pastikanSupabase()
    const nameBersih = String(nama || '').trim()
    if (!nameBersih) throw new Error('Nama album tidak boleh kosong.')
    const { data, error } = await sb
      .from('albums')
      .insert({ id: uuid(), user_id: userId, name: nameBersih })
      .select(KOLOM_ALBUM)
      .single()
    if (error) throw new Error(pesanSupabase(error))
    return {
      id: data.id,
      nama: data.name || nameBersih,
      ...gayaDariNama(data.name || nameBersih),
      sistem: false,
      createdAt: data.created_at || new Date().toISOString()
    }
  }

  /**
   * Upload file ke `${userId}/${photoId}-${safeFileName}` lalu simpan metadata.
   * Jika insert metadata gagal, file yang baru diunggah dihapus lagi (rollback).
   */
  async uploadPhoto(userId, payload = {}) {
    const sb = pastikanSupabase()
    const { file, title, note, albumId, albumName, fileName } = payload
    if (!file) throw new Error('Berkas foto tidak ditemukan.')

    const photoId = uuid()
    const namaAsli = fileName || file.name || 'foto.jpg'
    const path = `${userId}/${photoId}-${namaFileAman(namaAsli)}`

    const { error: errorUpload } = await sb.storage.from(bucketName).upload(path, file, {
      contentType: file.type || 'image/jpeg',
      cacheControl: '3600',
      upsert: false
    })
    if (errorUpload) throw new Error(pesanSupabase(errorUpload))

    const { data, error } = await sb
      .from('photos')
      .insert({
        id: photoId,
        user_id: userId,
        title: String(title || '').trim() || namaAsli.replace(/\.[^.]+$/, ''),
        note: String(note || '').trim(),
        // Kolom `album` menyimpan nama album; fetchPhotos juga menerima id album.
        album: albumName || albumId || null,
        storage_path: path,
        file_name: namaAsli,
        file_size: Math.round(file.size || 0),
        mime_type: file.type || 'image/jpeg',
        is_favorite: false,
        created_at: new Date().toISOString()
      })
      .select(KOLOM_FOTO)
      .single()

    if (error) {
      await sb.storage.from(bucketName).remove([path]).catch(() => {})
      throw new Error(pesanSupabase(error))
    }

    const url = await this.#urlFoto(path)
    return this.#barisKeFoto(data, new Map(), new Map([[path, url]]))
  }

  async downloadPhoto(foto) {
    const sb = pastikanSupabase()
    const path = typeof foto === 'string' ? foto : foto?.storagePath || foto?.storage_path
    if (!path) throw new Error('Path file foto tidak ditemukan.')
    const { data, error } = await sb.storage.from(bucketName).download(path)
    if (error) throw new Error(pesanSupabase(error))
    return data // Blob
  }

  /** Menghapus baris photos lalu file di bucket Storage (baris dikembalikan bila Storage gagal). */
  async deletePhoto(userId, foto) {
    const sb = pastikanSupabase()
    let baris = foto
    if (typeof foto === 'string') {
      const { data } = await sb
        .from('photos')
        .select(KOLOM_FOTO)
        .eq('id', foto)
        .eq('user_id', userId)
        .maybeSingle()
      baris = data
    }
    if (!baris?.id) throw new Error('Foto tidak ditemukan di database.')

    const path = baris.storagePath || baris.storage_path
    const { error: errorDb } = await sb
      .from('photos')
      .delete()
      .eq('id', baris.id)
      .eq('user_id', userId)
    if (errorDb) throw new Error(pesanSupabase(errorDb))

    if (path) {
      const { error: errorStorage } = await sb.storage.from(bucketName).remove([path])
      if (errorStorage) {
        // Storage gagal -> kembalikan baris agar DB & UI tidak kehilangan data.
        await sb
          .from('photos')
          .insert({
            id: baris.id,
            user_id: userId,
            title: baris.title || baris.file_name || 'Foto',
            note: baris.note || '',
            album: baris.album ?? baris.albumId ?? null,
            storage_path: path,
            file_name: baris.fileName || baris.file_name || 'foto.jpg',
            file_size: Math.round(baris.size ?? baris.file_size ?? 0),
            mime_type: baris.mime || baris.mime_type || 'image/jpeg',
            is_favorite: Boolean(baris.favorite ?? baris.is_favorite),
            created_at: baris.createdAt || baris.created_at || new Date().toISOString()
          })
          .catch(() => {})
        throw new Error(pesanSupabase(errorStorage))
      }
    }
  }

  async updatePhoto(userId, id, patch = {}) {
    const kolom = {}
    if ('favorite' in patch) kolom.is_favorite = Boolean(patch.favorite)
    if ('title' in patch) kolom.title = String(patch.title || '')
    if ('note' in patch) kolom.note = String(patch.note || '')
    if (Object.keys(kolom).length === 0) return null

    const sb = pastikanSupabase()
    const { data, error } = await sb
      .from('photos')
      .update(kolom)
      .eq('id', id)
      .eq('user_id', userId)
      .select(KOLOM_FOTO)
      .single()
    if (error) throw new Error(pesanSupabase(error))
    const url = await this.#urlFoto(data.storage_path)
    return this.#barisKeFoto(data, new Map(), new Map([[data.storage_path, url]]))
  }

  async setFavorite(userId, id, favorite) {
    return this.updatePhoto(userId, id, { favorite })
  }

  // Kompatibilitas dengan kontrak snapshot (tidak dipakai store saat mode Supabase).
  async loadSnapshot(userId) {
    const albums = await this.fetchAlbums(userId)
    const photos = await this.fetchPhotos(userId, albums)
    return { photos, albums, updatedAt: new Date().toISOString() }
  }

  async saveSnapshot() {
    // Mode Supabase menulis per-record (createAlbum/uploadPhoto/updatePhoto/deletePhoto).
    return { updatedAt: new Date().toISOString() }
  }

  // ===== Helper privat =====

  #barisKeFoto(baris, petaAlbum = new Map(), petaUrl = new Map()) {
    const albumMentah = baris.album || null
    const albumId = albumMentah ? petaAlbum.get(albumMentah) || albumMentah : null
    const waktu = baris.created_at || new Date().toISOString()
    return {
      id: baris.id,
      title: baris.title || baris.file_name || 'Foto',
      note: baris.note || '',
      albumId,
      src: petaUrl.get(baris.storage_path) || GAMBAR_GAGAL,
      fileName: baris.file_name || 'foto.jpg',
      mime: baris.mime_type || 'image/jpeg',
      size: angkaAman(baris.file_size),
      createdAt: waktu,
      updatedAt: waktu,
      favorite: Boolean(baris.is_favorite),
      cloudStatus: 'synced',
      source: 'supabase',
      storagePath: baris.storage_path || null
    }
  }

  async #urlFoto(path) {
    const peta = await this.#urlFotoBatch([path])
    return peta.get(path) || GAMBAR_GAGAL
  }

  async #urlFotoBatch(paths) {
    const daftar = [...new Set((paths || []).filter(Boolean))]
    const peta = new Map()
    if (daftar.length === 0) return peta

    const sb = pastikanSupabase()
    if (bucketPublic) {
      daftar.forEach((path) => {
        const { data } = sb.storage.from(bucketName).getPublicUrl(path)
        if (data?.publicUrl) peta.set(path, data.publicUrl)
      })
      return peta
    }

    const { data, error } = await sb.storage.from(bucketName).createSignedUrls(daftar, MASA_SIGNED_URL)
    if (error) {
      // Fallback bila bucket ternyata publik atau signed URL tidak diizinkan.
      daftar.forEach((path) => {
        const { data: publik } = sb.storage.from(bucketName).getPublicUrl(path)
        if (publik?.publicUrl) peta.set(path, publik.publicUrl)
      })
      return peta
    }
    ;(data || []).forEach((item) => {
      if (item?.path && item.signedUrl) peta.set(item.path, item.signedUrl)
    })
    return peta
  }
}
