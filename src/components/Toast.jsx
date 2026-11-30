import { Icon } from './Icons.jsx'

const GAYA = {
  info: 'border-brand-400/30 bg-brand-600/90 text-white',
  success: 'border-emerald-400/30 bg-emerald-600/90 text-white',
  warning: 'border-amber-400/30 bg-amber-500/90 text-slate-950',
  error: 'border-rose-400/30 bg-rose-600/90 text-white'
}

const IKON = { info: 'info', success: 'check', warning: 'info', error: 'info' }

export function Toast({ toast, onTutup }) {
  if (!toast) return null
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-[60] flex justify-center px-4">
      <div
        className={`pointer-events-auto flex max-w-md items-start gap-2.5 rounded-xl border px-4 py-3 text-sm font-medium shadow-2xl backdrop-blur animate-fade-in ${GAYA[toast.jenis] || GAYA.info}`}
        role="status"
      >
        <Icon name={IKON[toast.jenis] || 'info'} className="mt-0.5 h-4 w-4 shrink-0" />
        <span className="flex-1 leading-snug">{toast.pesan}</span>
        <button type="button" onClick={onTutup} className="rounded p-0.5 opacity-70 hover:opacity-100" title="Tutup notifikasi">
          <Icon name="close" className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  )
}
