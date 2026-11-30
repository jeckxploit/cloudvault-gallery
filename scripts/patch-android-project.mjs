import { createHash } from 'node:crypto'
import { readFile, writeFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const appDir = resolve(root, 'twa/app')
const manifestPath = resolve(appDir, 'src/main/AndroidManifest.xml')
const gradlePath = resolve(appDir, 'build.gradle')
const signingPath = resolve(appDir, 'signing.gradle')
const twaManifestPath = resolve(root, 'twa/twa-manifest.json')

// Bubblewrap menyertakan namespace di build.gradle. Buang atribut package agar tidak ada
// definisi ganda/conflict saat AGP menggabungkan manifest.
const manifest = await readFile(manifestPath, 'utf8')
const tanpaPackage = manifest
  .replace(/<!-- The "package" attribute[\s\S]*?-->/, '<!-- Namespace/applicationId berasal dari build.gradle; tanpa atribut package. -->')
  .replace(/(\<manifest\b[^>]*?)\s+package="[^"]*"/, '$1')
await writeFile(manifestPath, tanpaPackage)

// Kembalikan URL manifest produksi setelah Bubblewrap selesai mengunduh versi lokal.
const twaManifest = JSON.parse(await readFile(twaManifestPath, 'utf8'))
const produksiManifestUrl = `https://${twaManifest.host}/manifest.json`
const lokalManifestUrl = String(twaManifest.webManifestUrl || '')
twaManifest.webManifestUrl = produksiManifestUrl
const manifestTersimpan = `${JSON.stringify(twaManifest, null, 2)}\n`
await writeFile(twaManifestPath, manifestTersimpan)
await writeFile(
  resolve(root, 'twa/manifest-checksum.txt'),
  createHash('sha1').update(manifestTersimpan).digest('hex')
)

const escapeGroovy = (nilai) => String(nilai).replace(/\\/g, '\\\\').replace(/'/g, "\\'")
const storePassword = escapeGroovy(process.env.ANDROID_SIGNING_STORE_PASSWORD || 'android')
const keyPassword = escapeGroovy(process.env.ANDROID_SIGNING_KEY_PASSWORD || 'android')
const keyAlias = escapeGroovy(process.env.ANDROID_SIGNING_KEY_ALIAS || 'cloudvault')

const signingGradle = `// Dibuat otomatis oleh scripts/patch-android-project.mjs.
android {
    signingConfigs {
        ci {
            storeFile file('../android.keystore')
            storePassword '${storePassword}'
            keyAlias '${keyAlias}'
            keyPassword '${keyPassword}'
        }
    }
    buildTypes {
        debug {
            signingConfig signingConfigs.ci
        }
        release {
            minifyEnabled true
            signingConfig signingConfigs.ci
        }
    }
}
`
await writeFile(signingPath, signingGradle)

let gradle = await readFile(gradlePath, 'utf8')
if (lokalManifestUrl && lokalManifestUrl !== produksiManifestUrl) {
  gradle = gradle.split(lokalManifestUrl).join(produksiManifestUrl)
}
if (!gradle.includes("apply from: 'signing.gradle'")) {
  gradle = `${gradle.trimEnd()}\n\napply from: 'signing.gradle'\n`
}
await writeFile(gradlePath, gradle)

console.log('Manifest Android dibersihkan, URL manifest produksi dipulihkan, signing dikonfigurasi.')
