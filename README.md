# CloudVault Gallery

Galeri foto **Progressive Web App (PWA)** berbahasa Indonesia dengan **backup cloud**, **sinkronisasi otomatis**, dan **pemulihan instan** setelah HP di-reset atau ganti perangkat.

> Mode bawaan adalah **mode demo**: seluruh data "cloud" disimulasikan di `localStorage` dengan prefix `cloudvault:cloud:` sehingga alur reset → login → pulihkan bisa diuji tanpa backend. Adapter sudah disiapkan untuk diganti ke Supabase / Firebase / Cloudflare R2 atau REST API sendiri.

---

## 1. Menjalankan di WSL + VS Code

### Prasyarat
- WSL 2 dengan Ubuntu (sudah teruji di Ubuntu 26.04).
- Node.js 20+ dan npm. Jika `node` belum dikenali di WSL tetapi `node.exe` ada (install Node di Windows), tambahkan shim berikut sekali saja:

  ```bash
  mkdir -p ~/.local/bin
  printf '#!/bin/sh\nexec "/mnt/c/Program Files/nodejs/node.exe" "$@"\n' > ~/.local/bin/node
  chmod +x ~/.local/bin/node
  echo 'export PATH="$HOME/.local/bin:$PATH"' >> ~/.bashrc
  source ~/.bashrc
  node --version
  ```

  Alternatif lebih rapi: install Node langsung di WSL dengan `nvm install 22`. Ini juga disarankan bila `npm install` menghasilkan error `UNC paths are not supported` / `C:\Windows\install.js` — itu berarti npm Windows yang terpakai, bukan npm Linux.

### Langkah
```bash
cd /home/jeck/Galery
cp .env.example .env
npm install
npm run dev
```

Buka <http://localhost:5173> dari browser di Windows. Vite sudah dikonfigurasi `host: true`, jadi HP di jaringan yang sama juga bisa membuka `http://<IP-WSL>:5173`.

Di VS Code:
1. Buka folder ini dengan **Remote - WSL** (`code .` dari terminal WSL).
2. Terminal → New Terminal (harus bertanda `wsl: Ubuntu`).
3. Jalankan `npm run dev`, lalu gunakan port forwarding VS Code atau buka langsung di browser.

### Perintah lain
```bash
npm run build     # build produksi ke folder dist/
npm run preview   # menyajikan build produksi di http://localhost:4173
npm test          # tes smoke untuk utilitas murni
npm run icons     # membuat ulang ikon PWA PNG (192/512/maskable)
```

> **Catatan PWA:** fitur install hanya muncul di `localhost` atau HTTPS. Untuk uji dari HP, serve build lewat HTTPS (mis. Cloudflare Pages, Netlify, Vercel, atau `https://<ip>` dengan sertifikat valid).

---

## 2. Akun demo

| Email | Kata sandi | Isi cloud |
| --- | --- | --- |
| `demo@cloudvault.app` | `demo1234` | 12 foto contoh + 3 album |
| `traveler@cloudvault.app` | `liburan123` | 3 foto perjalanan |

Keduanya tersimpan di "cloud" simulasi sehingga tetap ada setelah simulasi reset.

---

## 3. Alur uji "Reset HP / Perangkat Baru → Pulihkan"

1. Buka aplikasi, masuk dengan `demo@cloudvault.app` / `demo1234`.
2. Tambah foto / album, tunggu status berubah menjadi **Tersinkronisasi**.
3. Buka menu profil (pojok kanan atas) → **Simulasi Reset HP**.
   - Yang dihapus: data lokal galeri, sesi login, dan cache runtime.
   - Yang **tidak** dihapus: snapshot cloud (prefix `cloudvault:cloud:`).
4. Aplikasi kembali ke layar "Perangkat baru". Masuk dengan **email yang sama**.
5. Banner kuning **"Perlu Pulihkan Data"** muncul → klik **Pulihkan Data dari Cloud**.
6. Foto, catatan, favorit, dan album kembali dalam beberapa milidetik. Status kembali **Tersinkronisasi**.

Simulasi kehilangan perangkat juga bisa dilakukan dengan membuka URL aplikasi di browser/profile lain, menginstal PWA, lalu login dengan akun yang sama — snapshot cloud akan tetap tersedia.

---

## 4. Fitur

