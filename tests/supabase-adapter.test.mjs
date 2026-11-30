import test from 'node:test'
import assert from 'node:assert/strict'

// Di lingkungan Node tes tidak ada import.meta.env, jadi Supabase dianggap belum dikonfigurasi.
const {
  supabase,
  isSupabaseConfigured: supabaseConfigured,
  bucketName,
  AUTH_STORAGE_KEY
} = await import('../src/lib/supabase.js')
const { modeAktif, isDemoMode } = await import('../src/config/env.js')
const { SupabaseCloudAdapter } = await import('../src/services/SupabaseCloudAdapter.js')

test('fallback aman ketika env Supabase kosong', () => {
  assert.equal(supabaseConfigured, false)
  assert.equal(supabase, null)
  assert.equal(modeAktif, 'demo')
  assert.equal(isDemoMode, true)
  assert.equal(bucketName, 'gallery-photos')
  assert.match(AUTH_STORAGE_KEY, /cloudvault/)
})

test('SupabaseCloudAdapter punya kontrak lengkap dan error ramah bila belum dikonfigurasi', async () => {
  const adapter = new SupabaseCloudAdapter()
  assert.equal(adapter.mode, 'record')
  assert.match(adapter.nama, /Supabase/)

  for (const method of [
    'signIn',
    'signUp',
    'signOut',
    'getSession',
    'fetchAlbums',
    'fetchPhotos',
    'createAlbum',
    'uploadPhoto',
    'downloadPhoto',
    'deletePhoto',
    'updatePhoto',
    'setFavorite'
  ]) {
    assert.equal(typeof adapter[method], 'function', `${method} harus ada`)
  }

  await assert.rejects(
    () => adapter.signIn({ email: 'x@y.com', password: 'rahasia' }),
    /Supabase belum dikonfigurasi/
  )
})
