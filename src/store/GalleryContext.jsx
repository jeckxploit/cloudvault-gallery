import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { cloudAdapter } from '../services/index.js'
import { LOCAL_KEYS } from '../services/DemoCloudAdapter.js'
import { AUTH_STORAGE_KEY } from '../lib/supabase.js'
import { buatSnapshotDemoUtama } from '../data/seed.js'
import { uid } from '../utils/id.js'
import { fileToCompressedBlob, fileToCompressedDataUrl } from '../utils/image.js'
import { isDemoMode, isSupabaseMode, modeAktif } from '../config/env.js'
import { useOnlineStatus } from '../hooks/useOnlineStatus.js'

const GalleryContext = createContext(null)
const DATA_KOSONG = { photos: [], albums: [] }
const JEDA_SINKRON = 700

/** Cache lokal selalu disertai accountId agar akun berbeda tidak tercampur. */
function bacaDataLokal(accountId) {
  try {
    const mentah = localStorage.getItem(LOCAL_KEYS.data)
    if (!mentah) return null
    const hasil = JSON.parse(mentah)
    if (!Array.isArray(hasil.photos) || !Array.isArray(hasil.albums)) return null
    if (accountId && hasil.accountId && hasil.accountId !== accountId) return null
    return hasil
  } catch {
    return null
  }
}

function tulisDataLokal(data, accountId) {
  try {
    localStorage.setItem(
      LOCAL_KEYS.data,
      JSON.stringify({
        photos: data.photos || [],
        albums: data.albums || [],
        updatedAt: data.updatedAt || new Date().toISOString(),
        accountId: accountId || null
      })
    )
    return true
  } catch (kesalahan) {
    console.warn('Gagal menulis data lokal:', kesalahan)
    return false
  }
}

/** Memicu download file dari URL (dipakai mode demo & Supabase). */
function unduhDenganAnchor(href, namaFile) {
  const tautan = document.createElement('a')
  tautan.href = href
  tautan.download = namaFile || 'foto.jpg'
  tautan.rel = 'noopener'
  document.body.appendChild(tautan)
  tautan.click()
  tautan.remove()
}

