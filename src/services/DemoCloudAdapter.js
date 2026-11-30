import { CloudStorageAdapter } from './CloudStorageAdapter.js'
import { buatSnapshotDemoTraveler, buatSnapshotDemoUtama } from '../data/seed.js'

/**
 * Kunci penyimpanan.
 * Prefix `cloudvault:cloud:` = "server cloud" simulasi dan SENGAJA tidak dihapus
 * oleh fitur Simulasi Reset HP. Prefix `cloudvault:local:` = data perangkat.
 */
export const CLOUD_KEYS = {
  users: 'cloudvault:cloud:users:v1',
  snapshots: 'cloudvault:cloud:snapshots:v1'
}

export const LOCAL_KEYS = {
  data: 'cloudvault:local:gallery:v1',
  session: 'cloudvault:local:session:v1',
  meta: 'cloudvault:local:meta:v1',
  installDismissed: 'cloudvault:local:install-dismissed:v1'
}

const PENGGUNA_DEFAULT = [
  { accountId: 'acct-demo-utama', email: 'demo@cloudvault.app', password: 'demo1234', name: 'Nadia Putri' },
  { accountId: 'acct-demo-traveler', email: 'traveler@cloudvault.app', password: 'liburan123', name: 'Rangga Wijaya' }
]

function baca(kunci, fallback) {
  try {
    const mentah = localStorage.getItem(kunci)
    return mentah ? JSON.parse(mentah) : fallback
  } catch {
    return fallback
  }
}

function tulis(kunci, nilai) {
  localStorage.setItem(kunci, JSON.stringify(nilai))
}

function jeda(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function salin(nilai) {
  return nilai ? JSON.parse(JSON.stringify(nilai)) : null
}

function akunPublik(pengguna) {
  if (!pengguna) return null
  return {
    accountId: pengguna.accountId,
    email: pengguna.email,
    name: pengguna.name,
    token: `demo-token-${pengguna.accountId}`
  }
}

/**
 * Adapter demo: memakai localStorage sebagai pengganti database cloud.
 * Cocok untuk menguji alur reset/pulihkan tanpa backend sungguhan.
 */
export class DemoCloudAdapter extends CloudStorageAdapter {
  get nama() {
    return 'Demo Cloud (localStorage)'
  }

  constructor() {
    super()
    this.pastikanDataAwal()
  }

  // Menyiapkan akun dan backup contoh persis sekali, termasuk setelah reset perangkat.
  pastikanDataAwal() {
    let pengguna = baca(CLOUD_KEYS.users, null)
    let snapshot = baca(CLOUD_KEYS.snapshots, null)

    if (!Array.isArray(pengguna) || pengguna.length === 0) {
      pengguna = PENGGUNA_DEFAULT.map((item) => ({ ...item }))
      tulis(CLOUD_KEYS.users, pengguna)
    }

    if (!snapshot || typeof snapshot !== 'object') {
      snapshot = {
        [PENGGUNA_DEFAULT[0].accountId]: buatSnapshotDemoUtama(),
        [PENGGUNA_DEFAULT[1].accountId]: buatSnapshotDemoTraveler()
      }
      tulis(CLOUD_KEYS.snapshots, snapshot)
    }

    // Backward compatible: pastikan akun baru tetap punya snapshot kosong.
    let berubah = false
    for (const item of pengguna) {
      if (!snapshot[item.accountId]) {
        snapshot[item.accountId] = { photos: [], albums: [], updatedAt: new Date().toISOString() }
        berubah = true
      }
    }
    if (berubah) tulis(CLOUD_KEYS.snapshots, snapshot)
  }

  async signIn({ email, password }) {
    await jeda(420)
    const emailBersih = String(email || '').trim().toLowerCase()
    const pengguna = baca(CLOUD_KEYS.users, []).find(
      (item) => item.email.toLowerCase() === emailBersih && item.password === password
    )
    if (!pengguna) {
      throw new Error('Email atau kata sandi salah. Gunakan akun demo yang tertera di layar.')
    }
    tulis(LOCAL_KEYS.session, { accountId: pengguna.accountId, masukPada: new Date().toISOString() })
    return akunPublik(pengguna)
  }

  async signOut() {
    localStorage.removeItem(LOCAL_KEYS.session)
    await jeda(120)
  }

  async getSession() {
    const sesi = baca(LOCAL_KEYS.session, null)
    if (!sesi?.accountId) return null
    const pengguna = baca(CLOUD_KEYS.users, []).find((item) => item.accountId === sesi.accountId)
    return akunPublik(pengguna)
  }

  async loadSnapshot(accountId) {
    await jeda(320)
    const semua = baca(CLOUD_KEYS.snapshots, {})
    return salin(semua[accountId] ?? null)
  }

  async saveSnapshot(accountId, snapshot) {
    await jeda(520)
    const semua = baca(CLOUD_KEYS.snapshots, {})
    const updatedAt = new Date().toISOString()
    semua[accountId] = {
      photos: snapshot.photos ?? [],
      albums: snapshot.albums ?? [],
      updatedAt
    }
    tulis(CLOUD_KEYS.snapshots, semua)
    return { updatedAt }
  }
}
