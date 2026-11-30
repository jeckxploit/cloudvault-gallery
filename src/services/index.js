import { config, isSupabaseConfigured } from '../config/env.js'
import { DemoCloudAdapter } from './DemoCloudAdapter.js'
import { RestCloudAdapter } from './RestCloudAdapter.js'
import { SupabaseCloudAdapter } from './SupabaseCloudAdapter.js'

/**
 * Pabrik adapter — satu tempat untuk mengganti backend.
 * Supabase diprioritaskan bila URL + key tersedia; jika tidak, aplikasi
 * tetap memakai DemoCloudAdapter (mode demo/offline) atau RestCloudAdapter.
 */
export function createCloudAdapter() {
  if (isSupabaseConfigured) return new SupabaseCloudAdapter()
  if (config.cloudMode === 'rest') return new RestCloudAdapter(config)
  return new DemoCloudAdapter()
}

export const cloudAdapter = createCloudAdapter()
