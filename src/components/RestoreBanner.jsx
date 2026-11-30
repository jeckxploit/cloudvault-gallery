import { formatDate } from '../utils/format.js'
import { Icon } from './Icons.jsx'

/** Muncul ketika perangkat baru/login ulang mendapati backup cloud. */
export function RestoreBanner({ cloudInfo, account, onPulihkan, loading }) {
  const jumlahFoto = cloudInfo?.photos?.length ?? 0
  const jumlahAlbum = cloudInfo?.albums?.length ?? 0
  const contoh = (cloudInfo?.photos ?? []).slice(0, 5)

  return (
    <section className="panel relative mb-6 overflow-hidden border-amber-400/30 bg-gradient-to-br from-amber-500/15 via-ink-900/90 to-brand-600/15 p-5 sm:p-7">
      <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-amber-400/10 blur-3xl" />
      <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center">
        <div className="min-w-0 flex-1">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-amber-300/30 bg-amber-400/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-amber-200">
            <Icon name="info" className="h-3.5 w-3.5" /> Perangkat baru terdeteksi
          </div>
          <h2 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
            Perlu Pulihkan Data
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-300">
            Data lokal di perangkat ini kosong, tetapi backup cloud untuk{' '}
            <span className="font-semibold text-white">{account?.email}</span> masih aman. Pulihkan untuk
            mengembalikan seluruh foto, catatan, favorit, dan album sekaligus.
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
            <span className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 font-semibold text-slate-200">
              {jumlahFoto} foto
            </span>
            <span className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 font-semibold text-slate-200">
              {jumlahAlbum} album
            </span>
            <span className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-slate-300">
              Backup terakhir: {formatDate(cloudInfo?.updatedAt)}
            </span>
          </div>

          <button
            type="button"
            disabled={loading}
            onClick={onPulihkan}
            className="tombol-utama mt-5 !bg-amber-500 !text-slate-950 hover:!bg-amber-400"
          >
            <Icon name={loading ? 'refresh' : 'restore'} className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            {loading ? 'Memulihkan…' : 'Pulihkan Data dari Cloud'}
          </button>
          <p className="mt-2 text-[11px] text-slate-400">
            Pemulihan instan: metadata diambil dari cloud, tanpa mengunggah ulang foto dari perangkat.
          </p>
        </div>

        {contoh.length > 0 && (
          <div className="flex shrink-0 gap-2">
            {contoh.map((foto) => (
              <img
                key={foto.id}
                src={foto.src}
                alt={foto.title}
                className="h-20 w-14 rounded-lg border border-white/10 object-cover shadow-lg sm:h-28 sm:w-20"
              />
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
