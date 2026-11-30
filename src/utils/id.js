/** Menghasilkan id unik dengan fallback untuk browser lama / non-HTTPS. */
export function uuid() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  // Fallback UUID v4 untuk browser lama / non-HTTPS.
  const heks = '0123456789abcdef'
  const acak = Array.from({ length: 32 }, () => heks[Math.floor(Math.random() * 16)]).join('')
  return `${acak.slice(0, 8)}-${acak.slice(8, 12)}-4${acak.slice(13, 16)}-a${acak.slice(17, 20)}-${acak.slice(20, 32)}`
}

export function uid(prefix = 'id') {
  const random =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
  return `${prefix}_${random}`
}
