/**
 * Pembaca variabel lingkungan dengan nilai default yang aman.
 * Semua variabel harus diawali VITE_ agar tersedia di sisi browser.
 *
 * Prioritas mode: supabase > rest > demo.
 * Jika URL/key Supabase belum diisi, aplikasi otomatis memakai mode demo/offline.
 */
const env = import.meta.env ?? {}

const supabaseUrl = String(env.VITE_SUPABASE_URL || '').trim()
const supabaseKey = String(
  env.VITE_SUPABASE_ANON_KEY || env.VITE_SUPABASE_PUBLISHABLE_KEY || ''
).trim()

export const config = {
  // mode lama: demo | rest (dipakai bila Supabase tidak dikonfigurasi)
  cloudMode: (env.VITE_CLOUD_MODE || 'demo').trim().toLowerCase(),
  appName: env.VITE_APP_NAME || 'CloudVault Gallery',
  apiUrl: (env.VITE_CLOUD_API_URL || '').replace(/\/$/, ''),
  apiToken: env.VITE_CLOUD_API_TOKEN || '',

  // Supabase
  supabaseUrl,
  supabaseKey,
  supabaseBucket: String(env.VITE_SUPABASE_BUCKET || 'gallery-photos').trim(),
  // false = private bucket (memakai signed URL); true = publik (getPublicUrl)
  supabaseBucketPublic: /^(true|1|ya)$/i.test(String(env.VITE_SUPABASE_BUCKET_PUBLIC || ''))
}

/** Kunci publishable/anon tersedia => autentikasi & data sungguhan aktif. */
export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseKey)

export const modeAktif = isSupabaseConfigured
  ? 'supabase'
  : config.cloudMode === 'rest'
    ? 'rest'
    : 'demo'

export const isSupabaseMode = modeAktif === 'supabase'
export const isDemoMode = modeAktif === 'demo'
