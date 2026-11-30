import { createClient } from '@supabase/supabase-js'
import { config, isSupabaseConfigured } from '../config/env.js'

export { isSupabaseConfigured }

/** Storage key untuk sesi Supabase di browser (nama khusus agar mudah dibersihkan saat reset). */
export const AUTH_STORAGE_KEY = 'cloudvault-supabase-auth'

/**
 * Klien Supabase tunggal. Bernilai null ketika env belum diisi,
 * sehingga aplikasi tetap bisa berjalan dalam mode demo/offline.
 */
export const supabase = isSupabaseConfigured
  ? createClient(config.supabaseUrl, config.supabaseKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        storageKey: AUTH_STORAGE_KEY
      },
      global: {
        headers: { 'X-Client-Info': 'cloudvault-gallery' }
      }
    })
  : null

export const bucketName = config.supabaseBucket
export const bucketPublic = config.supabaseBucketPublic

/** Mengambil klien atau melempar pesan yang ramah untuk UI. */
export function pastikanSupabase() {
  if (!supabase) {
    throw new Error(
      'Supabase belum dikonfigurasi. Isi VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY di file .env.'
    )
  }
  return supabase
}
