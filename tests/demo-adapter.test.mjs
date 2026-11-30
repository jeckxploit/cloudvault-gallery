import test from 'node:test'
import assert from 'node:assert/strict'

// Simulasi localStorage di Node sebelum adapter diimpor/dibuat.
const penyimpanan = new Map()
globalThis.localStorage = {
  getItem: (kunci) => (penyimpanan.has(kunci) ? penyimpanan.get(kunci) : null),
  setItem: (kunci, nilai) => penyimpanan.set(kunci, String(nilai)),
  removeItem: (kunci) => penyimpanan.delete(kunci),
  clear: () => penyimpanan.clear()
}

const { DemoCloudAdapter, CLOUD_KEYS, LOCAL_KEYS } = await import('../src/services/DemoCloudAdapter.js')

test('reset perangkat tidak menghapus backup cloud dan data bisa dipulihkan', async () => {
  const adapter = new DemoCloudAdapter()
  assert.equal(adapter.nama.includes('Demo'), true)

  const akun = await adapter.signIn({ email: 'demo@cloudvault.app', password: 'demo1234' })
  assert.equal(akun.email, 'demo@cloudvault.app')

  const awal = await adapter.loadSnapshot(akun.accountId)
  assert.equal(awal.photos.length, 12)

  const perubahan = {
    photos: [{ id: 'foto-baru', title: 'Foto Baru', albumId: null, createdAt: new Date().toISOString() }],
    albums: []
  }
  await adapter.saveSnapshot(akun.accountId, perubahan)

  // Simulasi reset HP: hapus semua kunci lokal, biarkan prefix cloud utuh.
  Object.values(LOCAL_KEYS).forEach((kunci) => localStorage.removeItem(kunci))
  await adapter.signOut()
  assert.equal(await adapter.getSession(), null)
  assert.equal(localStorage.getItem(CLOUD_KEYS.snapshots) !== null, true)

  // Perangkat baru: login akun sama lalu ambil snapshot dari cloud.
  const akunBaru = await adapter.signIn({ email: 'demo@cloudvault.app', password: 'demo1234' })
  const dipulihkan = await adapter.loadSnapshot(akunBaru.accountId)
  assert.equal(dipulihkan.photos.length, 1)
  assert.equal(dipulihkan.photos[0].title, 'Foto Baru')
})

test('kata sandi salah ditolak', async () => {
  const adapter = new DemoCloudAdapter()
  await assert.rejects(() => adapter.signIn({ email: 'demo@cloudvault.app', password: 'salah' }), /Email atau kata sandi salah/)
})
