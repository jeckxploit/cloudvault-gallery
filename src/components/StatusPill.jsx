import { Icon } from './Icons.jsx'

const STATUS = {
  synced: {
    label: 'Tersinkronisasi',
    kelas: 'border-emerald-400/25 bg-emerald-400/10 text-emerald-300',
    titik: 'bg-emerald-400',
    ikon: 'cloudCheck'
  },
  saving: {
    label: 'Menyimpan…',
    kelas: 'border-amber-400/25 bg-amber-400/10 text-amber-300',
    titik: 'bg-amber-300 animate-pulse',
    ikon: 'cloudUp'
  },
  offline: {
    label: 'Offline',
    kelas: 'border-slate-400/25 bg-slate-400/10 text-slate-300',
    titik: 'bg-slate-400',
    ikon: 'wifiOff'
  },
  'needs-restore': {
    label: 'Perlu Pulih',
    kelas: 'border-amber-400/30 bg-amber-400/15 text-amber-200',
    titik: 'bg-amber-400 animate-pulse',
    ikon: 'restore'
  }
}

export function StatusPill({ status }) {
  const info = STATUS[status] ?? STATUS.offline
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-[11px] font-semibold sm:text-xs ${info.kelas}`}
      title={`Status cloud: ${info.label}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${info.titik}`} />
      <Icon name={info.ikon} className="hidden h-3.5 w-3.5 sm:block" />
      <span className="hidden sm:inline">{info.label}</span>
      <span className="sm:hidden">{info.label === 'Tersinkronisasi' ? 'Sinkron' : info.label}</span>
    </span>
  )
}
