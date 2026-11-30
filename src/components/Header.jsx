import { config } from '../config/env.js'
import { inisial } from '../utils/format.js'
import { Icon } from './Icons.jsx'
import { StatusPill } from './StatusPill.jsx'

export function Header({ status, account, pwa, onBukaAkun }) {
  return (
    <header className="sticky top-0 z-30 border-b border-white/10 bg-ink-950/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-3 py-3 sm:px-6">
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-brand-500 to-sky-500 shadow-glow">
            <Icon name="cloudCheck" className="h-5 w-5 text-white" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-extrabold tracking-tight text-white sm:text-base">
              {config.appName}
            </p>
            <p className="hidden text-[11px] text-slate-400 sm:block">Foto aman, pulihkan kapan saja</p>
          </div>
        </div>

        <div className="ml-auto flex items-center gap-2">
          <StatusPill status={status} />
          {pwa.isInstallable && (
            <button type="button" className="tombol-sekunder !px-2.5" onClick={pwa.install} title="Instal aplikasi">
              <Icon name="install" className="h-4 w-4" />
              <span className="hidden lg:inline">Instal</span>
            </button>
          )}
          <button
            type="button"
            onClick={onBukaAkun}
            className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 p-1 pr-1 transition hover:bg-white/10 sm:pr-3"
            title="Profil & pengaturan"
          >
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-brand-600/30 text-xs font-bold text-brand-300">
              {inisial(account?.name || 'Pengguna')}
            </span>
            <span className="hidden max-w-24 truncate text-xs font-semibold text-slate-200 lg:block">
              {account?.name}
            </span>
          </button>
        </div>
      </div>
    </header>
  )
}