/** Menyimpan seluruh state galeri + logika sinkronisasi cloud. */
export function GalleryProvider({ children }) {
  const online = useOnlineStatus()
  const [memuat, setMuat] = useState(true)
  const [account, setAccount] = useState(null)
  const [data, setData] = useState(DATA_KOSONG)
  const [needsRestore, setNeedsRestore] = useState(false)
  const [cloudInfo, setCloudInfo] = useState(null)
  const [syncState, setSyncState] = useState('idle') // idle | saving | error
  const [lastSyncedAt, setLastSyncedAt] = useState(null)
  const [toast, setToast] = useState(null)
  const [resetInfo, setResetInfo] = useState(null)
  const [authLoading, setAuthLoading] = useState(false)
  const lewatiSinkronPertama = useRef(false)

  const tampilToast = useCallback((pesan, jenis = 'info') => {
    setToast({ id: Date.now() + Math.random(), pesan, jenis })
  }, [])

  useEffect(() => {
    if (!toast) return undefined
    const pengaturWaktu = setTimeout(() => setToast(null), 4500)
    return () => clearTimeout(pengaturWaktu)
  }, [toast])

  /** Ambil albums + photos dari Supabase (dengan URL file signed/public). */
  const muatDariSupabase = useCallback(async (userId) => {
    const albums = await cloudAdapter.fetchAlbums(userId)
    const photos = await cloudAdapter.fetchPhotos(userId, albums)
    return { photos, albums, updatedAt: new Date().toISOString() }
  }, [])

  /** Terapkan hasil cloud ke state + cache lokal tanpa memicu sinkronisasi balik. */
  const simpanHasilJauh = useCallback(
    (hasil, userId) => {
      tulisDataLokal(hasil, userId)
      lewatiSinkronPertama.current = true
      setData({ photos: hasil.photos || [], albums: hasil.albums || [] })
      setLastSyncedAt(hasil.updatedAt || null)
      setNeedsRestore(false)
      setCloudInfo(null)
      setSyncState('idle')
    },
    []
  )

  // ===== Inisialisasi: sesi, cache lokal, lalu cek data cloud =====
  useEffect(() => {
    let aktif = true
    ;(async () => {
      try {
        const sesi = await cloudAdapter.getSession()
        if (!aktif || !sesi) return
        setAccount(sesi)

        const lokal = bacaDataLokal(sesi.accountId)

        if (isSupabaseMode) {
          if (lokal) {
            setData(lokal)
            setLastSyncedAt(lokal.updatedAt || null)
            // Segarkan diam-diam dari Supabase agar perangkat lain ikut ter-update.
            try {
              const jauh = await muatDariSupabase(sesi.accountId)
              if (aktif) simpanHasilJauh(jauh, sesi.accountId)
            } catch (kesalahan) {
              if (aktif) {
                setSyncState('error')
                tampilToast('Gagal menyegarkan dari Supabase. Menampilkan salinan lokal.', 'warning')
              }
            }
            return
          }

          try {
            const jauh = await muatDariSupabase(sesi.accountId)
            if (!aktif) return
            if (jauh.photos.length || jauh.albums.length) {
              setCloudInfo(jauh)
              setNeedsRestore(true)
              setData(DATA_KOSONG)
            } else {
              simpanHasilJauh(jauh, sesi.accountId)
            }
          } catch (kesalahan) {
            if (aktif) tampilToast(kesalahan.message || 'Gagal memuat data dari Supabase.', 'error')
          }
          return
        }

        // Mode snapshot (demo / REST)
        if (lokal) {
          setData(lokal)
          setLastSyncedAt(lokal.updatedAt || null)
          return
        }

        const snapshot = await cloudAdapter.loadSnapshot(sesi.accountId)
        if (!aktif) return

        if (snapshot && (snapshot.photos?.length || snapshot.albums?.length)) {
          setCloudInfo(snapshot)
          setNeedsRestore(true)
          setData(DATA_KOSONG)
        } else {
          lewatiSinkronPertama.current = true
          const awal = snapshot || (isDemoMode ? buatSnapshotDemoUtama() : DATA_KOSONG)
          setData({ photos: awal.photos || [], albums: awal.albums || [] })
        }
      } catch (kesalahan) {
        if (aktif) tampilToast(kesalahan.message || 'Gagal memuat data aplikasi.', 'error')
      } finally {
        if (aktif) setMuat(false)
      }
    })()
    return () => {
      aktif = false
    }
  }, [tampilToast, muatDariSupabase, simpanHasilJauh])

  // ===== Cache lokal (mode Supabase: tulis saja, karena write cloud terjadi per aksi) =====
  useEffect(() => {
    if (!account || needsRestore || memuat || !isSupabaseMode) return
    if (!tulisDataLokal(data, account.accountId)) {
      tampilToast('Penyimpanan perangkat penuh. Kurangi jumlah foto.', 'error')
    }
  }, [data, account, needsRestore, memuat, tampilToast])

  // ===== Auto-save snapshot (mode demo / REST) =====
  useEffect(() => {
    if (!account || needsRestore || memuat || isSupabaseMode) return undefined

    if (lewatiSinkronPertama.current) {
      lewatiSinkronPertama.current = false
      if (!tulisDataLokal(data, account.accountId)) {
        tampilToast('Penyimpanan perangkat penuh. Kurangi jumlah foto.', 'error')
      }
      return undefined
    }

    if (!tulisDataLokal(data, account.accountId)) {
      tampilToast('Penyimpanan perangkat penuh. Kurangi jumlah foto.', 'error')
    }
    if (!online) {
      setSyncState('error')
      return undefined
    }

    let aktif = true
    setSyncState('saving')
    const pengaturWaktu = setTimeout(async () => {
      try {
        const hasil = await cloudAdapter.saveSnapshot(account.accountId, {
          ...data,
          updatedAt: new Date().toISOString()
        })
        if (!aktif) return
        setLastSyncedAt(hasil.updatedAt || new Date().toISOString())
        setSyncState('idle')
        if (data.photos.some((foto) => foto.cloudStatus !== 'synced')) {
          lewatiSinkronPertama.current = true
          setData((d) => ({
            ...d,
            photos: d.photos.map((foto) =>
              foto.cloudStatus === 'synced' ? foto : { ...foto, cloudStatus: 'synced' }
            )
          }))
        }
      } catch (kesalahan) {
        if (!aktif) return
        setSyncState('error')
        tampilToast('Gagal menyimpan ke cloud. Periksa koneksi atau konfigurasi API.', 'error')
      }
    }, JEDA_SINKRON)

    return () => {
      aktif = false
      clearTimeout(pengaturWaktu)
    }
  }, [data, account, needsRestore, memuat, online, tampilToast])

  // ===== Autentikasi =====
  const terapkanSesi = useCallback(
    async (sesi) => {
      setAccount(sesi)
      setResetInfo(null)
      const lokal = bacaDataLokal(sesi.accountId)

      if (isSupabaseMode) {
        try {
          const jauh = await muatDariSupabase(sesi.accountId)
          if (!lokal && (jauh.photos.length || jauh.albums.length)) {
            // Perangkat baru: cloud punya data, lokal kosong → minta pemulihan eksplisit.
            setCloudInfo(jauh)
            setNeedsRestore(true)
            setData(DATA_KOSONG)
            setLastSyncedAt(null)
            tampilToast('Backup Supabase ditemukan. Pulihkan datamu sekarang.', 'info')
          } else {
            simpanHasilJauh(jauh, sesi.accountId)
          }
        } catch (kesalahan) {
          if (lokal) {
            setData(lokal)
            setLastSyncedAt(lokal.updatedAt || null)
            setSyncState('error')
            tampilToast('Sedang offline. Menampilkan salinan data di perangkat.', 'warning')
          } else {
            setData(DATA_KOSONG)
            tampilToast(kesalahan.message || 'Gagal memuat data dari Supabase.', 'error')
          }
        }
        return
      }

      if (lokal) {
        setData(lokal)
        setLastSyncedAt(lokal.updatedAt || null)
        setNeedsRestore(false)
        setCloudInfo(null)
      } else {
        const snapshot = await cloudAdapter.loadSnapshot(sesi.accountId)
        if (snapshot && (snapshot.photos?.length || snapshot.albums?.length)) {
          setCloudInfo(snapshot)
          setNeedsRestore(true)
          setData(DATA_KOSONG)
          setLastSyncedAt(null)
          tampilToast('Backup cloud ditemukan. Pulihkan datamu sekarang.', 'info')
        } else {
          lewatiSinkronPertama.current = true
          const awal = snapshot || (isDemoMode ? buatSnapshotDemoUtama() : DATA_KOSONG)
          setData({ photos: awal.photos || [], albums: awal.albums || [] })
          setLastSyncedAt(awal.updatedAt || null)
          setNeedsRestore(false)
          setCloudInfo(null)
        }
      }
    },
    [tampilToast, muatDariSupabase, simpanHasilJauh]
  )

  const masuk = useCallback(
    async ({ email, password }) => {
      setAuthLoading(true)
      try {
        const sesi = await cloudAdapter.signIn({ email, password })
        await terapkanSesi(sesi)
        return { ok: true }
      } catch (kesalahan) {
        const pesan = kesalahan.message || 'Gagal masuk. Coba lagi.'
        tampilToast(pesan, 'error')
        return { ok: false, error: pesan }
      } finally {
        setAuthLoading(false)
      }
    },
    [tampilToast, terapkanSesi]
  )

  /** Daftar akun Supabase sungguhan. */
  const daftar = useCallback(
    async ({ email, password }) => {
      setAuthLoading(true)
      try {
        const hasil = await cloudAdapter.signUp({ email, password })
        if (hasil?.needsConfirmation) {
          return {
            ok: true,
            needsConfirmation: true,
            message: 'Akun dibuat. Cek email kamu untuk mengonfirmasi, lalu masuk kembali.'
          }
        }
        await terapkanSesi(hasil)
        return { ok: true }
      } catch (kesalahan) {
        const pesan = kesalahan.message || 'Gagal mendaftar. Coba lagi.'
        tampilToast(pesan, 'error')
        return { ok: false, error: pesan }
      } finally {
        setAuthLoading(false)
      }
    },
    [tampilToast, terapkanSesi]
  )

  const keluar = useCallback(async () => {
    await cloudAdapter.signOut().catch(() => {})
    localStorage.removeItem(LOCAL_KEYS.data)
    localStorage.removeItem(LOCAL_KEYS.meta)
    localStorage.removeItem(AUTH_STORAGE_KEY)
    setAccount(null)
    setData(DATA_KOSONG)
    setNeedsRestore(false)
    setCloudInfo(null)
    setLastSyncedAt(null)
    setSyncState('idle')
    setResetInfo(null)
    tampilToast('Kamu telah keluar. Data cloud tetap aman.', 'info')
  }, [tampilToast])

  // ===== Simulasi reset perangkat: lokal & sesi saja, data Supabase utuh =====
  const simulasiResetPerangkat = useCallback(async () => {
    try {
      localStorage.removeItem(LOCAL_KEYS.data)
      localStorage.removeItem(LOCAL_KEYS.session)
      localStorage.removeItem(LOCAL_KEYS.meta)
      localStorage.removeItem(LOCAL_KEYS.installDismissed)
      localStorage.removeItem(AUTH_STORAGE_KEY)
      if ('caches' in window) {
        const daftarCache = await caches.keys()
        await Promise.all(daftarCache.map((nama) => caches.delete(nama).catch(() => false)))
      }
      await cloudAdapter.signOut().catch(() => {})

      setAccount(null)
      setData(DATA_KOSONG)
      setNeedsRestore(false)
      setCloudInfo(null)
      setLastSyncedAt(null)
      setSyncState('idle')
      setResetInfo({ waktu: new Date().toISOString() })
      return { ok: true }
    } catch (kesalahan) {
      tampilToast('Gagal menyimpan status reset perangkat.', 'error')
      return { ok: false, error: kesalahan.message }
    }
  }, [tampilToast])

  // ===== Pemulihan dari cloud =====
  const pulihkanDariCloud = useCallback(async () => {
    if (!account) return { ok: false, error: 'Masuk dengan akun cloud terlebih dahulu.' }
    setAuthLoading(true)
    try {
      let pulihkan
      if (isSupabaseMode) {
        pulihkan = await muatDariSupabase(account.accountId)
      } else {
        const snapshot = await cloudAdapter.loadSnapshot(account.accountId)
        if (!snapshot) throw new Error('Backup cloud tidak ditemukan untuk akun ini.')
        pulihkan = { photos: snapshot.photos || [], albums: snapshot.albums || [] }
      }
      simpanHasilJauh(pulihkan, account.accountId)
      setResetInfo(null)
      tampilToast(
        `${pulihkan.photos.length} foto dan ${pulihkan.albums.length} album berhasil dipulihkan.`,
        'success'
      )
      return { ok: true }
    } catch (kesalahan) {
      const pesan = kesalahan.message || 'Gagal memulihkan data dari cloud.'
      tampilToast(pesan, 'error')
      return { ok: false, error: pesan }
    } finally {
      setAuthLoading(false)
    }
  }, [account, muatDariSupabase, simpanHasilJauh, tampilToast])

  const sinkronSekarang = useCallback(async () => {
    if (!account) return
    if (!online) {
      tampilToast('Sedang offline. Sinkronisasi akan berjalan saat koneksi kembali.', 'warning')
      return
    }
    setSyncState('saving')
    try {
      if (isSupabaseMode) {
        // Tarik ulang data + perbarui signed URL yang sudah mendekati kedaluwarsa.
        const jauh = await muatDariSupabase(account.accountId)
        simpanHasilJauh(jauh, account.accountId)
      } else {
        const hasil = await cloudAdapter.saveSnapshot(account.accountId, {
          ...data,
          updatedAt: new Date().toISOString()
        })
        setLastSyncedAt(hasil.updatedAt || new Date().toISOString())
      }
      setSyncState('idle')
      tampilToast('Sinkronisasi berhasil.', 'success')
    } catch (kesalahan) {
      setSyncState('error')
      tampilToast(kesalahan.message || 'Sinkronisasi gagal. Coba lagi nanti.', 'error')
    }
  }, [account, data, online, muatDariSupabase, simpanHasilJauh, tampilToast])

  // ===== Operasi galeri =====
  const tambahAlbum = useCallback(
    async ({ nama, emoji, warna }) => {
      const namaBersih = nama.trim()
      if (isSupabaseMode && account) {
        try {
          const album = await cloudAdapter.createAlbum(account.accountId, namaBersih)
          setData((d) => ({ ...d, albums: [...d.albums, album] }))
          return album
        } catch (kesalahan) {
          tampilToast(kesalahan.message || 'Gagal membuat album di Supabase.', 'error')
          throw kesalahan
        }
      }
      const album = {
        id: uid('album'),
        nama: namaBersih,
        emoji: emoji || '📁',
        warna: warna || '#8b5cf6',
        sistem: false,
        createdAt: new Date().toISOString()
      }
      setData((d) => ({ ...d, albums: [...d.albums, album] }))
      return album
    },
    [account, tampilToast]
  )

  const tambahFoto = useCallback(
    async ({ files, judul, catatan, albumId }, onProgress = () => {}) => {
      const daftar = Array.from(files).filter((file) => file.type.startsWith('image/'))
      if (daftar.length === 0) throw new Error('Pilih minimal satu berkas gambar.')

      // ----- Supabase: file masuk Storage, metadata masuk tabel photos -----
      if (isSupabaseMode && account) {
        const fotoBaru = []
        try {
          for (let i = 0; i < daftar.length; i += 1) {
            const file = daftar[i]
            const blob = await fileToCompressedBlob(file, (persen, label) => {
              onProgress(
                Math.round(((i + persen / 100) / daftar.length) * 100),
                `${label} · ${i + 1}/${daftar.length}`
              )
            })
            const album = data.albums.find((item) => item.id === albumId)
            const namaDasar = (judul || '').trim() || file.name.replace(/\.[^.]+$/, '')
            const foto = await cloudAdapter.uploadPhoto(account.accountId, {
              file: blob,
              title: daftar.length > 1 ? `${namaDasar} (${i + 1})` : namaDasar,
              note: (catatan || '').trim(),
              albumId: albumId || null,
              albumName: album?.nama || null,
              fileName: file.name
            })
            fotoBaru.push(foto)
          }
          setData((d) => ({ ...d, photos: [...fotoBaru, ...d.photos] }))
          onProgress(100, 'Foto tersimpan di Supabase')
          return fotoBaru.length
        } catch (kesalahan) {
          if (fotoBaru.length > 0) {
            setData((d) => ({ ...d, photos: [...fotoBaru, ...d.photos] }))
          }
          tampilToast(kesalahan.message || 'Gagal mengunggah foto ke Supabase.', 'error')
          throw kesalahan
        }
      }

      // ----- Mode demo / REST: kompresi + snapshot JSON -----
      const fotoBaru = []
      for (let i = 0; i < daftar.length; i += 1) {
        const file = daftar[i]
        const src = await fileToCompressedDataUrl(file, (persen, label) => {
          onProgress(
            Math.round(((i + persen / 100) / daftar.length) * 100),
            `${label} · ${i + 1}/${daftar.length}`
          )
        })
        const sekarang = new Date().toISOString()
        const namaDasar = (judul || '').trim() || file.name.replace(/\.[^.]+$/, '')
        fotoBaru.push({
          id: uid('foto'),
          title: daftar.length > 1 ? `${namaDasar} (${i + 1})` : namaDasar,
          note: (catatan || '').trim(),
          albumId: albumId || null,
          src,
          fileName: file.name,
          mime: file.type,
          size: file.size,
          createdAt: sekarang,
          updatedAt: sekarang,
          favorite: false,
          cloudStatus: 'pending',
          source: 'upload'
        })
      }
      setData((d) => ({ ...d, photos: [...fotoBaru, ...d.photos] }))
      onProgress(100, 'Menunggu sinkronisasi cloud')
      return fotoBaru.length
    },
    [account, data.albums, tampilToast]
  )

  const perbaruiFoto = useCallback(
    (id, patch) => {
      const fotoLama = data.photos.find((foto) => foto.id === id)
      setData((d) => ({
        ...d,
        photos: d.photos.map((foto) =>
          foto.id === id ? { ...foto, ...patch, updatedAt: new Date().toISOString() } : foto
        )
      }))
      if (isSupabaseMode && account && fotoLama) {
        cloudAdapter.updatePhoto(account.accountId, id, patch).catch((kesalahan) => {
          setData((d) => ({
            ...d,
            photos: d.photos.map((foto) => (foto.id === id ? fotoLama : foto))
          }))
          tampilToast(kesalahan.message || 'Gagal memperbarui foto.', 'error')
        })
      }
    },
    [account, data.photos, tampilToast]
  )

  const toggleFavorit = useCallback(
    (id) => {
      const foto = data.photos.find((item) => item.id === id)
      if (!foto) return
      const nilaiBaru = !foto.favorite
      setData((d) => ({
        ...d,
        photos: d.photos.map((item) => (item.id === id ? { ...item, favorite: nilaiBaru } : item))
      }))
      if (isSupabaseMode && account) {
        cloudAdapter.setFavorite(account.accountId, id, nilaiBaru).catch((kesalahan) => {
          setData((d) => ({
            ...d,
            photos: d.photos.map((item) => (item.id === id ? foto : item))
          }))
          tampilToast(kesalahan.message || 'Gagal memperbarui favorit.', 'error')
        })
      }
    },
    [account, data.photos, tampilToast]
  )

  const hapusFoto = useCallback(
    async (id) => {
      const foto = data.photos.find((item) => item.id === id)
      if (!foto) return false
      setData((d) => ({ ...d, photos: d.photos.filter((item) => item.id !== id) }))

      if (isSupabaseMode && account) {
        try {
          await cloudAdapter.deletePhoto(account.accountId, foto)
          return true
        } catch (kesalahan) {
          setData((d) => ({ ...d, photos: [...d.photos, foto] }))
          tampilToast(kesalahan.message || 'Gagal menghapus foto dari Supabase.', 'error')
          return false
        }
      }
      return true
    },
    [account, data.photos, tampilToast]
  )

  /** Unduh file asli dari Storage (mode Supabase) atau data URL (mode demo). */
  const unduhFoto = useCallback(
    async (id) => {
      const foto = data.photos.find((item) => item.id === id)
      if (!foto) return
      const namaFile = foto.fileName || `${foto.title || 'foto'}.jpg`
      if (isSupabaseMode && account) {
        try {
          const blob = await cloudAdapter.downloadPhoto(foto)
          const url = URL.createObjectURL(blob)
          unduhDenganAnchor(url, namaFile)
          setTimeout(() => URL.revokeObjectURL(url), 30000)
          return
        } catch (kesalahan) {
          tampilToast(kesalahan.message || 'Gagal mengunduh dari Supabase Storage.', 'error')
        }
      }
      unduhDenganAnchor(foto.src, namaFile)
    },
    [account, data.photos, tampilToast]
  )

  const status = useMemo(() => {
    if (needsRestore) return 'needs-restore'
    if (!online) return 'offline'
    if (syncState === 'saving') return 'saving'
    if (syncState === 'error') return 'offline'
    return 'synced'
  }, [needsRestore, online, syncState])

  const nilai = useMemo(
    () => ({
      memuat,
      account,
      data,
      status,
      online,
      lastSyncedAt,
      needsRestore,
      cloudInfo,
      toast,
      resetInfo,
      authLoading,
      adapterName: cloudAdapter.nama,
      modeAktif,
      isDemoMode,
      isSupabaseMode,
      masuk,
      daftar,
      keluar,
      simulasiResetPerangkat,
      pulihkanDariCloud,
      sinkronSekarang,
      tambahAlbum,
      tambahFoto,
      perbaruiFoto,
      toggleFavorit,
      hapusFoto,
      unduhFoto,
      tampilToast,
      tutupToast: () => setToast(null)
    }),
    [
      memuat,
      account,
      data,
      status,
      online,
      lastSyncedAt,
      needsRestore,
      cloudInfo,
      toast,
      resetInfo,
      authLoading,
      masuk,
      daftar,
      keluar,
      simulasiResetPerangkat,
      pulihkanDariCloud,
      sinkronSekarang,
      tambahAlbum,
      tambahFoto,
      perbaruiFoto,
      toggleFavorit,
      hapusFoto,
      unduhFoto,
      tampilToast
    ]
  )

  return <GalleryContext.Provider value={nilai}>{children}</GalleryContext.Provider>
}

export function useGallery() {
  const konteks = useContext(GalleryContext)
  if (!konteks) throw new Error('useGallery() harus dipakai di dalam <GalleryProvider>.')
  return konteks
}