- **PWA nyata**: manifest (`name`, `short_name`, `start_url`, `display: standalone`, ikon 192/512/maskable, shortcut), service worker via `vite-plugin-pwa` + Workbox, fallback offline ke `index.html`, cache app shell.
- **Status sinkronisasi**: `Tersinkronisasi`, `Menyimpan…`, `Offline`, `Perlu Pulihkan` dengan indikator warna.
- **Header & navigasi**: brand, status, tombol **Instal Aplikasi** (memakai `beforeinstallprompt`, dengan panduan manual untuk iOS/Safari), profil akun.
- **Album & galeri**: filter Semua Foto / Favorit / Kenangan / Perjalanan / Dokumen / album buatan pengguna, buat album baru dengan emoji & warna.
- **Pencarian & urutan**: cari judul, catatan, nama file, atau nama album; urutkan Terbaru / Terlama.
- **Grid responsif**: 2 kolom di HP, 3 di tablet, 4–5 di desktop, badge status cloud dan tombol favorit.
- **Unggah foto**: multi-file, drag & drop, pratinjau, judul/catatan/album, kompresi canvas + simulasi upload bertahap dengan progress bar.
- **Lightbox**: pratinjau penuh, metadata (nama file, tanggal, ukuran, album, status cloud), favorit, unduh, hapus dengan konfirmasi, navigasi keyboard.
- **Mode demo transparan**: label "Mode Demo" di header dan penjelasan di setiap alur penting.

---

## 5. Struktur folder

```
Galery/
├── .env.example                 # contoh konfigurasi (Supabase / demo / REST)
├── .vscode/extensions.json      # rekomendasi ekstensi WSL + Tailwind
├── index.html                   # entry HTML, meta PWA
├── package.json
├── postcss.config.js
├── tailwind.config.js
├── vite.config.js               # vite-plugin-pwa, manifest, workbox
├── public/
│   └── icons/                   # ikon PNG 192/512/maskable + SVG (dibuat scripts/generate-icons.mjs)
├── scripts/
│   └── generate-icons.mjs       # generator PNG tanpa dependensi native
├── tests/
│   ├── smoke.test.mjs           # tes utilitas & filter murni
│   ├── demo-adapter.test.mjs    # tes alur reset → restore adapter demo
│   └── supabase-adapter.test.mjs# tes fallback saat env Supabase kosong
└── src/
    ├── main.jsx                 # mount React + registerSW
    ├── App.jsx                  # komposisi halaman & modal
    ├── index.css                # Tailwind + gaya dasar
    ├── config/env.js            # pembaca env + penentu mode aktif
    ├── data/seed.js             # foto & album contoh berbasis SVG data URL (offline)
    ├── lib/supabase.js          # klien Supabase tunggal (nullable)
    ├── hooks/
    │   ├── usePwaInstall.js     # beforeinstallprompt + deteksi standalone
    │   └── useOnlineStatus.js   # event online/offline
    ├── services/
    │   ├── CloudStorageAdapter.js    # interface/kontrak adapter
    │   ├── DemoCloudAdapter.js       # demo (localStorage sebagai "cloud")
    │   ├── RestCloudAdapter.js       # backend REST sendiri
    │   ├── SupabaseCloudAdapter.js   # Auth + tabel + Storage sungguhan
    │   └── index.js                  # pabrik adapter (Supabase > REST > demo)
    ├── store/GalleryContext.jsx # state, aksi, sync queue, reset & restore
    ├── utils/
    │   ├── format.js            # format tanggal/ukuran/waktu relatif (id-ID)
    │   ├── id.js                # generator id unik & UUID
    │   ├── image.js             # kompresi file → data URL / Blob
    │   └── gallery.js           # filter, pencarian, urutan
    └── components/              # Header, RestoreBanner, InstallBanner, Toolbar,
                                 # PhotoGrid, PhotoCard, Lightbox, UploadModal,
                                 # CreateAlbumModal, AccountModal, AuthScreen, Icons, ...
```

### Pemisahan lapisan
- **UI** → `src/components` (tidak tahu dari mana data berasal).
- **State/store** → `src/store/GalleryContext.jsx` (satu-satunya tempat mengubah data & status sync).
- **PWA** → `vite.config.js`, `src/main.jsx`, `src/hooks/usePwaInstall.js`.
- **Service** → `src/services` (interface + implementasi demo/REST/Supabase).
- **Supabase client** → `src/lib/supabase.js` (klien tunggal, `null` bila env kosong).

---

## 6. Menghubungkan ke Supabase sungguhan

Aplikasi otomatis memakai Supabase bila **URL + anon/publishable key** terisi. Jika belum, aplikasi tetap berjalan di mode demo/offline tanpa error.

### 6.1 Isi `.env`

```env
VITE_SUPABASE_URL=https://kejytfvqhlhdmuubbemw.supabase.co
VITE_SUPABASE_ANON_KEY=<anon / publishable key dari Dashboard → Project Settings → API>
VITE_SUPABASE_BUCKET=gallery-photos
VITE_SUPABASE_BUCKET_PUBLIC=false
```

- Gunakan **anon / publishable key**, **jangan service_role key** di frontend.
- `VITE_SUPABASE_ANON_KEY` juga menerima `VITE_SUPABASE_PUBLISHABLE_KEY`.
- `VITE_SUPABASE_BUCKET_PUBLIC=false` → file privat, tampilan memakai `createSignedUrls` (berlaku 24 jam; segarkan lewat tombol **Sinkronkan Sekarang**). Set `true` jika bucket publik → `getPublicUrl`.
- `VITE_CLOUD_MODE` hanya dipakai sebagai fallback saat Supabase belum dikonfigurasi.

