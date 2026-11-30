import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const templatePath = resolve(root, 'config/twa-manifest.json')
const projectDir = resolve(root, 'twa')
const manifestPath = resolve(projectDir, 'twa-manifest.json')

function normalisasiHost(nilai) {
  const teks = String(nilai || 'cloudvault-gallery.vercel.app').trim()
  try {
    const url = new URL(teks.includes('://') ? teks : `https://${teks}`)
    return url.host
  } catch {
    return teks.replace(/^https?:\/\//, '').split('/')[0]
  }
}

function normalisasiRute(nilai) {
  return String(nilai || '/').startsWith('/') ? String(nilai) : `/${nilai}`
}

await mkdir(projectDir, { recursive: true })
if (!existsSync(manifestPath)) await copyFile(templatePath, manifestPath)

const manifest = JSON.parse(await readFile(manifestPath, 'utf8'))
const pkg = JSON.parse(await readFile(resolve(root, 'package.json'), 'utf8'))
const host = normalisasiHost(process.env.TWA_HOST)
const iconBase = String(process.env.TWA_ICON_BASE || 'http://127.0.0.1:4173').replace(/\/$/, '')
const asal = `https://${host}`
const runNumber = Number(process.env.GITHUB_RUN_NUMBER || 0)

manifest.packageId = 'app.vercel.cloudvault_gallery.twa'
manifest.host = host
manifest.name = 'CloudVault Gallery'
manifest.launcherName = 'CloudVault'
manifest.startUrl = '/'
manifest.display = 'standalone'
manifest.minSdkVersion = 24
manifest.signingKey = { path: './android.keystore', alias: 'android' }
// Saat generate, Bubblewrap mengunduh manifest dari URL ini. Server lokal dipakai agar
// build tidak bergantung pada deploy produksi; patch-android-project mengembalikannya
// ke URL produksi setelah proyek Android dibuat.
manifest.webManifestUrl = `${iconBase}/manifest.json`
manifest.fullScopeUrl = `${asal}/`
manifest.iconUrl = `${iconBase}/icons/icon-512.png`
manifest.maskableIconUrl = `${iconBase}/icons/icon-512-maskable.png`
manifest.appVersion = pkg.version
manifest.appVersionCode = runNumber > 0 ? runNumber : (manifest.appVersionCode || 1)
manifest.shortcuts = (manifest.shortcuts || []).map((shortcut) => ({
  ...shortcut,
  url: `${asal}${normalisasiRute(shortcut.url)}`,
  chosenIconUrl: `${iconBase}/icons/icon-192.png`
}))

await writeFile(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`)

console.log(`TWA manifest siap: ${manifestPath}`)
console.log(`Package: ${manifest.packageId} | Host: ${host} | minSdkVersion: ${manifest.minSdkVersion}`)
