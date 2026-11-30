import { useEffect, useState } from 'react'
import { isSupabaseMode } from '../config/env.js'
import { bucketName } from '../lib/supabase.js'
import { formatDateTime, inisial } from '../utils/format.js'
import { Icon } from './Icons.jsx'

export function AccountModal({
  account,
  adapterName,
  lastSyncedAt,
  online,
  jumlahFoto,
  jumlahAlbum,
  onSync,
  onReset,
  onKeluar,
  onClose
}) {
  const [konfirmasiReset, setKonfirmasiReset] = useState(false)

  useEffect(() => {
    const padaTombol = (acara) => {
      if (acara.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', padaTombol)
    return () => window.removeEventListener('keydown', padaTombol)
  }, [onClose])

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/80 backdrop-blur-sm sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-label="Profil akun">
      <div className="panel max-h-[92vh] w-full max-w-lg overflow-y-auto p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <div className="grid h-11 w-11 place-items-center rounded-xl bg-brand-600/30 text-sm font-bold text-brand-200">
            {inisial(account?.name || 'Pengguna')}
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="truncate text-lg font-extrabold text-white">{account?.name}</h2>
            <p className="truncate text-xs text-slate-400">{account?.email}</p>
          </div>
          <button type="button" onClick={onClose} className="tombol-halus !px-2" title="Tutup">
            <Icon name="close" className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-2">
          <div className="rounded-xl border border-white/10 bg-white/5 p-3">
            <p className="text-2xl font-extrabold text-white">{jumlahFoto}</p>
            <p className="text-[11px] text-slate-400">Foto di perangkat</p>
          </div>
          <div className="rounded-xl border border-white/10 bg-white/5 p-3">
            <p className="text-2xl font-extrabold text-white">{jumlahAlbum}</p>
            <p className="text-[11px] text-slate-400">Album</p>
          </div>
        </div>

        <dl className="mt-4 space-y-2 rounded-xl border border-white/10 bg-white/5 p-3 text-xs">
          <div className="flex justify-between gap-3">
            <dt className="text-slate-400">Service cloud</dt>
            <dd className="text-right font-medium text-slate-200">{adapterName}</dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-slate-400">Koneksi</dt>
            <dd className={online ? 'font-medium text-emerald-300' : 'font-medium text-amber-300'}>
              {online ? 'Online' : 'Offline'}
            </dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-slate-400">Sinkron terakhir</dt>
            <dd className="text-right font-medium text-slate-200">{formatDateTime(lastSyncedAt)}</dd>
          </div>
          {isSupabaseMode && (
            <div className="flex justify-between gap-3">
              <dt className="text-slate-400">Bucket Storage</dt>
              <dd className="text-right font-medium text-slate-200">{bucketName}</dd>
            </div>
          )}
        </dl>

        <button type="button" onClick={onSync} className="tombol-sekunder mt-4 w-full">
          <Icon name="refresh" className="h-4 w-4" /> Sinkronkan Sekarang
        </button>

        <div className="mt-6 rounded-2xl border border-rose-400/25 bg-rose-500/10 p-4">
          <div className="flex gap-3">
            <Icon name="reset" className="mt-0.5 h-5 w-5 shrink-0 text-rose-300" />
            <div>
              <p className="text-sm font-bold text-rose-100">Simulasi Reset HP</p>
              <p className="mt-1 text-xs leading-relaxed text-rose-100/80">
                {isSupabaseMode
                  ? 'Hanya data lokal, sesi, dan cache di perangkat ini yang dihapus. Tabel albums/photos dan bucket Storage di Supabase sengaja tidak disentuh, sehingga bisa dipulihkan dengan akun yang sama.'
                  : 'Menghapus data lokal, sesi login, dan cache perangkat seolah HP baru di-reset. Backup cloud (prefix cloudvault:cloud:) sengaja dibiarkan agar bisa dipulihkan.'}
              </p>
            </div>
          </div>

          {konfirmasiReset ? (
            <div className="mt-4 space-y-2">
              <p className="text-xs font-semibold text-rose-100">Yakin lanjutkan simulasi reset?</p>
              <button
                type="button"
                className="tombol w-full bg-rose-500 text-white hover:bg-rose-400"
                onClick={() => {
                  setKonfirmasiReset(false)
                  onReset()
                }}
              >
                Ya, reset perangkat sekarang
              </button>
              <button type="button" className="tombol-sekunder w-full" onClick={() => setKonfirmasiReset(false)}>
                Batal
              </button>
            </div>
          ) : (
            <button type="button" className="tombol-sekunder mt-4 w-full !border-rose-400/30 !text-rose-200" onClick={() => setKonfirmasiReset(true)}>
              <Icon name="reset" className="h-4 w-4" /> Simulasi Reset HP
            </button>
          )}
        </div>

        <button type="button" onClick={onKeluar} className="tombol-halus mt-3 w-full !text-slate-400">
          <Icon name="logout" className="h-4 w-4" /> Keluar dari akun
        </button>
      </div>
    </div>
  )
}
