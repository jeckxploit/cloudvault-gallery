/**
 * Kontrak service cloud.
 *
 * Lapisan UI dan store hanya bergantung pada interface ini. Ada dua gaya implementasi:
 *  - snapshot: satu dokumen JSON (DemoCloudAdapter, RestCloudAdapter)
 *  - record : tabel + storage per-record (SupabaseCloudAdapter)
 *
 * Method di bawah `mode` bersifat opsional; adapter snapshot tidak perlu
 * mengimplementasikannya. Method yang dipanggil harus melempar error jelas
 * bila tidak didukung.
 *
 * @typedef {Object} Akun
 * @property {string} accountId
 * @property {string} email
 * @property {string} name
 * @property {string} [token]
 * @property {boolean} [needsConfirmation]
 *
 * @typedef {Object} Snapshot
 * @property {Array} photos
 * @property {Array} albums
 * @property {string} updatedAt
 */
function belumDidukung(nama) {
  throw new Error(`${nama}() belum didukung oleh adapter ini.`)
}

export class CloudStorageAdapter {
  /** 'snapshot' | 'record' — dipakai store untuk memilih alur sinkronisasi. */
  get mode() {
    return 'snapshot'
  }

  /** Nama adapter untuk ditampilkan di UI. */
  get nama() {
    return 'abstrak'
  }

  /** @returns {Promise<Akun>} */
  async signIn() {
    belumDidukung('signIn')
  }

  /** Pendaftaran akun (khusus adapter dengan auth sungguhan). */
  async signUp() {
    belumDidukung('signUp')
  }

  async signOut() {
    belumDidukung('signOut')
  }

  /** @returns {Promise<Akun|null>} */
  async getSession() {
    belumDidukung('getSession')
  }

  /** @returns {Promise<Snapshot|null>} null berarti belum ada backup. */
  async loadSnapshot() {
    belumDidukung('loadSnapshot')
  }

  /** @returns {Promise<{updatedAt:string}>} */
  async saveSnapshot() {
    belumDidukung('saveSnapshot')
  }

  // ===== API opsional untuk adapter berbasis tabel + storage =====

  async fetchAlbums() {
    belumDidukung('fetchAlbums')
  }

  async fetchPhotos() {
    belumDidukung('fetchPhotos')
  }

  async createAlbum() {
    belumDidukung('createAlbum')
  }

  async uploadPhoto() {
    belumDidukung('uploadPhoto')
  }

  async downloadPhoto() {
    belumDidukung('downloadPhoto')
  }

  async deletePhoto() {
    belumDidukung('deletePhoto')
  }

  async updatePhoto() {
    belumDidukung('updatePhoto')
  }

  async setFavorite() {
    belumDidukung('setFavorite')
  }
}
