import { useState } from 'react'
import { config, isDemoMode, isSupabaseMode } from '../config/env.js'
import { Icon } from './Icons.jsx'

const AKUN_DEMO = [
  { email: 'demo@cloudvault.app', password: 'demo1234', label: 'Nadia · 12 foto' },
  { email: 'traveler@cloudvault.app', password: 'liburan123', label: 'Rangga · 3 foto' }
]

/** Layar masuk/daftar sekaligus layar "perangkat baru" setelah simulasi reset. */
export function AuthScreen({ resetInfo, authLoading, onMasuk, onDaftar, pwa }) {
  const [tab, setTab] = useState('masuk')
  const [email, setEmail] = useState(isDemoMode ? AKUN_DEMO[0].email : '')
  const [password, setPassword] = useState(isDemoMode ? AKUN_DEMO[0].password : '')
  const [tampilSandi, setTampilSandi] = useState(false)
  const [infoDaftar, setInfoDaftar] = useState('')

  const kirim = async (event) => {
    event.preventDefault()
    setInfoDaftar('')
    const hasil =
      tab === 'daftar' && isSupabaseMode
        ? await onDaftar?.({ email, password })
        : await onMasuk({ email, password })
    if (hasil?.needsConfirmation) setInfoDaftar(hasil.message || 'Cek email untuk konfirmasi akun.')
  }

  const masukCepat = async (akun) => {
    setEmail(akun.email)
    setPassword(akun.password)
    await onMasuk({ email: akun.email, password: akun.password })
  }

  const labelMode = isSupabaseMode ? 'Supabase' : isDemoMode ? 'Mode Demo' : 'REST API'

  return (
    <div className="mx-auto flex min-h-screen max-w-6xl flex-col items-center justify-center gap-8 px-4 py-10 lg:flex-row lg:gap-14">
      <div className="w-full max-w-lg">
        <div className="mb-7 flex items-center gap-3">
          <div className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-brand-500 to-sky-500 shadow-glow">
            <Icon name="cloudCheck" className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold text-white sm:text-2xl">{config.appName}</h1>
            <p className="text-xs text-slate-400">Galeri foto dengan backup cloud otomatis</p>
          </div>
        </div>

        <h2 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
          {resetInfo ? 'Perangkat baru siap digunakan' : 'Fotomu aman, di mana pun'}
        </h2>
        <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
          {resetInfo
            ? 'Data lokal sudah dibersihkan. Masuk dengan akun yang sama, lalu pulihkan galeri dari cloud dalam sekali ketuk.'
            : isSupabaseMode
              ? 'Masuk atau daftar dengan akun Supabase. Foto dan album tersimpan di database & Storage, bukan hanya di perangkat ini.'
              : 'Masuk dengan akun cloud yang sama di perangkat mana pun. Album, catatan, dan favorit akan kembali otomatis.'}
        </p>

        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          {[
            { ikon: 'install', judul: 'Pasang PWA', isi: 'Buka seperti aplikasi native' },
            { ikon: 'cloudUp', judul: 'Backup otomatis', isi: 'Setiap perubahan tersimpan' },
            { ikon: 'restore', judul: 'Pulihkan instan', isi: 'Setelah reset / ganti HP' }
          ].map((item) => (
            <div key={item.judul} className="panel p-3.5">
              <Icon name={item.ikon} className="h-5 w-5 text-brand-300" />
              <p className="mt-2 text-sm font-bold text-white">{item.judul}</p>
              <p className="mt-0.5 text-[11px] leading-relaxed text-slate-400">{item.isi}</p>
            </div>
          ))}
        </div>

        {pwa.isInstallable && (
          <button type="button" onClick={pwa.install} className="tombol-sekunder mt-5">
            <Icon name="install" className="h-4 w-4" /> Instal aplikasi dulu
          </button>
        )}
      </div>

      <div className="panel w-full max-w-md p-6 sm:p-7">
        {resetInfo && (
          <div className="mb-5 flex gap-3 rounded-xl border border-emerald-400/25 bg-emerald-400/10 p-3 text-sm text-emerald-200">
            <Icon name="check" className="mt-0.5 h-4 w-4 shrink-0" />
            <span>
              Simulasi reset berhasil. Data lokal & sesi dibersihkan,{' '}
              <strong>{isSupabaseMode ? 'data di Supabase tetap utuh' : 'backup cloud tetap utuh'}</strong>.
            </span>
          </div>
        )}

        <div className="mb-5 flex items-center justify-between gap-3">
          <h3 className="text-lg font-bold text-white">Akun CloudVault</h3>
          <span className="rounded-full border border-brand-400/30 bg-brand-500/15 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-brand-300">
            {labelMode}
          </span>
        </div>

        {isSupabaseMode && (
          <div className="mb-5 grid grid-cols-2 gap-1 rounded-xl border border-white/10 bg-white/5 p-1">
            {[
              { id: 'masuk', label: 'Masuk' },
              { id: 'daftar', label: 'Daftar' }
            ].map((pilihan) => (
              <button
                key={pilihan.id}
                type="button"
                onClick={() => {
                  setTab(pilihan.id)
                  setInfoDaftar('')
                }}
                className={`rounded-lg py-2 text-xs font-bold transition ${
                  tab === pilihan.id ? 'bg-brand-600 text-white shadow-glow' : 'text-slate-300 hover:bg-white/10'
                }`}
              >
                {pilihan.label}
              </button>
            ))}
          </div>
        )}

        <form onSubmit={kirim} className="space-y-4">
          <div>
            <label className="label" htmlFor="email">Email</label>
            <div className="relative">
              <Icon name="user" className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-500" />
              <input
                id="email"
                type="email"
                required
                autoComplete="username"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="input !pl-9"
                placeholder="nama@email.com"
              />
            </div>
          </div>
          <div>
            <label className="label" htmlFor="password">Kata sandi</label>
            <div className="relative">
              <Icon name="lock" className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-500" />
              <input
                id="password"
                type={tampilSandi ? 'text' : 'password'}
                required
                minLength={isSupabaseMode && tab === 'daftar' ? 6 : undefined}
                autoComplete={isSupabaseMode && tab === 'daftar' ? 'new-password' : 'current-password'}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="input !pl-9 !pr-16"
                placeholder="••••••••"
              />
              <button
                type="button"
                onClick={() => setTampilSandi((nilai) => !nilai)}
                className="absolute right-2 top-1.5 rounded-lg px-2 py-1 text-[11px] font-semibold text-slate-400 hover:text-white"
              >
                {tampilSandi ? 'Sembunyi' : 'Lihat'}
              </button>
            </div>
          </div>
          <button type="submit" disabled={authLoading} className="tombol-utama w-full !py-3">
            <Icon name={authLoading ? 'refresh' : 'arrowRight'} className={`h-4 w-4 ${authLoading ? 'animate-spin' : ''}`} />
            {authLoading
              ? 'Memproses…'
              : tab === 'daftar' && isSupabaseMode
                ? 'Daftar & Sinkronisasi'
                : 'Masuk & Sinkronisasi'}
          </button>
        </form>

        {infoDaftar && (
          <div className="mt-4 flex gap-2 rounded-xl border border-emerald-400/25 bg-emerald-400/10 p-3 text-xs leading-relaxed text-emerald-200">
            <Icon name="check" className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{infoDaftar}</span>
          </div>
        )}

        {isSupabaseMode ? (
          <p className="mt-4 text-[11px] leading-relaxed text-slate-500">
            Autentikasi memakai Supabase Auth. Jika proyek mengaktifkan konfirmasi email, klik tautan di email
            terlebih dahulu sebelum masuk. Sesi tersimpan persisten di perangkat ini.
          </p>
        ) : (
          <>
            <div className="my-5 flex items-center gap-3 text-[11px] uppercase tracking-wide text-slate-500">
              <span className="h-px flex-1 bg-white/10" /> Akun demo <span className="h-px flex-1 bg-white/10" />
            </div>
            <div className="space-y-2">
              {AKUN_DEMO.map((akun) => (
                <button
                  key={akun.email}
                  type="button"
                  disabled={authLoading}
                  onClick={() => masukCepat(akun)}
                  className="flex w-full items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-left transition hover:border-brand-400/40 hover:bg-white/10 disabled:opacity-50"
                >
                  <Icon name="sparkles" className="h-4 w-4 shrink-0 text-brand-300" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-xs font-semibold text-white">{akun.email}</span>
                    <span className="block text-[11px] text-slate-400">{akun.label} · sandi: {akun.password}</span>
                  </span>
                  <Icon name="chevronRight" className="h-4 w-4 text-slate-500" />
                </button>
              ))}
            </div>
            <p className="mt-4 text-[11px] leading-relaxed text-slate-500">
              Mode demo menyimpan “cloud” di browser perangkat ini. Isi variabel Supabase di `.env` untuk
              memakai akun & penyimpanan sungguhan.
            </p>
          </>
        )}
      </div>
    </div>
  )
}
