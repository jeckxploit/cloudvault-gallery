import { CloudStorageAdapter } from './CloudStorageAdapter.js'

const KUNCI_SESI = 'cloudvault:rest:session:v1'

/**
 * Adapter untuk backend REST sungguhan.
 *
 * Endpoint yang diharapkan:
 *   POST /auth/login              -> { accountId, email, name, token }
 *   GET  /snapshots/:accountId    -> { photos, albums, updatedAt } | 404
 *   PUT  /snapshots/:accountId    -> { updatedAt }
 *
 * Endpoint ini bisa berupa Supabase Edge Function, Cloudflare Worker, Firebase
 * Function, atau API milik sendiri. Lihat README untuk contoh pemetaannya.
 */
export class RestCloudAdapter extends CloudStorageAdapter {
  get nama() {
    return 'Cloud REST'
  }

  constructor({ apiUrl, apiToken = '' }) {
    super()
    if (!apiUrl) {
      throw new Error('VITE_CLOUD_API_URL wajib diisi ketika VITE_CLOUD_MODE=rest.')
    }
    this.apiUrl = apiUrl.replace(/\/$/, '')
    this.apiToken = apiToken
  }

  async permintaan(path, opsi = {}) {
    const sesi = this.sessionTersimpan()
    const token = opsi.token || sesi?.token || this.apiToken
    const respons = await fetch(`${this.apiUrl}${path}`, {
      ...opsi,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(opsi.headers || {})
      }
    })

    if (respons.status === 404 && opsi.izinkan404) return null
    if (!respons.ok) {
      const isi = await respons.text().catch(() => '')
      throw new Error(`Cloud API error ${respons.status}: ${isi.slice(0, 160) || respons.statusText}`)
    }
    if (respons.status === 204) return null
    return respons.json()
  }

  sessionTersimpan() {
    try {
      const mentah = localStorage.getItem(KUNCI_SESI)
      return mentah ? JSON.parse(mentah) : null
    } catch {
      return null
    }
  }

  async signIn({ email, password }) {
    const hasil = await this.permintaan('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
      token: this.apiToken,
      izinkan404: false
    })
    if (!hasil?.accountId) throw new Error('Respons login tidak valid dari server.')
    localStorage.setItem(KUNCI_SESI, JSON.stringify(hasil))
    return hasil
  }

  async signOut() {
    localStorage.removeItem(KUNCI_SESI)
  }

  async getSession() {
    return this.sessionTersimpan()
  }

  async loadSnapshot(accountId) {
    return this.permintaan(`/snapshots/${encodeURIComponent(accountId)}`, { izinkan404: true })
  }

  async saveSnapshot(accountId, snapshot) {
    const hasil = await this.permintaan(`/snapshots/${encodeURIComponent(accountId)}`, {
      method: 'PUT',
      body: JSON.stringify(snapshot)
    })
    return hasil || { updatedAt: new Date().toISOString() }
  }
}
