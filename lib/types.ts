// ==================== USER & AUTH TYPES ====================
export type UserRole = "admin" | "dokter" | "perawat"

export interface User {
  id: string
  nama: string
  email: string
  role: UserRole
  avatar?: string
  spesialisasi?: string // untuk dokter
  nomorSTR?: string // Surat Tanda Registrasi
  telepon?: string
  alamat?: string
  createdAt: Date
}

// ==================== PASIEN TYPES ====================
export type JenisKelamin = "L" | "P"
export type GolonganDarah = "A" | "B" | "AB" | "O"
export type StatusPasien = "aktif" | "rawat_inap" | "selesai"

export interface Pasien {
  id: string
  noRM: string // Nomor Rekam Medis
  nik: string
  nama: string
  tanggalLahir: Date
  jenisKelamin: JenisKelamin
  golonganDarah?: GolonganDarah
  alamat: string
  telepon: string
  email?: string
  pekerjaan?: string
  namaKeluarga?: string
  teleponKeluarga?: string
  alergi?: string[]
  status: StatusPasien
  createdAt: Date
}

// ==================== APPOINTMENT TYPES ====================
export type StatusAppointment = "menunggu" | "berlangsung" | "selesai" | "batal"

export interface Appointment {
  id: string
visistId: string
  pasienId: string
  pasien?: Pasien
  dokterId: string
  dokter?: User
  tanggal: Date
  waktuMulai: string // "09:00"
  waktuSelesai: string // "09:30"
  keluhan: string
  status: StatusAppointment
  catatan?: string
  createdAt: Date
}

// ==================== REKAM MEDIS TYPES ====================
export interface RekamMedis {
  id: string
  pasienId: string
  pasien?: Pasien
  dokterId: string
  dokter?: User
  appointmentId?: string
  tanggal: Date
  keluhan: string
  diagnosis: string
  tindakan?: string
  resep?: ResepObat[]
  tekananDarah?: string
  suhuBadan?: number
  beratBadan?: number
  tinggiBadan?: number
  denyutNadi?: number
  catatan?: string
  createdAt: Date
}

// ==================== RAWAT INAP TYPES ====================
export type StatusRawatInap = "aktif" | "selesai" | "pindah_kamar"

export interface RawatInap {
  id: string
  pasienId: string
  pasien?: Pasien
  dokterId: string
  dokter?: User
  kamarId: string
  kamar?: Kamar
  tanggalMasuk: Date
  tanggalKeluar?: Date
  diagnosis: string
  status: StatusRawatInap
  catatan?: string
  tindakanPerawat?: TindakanPerawat[]
  createdAt: Date
}

export interface TindakanPerawat {
  id: string
  rawatInapId: string
  perawatId: string
  perawat?: User
  tanggal: Date
  jenisTindakan: string
  deskripsi: string
  createdAt: Date
}

// ==================== KAMAR TYPES ====================
export type KelasKamar = "VIP" | "I" | "II" | "III" | "ICU"
export type StatusKamar = "tersedia" | "terisi" | "maintenance"

export interface Kamar {
  id: string
  nomorKamar: string
  kelas: KelasKamar
  kapasitas: number
  terisi: number
  hargaPerHari: number
  fasilitas?: string[]
  status: StatusKamar
}

// ==================== OBAT/FARMASI TYPES ====================
export type SatuanObat = "tablet" | "kapsul" | "botol" | "ampul" | "tube" | "sachet"
export type KategoriObat = "antibiotik" | "analgesik" | "vitamin" | "antasida" | "antihistamin" | "lainnya"

export interface Obat {
  id: string
  kode: string
  nama: string
  kategori: KategoriObat
  satuan: SatuanObat
  harga: number
  stok: number
  stokMinimum: number
  kadaluarsa?: Date
  deskripsi?: string
  createdAt: Date
}

export interface ResepObat {
  obatId: string
  obat?: Obat
  jumlah: number
  aturanPakai: string // "3x1 sehari setelah makan"
}

// ==================== JADWAL TYPES ====================
export type HariKerja = "senin" | "selasa" | "rabu" | "kamis" | "jumat" | "sabtu" | "minggu"

export interface JadwalDokter {
  id: string
  dokterId: string
  dokter?: User
  hari: HariKerja
  waktuMulai: string
  waktuSelesai: string
  kuota: number
  aktif: boolean
}

export interface JadwalPerawat {
  id: string
  perawatId: string
  perawat?: User
  tanggal: Date
  shift: "pagi" | "siang" | "malam"
  kamarIds: string[]
  catatan?: string
}

// ==================== DASHBOARD STATS ====================
export interface DashboardStats {
  totalPasien: number
  pasienHariIni: number
  rawatInap: number
  appointmentHariIni: number
  kamarTersedia: number
  obatHampirHabis: number
}
