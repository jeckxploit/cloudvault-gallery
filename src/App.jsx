import { useCallback, useEffect, useMemo, useState } from 'react'
import { useGallery } from './store/GalleryContext.jsx'
import { usePwaInstall } from './hooks/usePwaInstall.js'
import { filterFoto, daftarFilter } from './utils/gallery.js'
import { formatDateTime } from './utils/format.js'
import { isDemoMode } from './config/env.js'
import { Header } from './components/Header.jsx'
import { InstallBanner } from './components/InstallBanner.jsx'
import { RestoreBanner } from './components/RestoreBanner.jsx'
import { Toolbar } from './components/Toolbar.jsx'
import { PhotoGrid } from './components/PhotoGrid.jsx'
import { Lightbox } from './components/Lightbox.jsx'
import { UploadModal } from './components/UploadModal.jsx'
import { CreateAlbumModal } from './components/CreateAlbumModal.jsx'
import { AccountModal } from './components/AccountModal.jsx'
import { AuthScreen } from './components/AuthScreen.jsx'
import { Toast } from './components/Toast.jsx'
import { Icon } from './components/Icons.jsx'

export default function App() {
  const galeri = useGallery()
  const pwa = usePwaInstall()
  const [filter, setFilter] = useState('all')
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState('newest')
  const [modal, setModal] = useState(null)
  const [fotoAktifId, setFotoAktifId] = useState(null)

  const fotoTersaring = useMemo(
    () => filterFoto(galeri.data, { filter, query, sort }),
    [galeri.data, filter, query, sort]
  )

  const indeksAktif = fotoTersaring.findIndex((foto) => foto.id === fotoAktifId)
  const fotoAktif = indeksAktif >= 0 ? fotoTersaring[indeksAktif] : null

  const bukaFoto = useCallback((id) => setFotoAktifId(id), [])
  const tutupFoto = useCallback(() => setFotoAktifId(null), [])
  const fotoSebelumnya = useCallback(() => {
    if (indeksAktif > 0) setFotoAktifId(fotoTersaring[indeksAktif - 1].id)
  }, [indeksAktif, fotoTersaring])
  const fotoBerikutnya = useCallback(() => {
    if (indeksAktif >= 0 && indeksAktif < fotoTersaring.length - 1) {
      setFotoAktifId(fotoTersaring[indeksAktif + 1].id)
    }
  }, [indeksAktif, fotoTersaring])

  // Shortcut dari manifest: /?action=upload dan /?action=restore
  useEffect(() => {
    const aksi = new URLSearchParams(window.location.search).get('action')
    if (aksi === 'upload' && galeri.account && !galeri.needsRestore && !galeri.memuat) setModal('upload')
    if (aksi === 'restore' && galeri.needsRestore && !galeri.memuat) galeri.pulihkanDariCloud()
  }, [galeri.account, galeri.needsRestore, galeri.memuat, galeri.pulihkanDariCloud])

  if (galeri.memuat) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 text-slate-300">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-white/15 border-t-brand-400" />
        <p className="text-sm font-semibold">Memuat galeri…</p>
      </div>
    )
  }

  if (!galeri.account) {
    return (
      <>
        <AuthScreen
          resetInfo={galeri.resetInfo}
          authLoading={galeri.authLoading}
          onMasuk={galeri.masuk}
          onDaftar={galeri.daftar}
          pwa={pwa}
        />
        <Toast toast={galeri.toast} onTutup={galeri.tutupToast} />
      </>
    )
  }

  const infoFilter = daftarFilter(galeri.data.albums).find((item) => item.id === filter)
  const albumAktif = infoFilter?.nama || 'Semua Foto'

  const hapusFoto = async (id) => {
    const berhasil = await galeri.hapusFoto(id)
    if (berhasil) {
      galeri.tampilToast(
        galeri.isSupabaseMode
          ? 'Foto dihapus dari Supabase Storage dan tabel photos.'
          : 'Foto dihapus dari perangkat dan cloud.',
        'info'
      )
    }
  }

  const resetPerangkat = async () => {
    await galeri.simulasiResetPerangkat()
    setModal(null)
    setFotoAktifId(null)
  }

  const keluar = async () => {
    await galeri.keluar()
    setModal(null)
  }

  return (
    <div className="min-h-screen safe-bottom">
      <Header status={galeri.status} account={galeri.account} pwa={pwa} onBukaAkun={() => setModal('akun')} />

      <main className="mx-auto max-w-7xl px-3 pt-5 sm:px-6 sm:pt-7">
        {galeri.needsRestore ? (
          <RestoreBanner
            cloudInfo={galeri.cloudInfo}
            account={galeri.account}
            loading={galeri.authLoading}
            onPulihkan={galeri.pulihkanDariCloud}
          />
        ) : (
          <>
            <InstallBanner pwa={pwa} />

            <section className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-brand-300">
                  <Icon name="grid" className="h-3.5 w-3.5" /> Galeri Cloud
                </p>
                <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">{albumAktif}</h1>
                <p className="mt-1 text-xs text-slate-400 sm:text-sm">
                  {fotoTersaring.length} foto ditampilkan · {galeri.data.photos.length} foto tersimpan
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-400">
                {isDemoMode && (
                  <span className="rounded-full border border-brand-400/30 bg-brand-500/15 px-2.5 py-1 font-bold uppercase tracking-wide text-brand-300">
                    Mode Demo
                  </span>
                )}
                <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1">
                  Sinkron terakhir: {formatDateTime(galeri.lastSyncedAt)}
                </span>
              </div>
            </section>

            <Toolbar
              albums={galeri.data.albums}
              photos={galeri.data.photos}
              filter={filter}
              onFilter={setFilter}
              query={query}
              onQuery={setQuery}
              sort={sort}
              onSort={setSort}
              onUpload={() => setModal('unggah')}
              onBuatAlbum={() => setModal('album')}
            />

            <PhotoGrid
              photos={fotoTersaring}
              albums={galeri.data.albums}
              onBuka={bukaFoto}
              onFavorit={galeri.toggleFavorit}
              onUpload={() => setModal('unggah')}
              onResetFilter={() => {
                setFilter('all')
                setQuery('')
              }}
            />
          </>
        )}
      </main>

      {!galeri.needsRestore && (
        <footer className="mx-auto mt-10 max-w-7xl px-3 pb-8 text-[11px] leading-relaxed text-slate-500 sm:px-6">
          {galeri.isSupabaseMode
            ? 'Terhubung ke Supabase Auth, tabel albums/photos, dan bucket Storage gallery-photos. Buka “Sinkronkan Sekarang” untuk menyegarkan URL foto.'
            : isDemoMode
              ? 'Mode demo: “cloud” disimulasikan di browser. Isi variabel Supabase di .env untuk backup lintas perangkat sungguhan (lihat README).'
              : 'Terhubung ke cloud server REST. Pastikan koneksi aman (HTTPS) untuk sinkronisasi lintas perangkat.'}
        </footer>
      )}

      {fotoAktif && (
        <Lightbox
          foto={fotoAktif}
          posisi={indeksAktif}
          total={fotoTersaring.length}
          namaAlbum={galeri.data.albums.find((album) => album.id === fotoAktif.albumId)?.nama}
          onClose={tutupFoto}
          onPrev={fotoSebelumnya}
          onNext={fotoBerikutnya}
          onFavorit={galeri.toggleFavorit}
          onHapus={hapusFoto}
          onUnduh={galeri.unduhFoto}
        />
      )}

      {modal === 'unggah' && (
        <UploadModal
          albums={galeri.data.albums}
          defaultAlbum={filter !== 'all' && filter !== 'favorites' ? filter : ''}
          onClose={() => setModal(null)}
          onUpload={galeri.tambahFoto}
          onSelesai={(jumlah) => galeri.tampilToast(`${jumlah} foto berhasil diunggah dan disinkronisasi.`, 'success')}
        />
      )}

      {modal === 'album' && (
        <CreateAlbumModal
          onClose={() => setModal(null)}
          onBuat={galeri.tambahAlbum}
          onSelesai={(album) => {
            galeri.tampilToast(`Album “${album.nama}” dibuat.`, 'success')
            setFilter(album.id)
          }}
        />
      )}

      {modal === 'akun' && (
        <AccountModal
          account={galeri.account}
          adapterName={galeri.adapterName}
          lastSyncedAt={galeri.lastSyncedAt}
          online={galeri.online}
          jumlahFoto={galeri.data.photos.length}
          jumlahAlbum={galeri.data.albums.length}
          onSync={() => galeri.sinkronSekarang()}
          onReset={resetPerangkat}
          onKeluar={keluar}
          onClose={() => setModal(null)}
        />
      )}

      <Toast toast={galeri.toast} onTutup={galeri.tutupToast} />
    </div>
  )
}