Setelah mengubah `.env`, restart `npm run dev` (Vite membaca env saat start).

### 6.2 Pastikan tabel & RLS

Jalankan SQL ini di Supabase SQL Editor (aman dijalankan ulang):

```sql
create table if not exists public.albums (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.photos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null default '',
  note text not null default '',
  album text,                         -- nama album (atau id album juga didukung saat dibaca)
  storage_path text not null,
  file_name text not null,
  file_size bigint not null default 0,
  mime_type text not null default 'image/jpeg',
  is_favorite boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists photos_user_created_idx
  on public.photos (user_id, created_at desc);

alter table public.albums enable row level security;
alter table public.photos enable row level security;

create policy "albums owner" on public.albums
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "photos owner" on public.photos
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
```

### 6.3 Pastikan bucket & Storage policy

1. Storage → buat bucket **`gallery-photos`** (biarkan privat; aplikasi memakai signed URL).
2. SQL Editor — kebijakan Storage:

```sql
create policy "upload foto sendiri"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'gallery-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "baca foto sendiri"
  on storage.objects for select to authenticated
  using (
    bucket_id = 'gallery-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "hapus foto sendiri"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'gallery-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
```

Path file yang dibuat aplikasi: `${userId}/${photoId}-${namaFileAman}` — sesuai policy `foldername(name)[1] = auth.uid()`.

### 6.4 Pemetaan data

| UI | Supabase |
| --- | --- |
| `album.id`, `album.nama` | `albums.id`, `albums.name` |
| `photo.title`, `photo.note` | `photos.title`, `photos.note` |
| `photo.albumId` | `photos.album` (nama album; id juga dikenali saat dibaca) |
| `photo.favorite` | `photos.is_favorite` |
| `photo.fileName`, `photo.size`, `photo.mime` | `file_name`, `file_size`, `mime_type` |
| `photo.src` | signed/public URL dari `storage_path` |
| `photo.storagePath` | `photos.storage_path` (dipakai unduh & hapus file) |

Foto diunggah sebagai Blob hasil kompresi canvas (maks. 1280 px, JPEG q=0.76) lalu metadata disimpan. Jika insert metadata gagal, file di bucket dihapus lagi (rollback).

### 6.5 Verifikasi alur akun real + reset HP + pemulihan

1. Isi `.env` seperti 6.1, restart dev server. Bug di header akan berubah; form login menampilkan tab **Masuk / Daftar**.
2. Klik **Daftar**, buat akun email/password (min. 6 karakter). Jika email confirmation aktif, konfirmasi tautan di email lalu **Masuk**.
3. Buat album, unggah beberapa foto, toggle favorit, buka lightbox → coba **Unduh** dan **Hapus**.
4. Cek Supabase Dashboard: baris muncul di `public.albums` & `public.photos`, file muncul di bucket `gallery-photos` dengan folder = UUID user.
5. Buka profil → **Simulasi Reset HP** → konfirmasi. Data lokal, cache PWA, dan sesi di perangkat ini hilang; **data Supabase tetap ada**.
6. Masuk lagi dengan email yang sama (atau buka di perangkat lain & install PWA). Jika cloud punya data sementara lokal kosong, banner **Perlu Pulihkan Data** muncul → klik **Pulihkan Data dari Cloud**.
7. Alternatif: setelah login, klik **Sinkronkan Sekarang** untuk menarik ulang data + menyegarkan signed URL.

### 6.6 Fallback demo/offline

- Jika `VITE_SUPABASE_ANON_KEY` kosong, `src/lib/supabase.js` menghasilkan `null`, `createCloudAdapter()` memilih `DemoCloudAdapter`, dan seluruh alur lama (akun demo `demo@cloudvault.app` / `demo1234`) tetap berfungsi.
- Saat mode Supabase aktif tetapi koneksi putus, aplikasi memakai salinan di `localStorage` dan status berubah menjadi **Offline**. Perubahan tetap dicatat lokal; setelah online, tombol **Sinkronkan Sekarang** menarik data terbaru dari Supabase.
- Simulasi reset sengaja **tidak** menghapus data Supabase; `signOut()` memakai `scope: 'local'` sehingga perangkat lain tidak ikut keluar.

### Opsi lain (tidak dipakai default)
`RestCloudAdapter` tetap tersedia bila `VITE_CLOUD_MODE=rest` dan Supabase tidak dikonfigurasi. Untuk Firebase/R2, ganti `createCloudAdapter()` di `src/services/index.js` dengan adapter baru yang mengikuti kontrak `CloudStorageAdapter`; UI dan store tidak perlu diubah.

---

## 7. Lisensi

Kode ini dibuat sebagai contoh implementasi dan bebas dimodifikasi untuk kebutuhanmu.
