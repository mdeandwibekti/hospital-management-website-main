import type {
  User,
  Pasien,
  Appointment,
  RekamMedis,
  RawatInap,
  Kamar,
  Obat,
  JadwalDokter,
  JadwalPerawat,
  TindakanPerawat,
} from "./types"

// ==================== USERS ====================
export const mockUsers: User[] = [
  {
    id: "admin-1",
    nama: "Administrator",
    email: "admin@simrs.id",
    role: "admin",
    telepon: "081234567890",
    createdAt: new Date("2024-01-01"),
  },
  {
    id: "dokter-1",
    nama: "Dr. Ahmad Yusuf, Sp.PD",
    email: "ahmad.yusuf@simrs.id",
    role: "dokter",
    spesialisasi: "Penyakit Dalam",
    nomorSTR: "STR-123456789",
    telepon: "081234567891",
    createdAt: new Date("2024-01-01"),
  },
  {
    id: "dokter-2",
    nama: "Dr. Siti Rahayu, Sp.A",
    email: "siti.rahayu@simrs.id",
    role: "dokter",
    spesialisasi: "Anak",
    nomorSTR: "STR-987654321",
    telepon: "081234567892",
    createdAt: new Date("2024-01-02"),
  },
  {
    id: "dokter-3",
    nama: "Dr. Budi Santoso, Sp.B",
    email: "budi.santoso@simrs.id",
    role: "dokter",
    spesialisasi: "Bedah",
    nomorSTR: "STR-456789123",
    telepon: "081234567893",
    createdAt: new Date("2024-01-03"),
  },
  {
    id: "perawat-1",
    nama: "Dewi Lestari, S.Kep",
    email: "dewi.lestari@simrs.id",
    role: "perawat",
    nomorSTR: "STR-P-111222333",
    telepon: "081234567894",
    createdAt: new Date("2024-01-01"),
  },
  {
    id: "perawat-2",
    nama: "Rina Wulandari, S.Kep",
    email: "rina.wulandari@simrs.id",
    role: "perawat",
    nomorSTR: "STR-P-444555666",
    telepon: "081234567895",
    createdAt: new Date("2024-01-02"),
  },
]

// ==================== PASIEN ====================
export const mockPasien: Pasien[] = [
  {
    id: "pasien-1",
    noRM: "RM-2024-0001",
    nik: "3201234567890001",
    nama: "Bambang Supriyadi",
    tanggalLahir: new Date("1985-05-15"),
    jenisKelamin: "L",
    golonganDarah: "A",
    alamat: "Jl. Merdeka No. 123, Jakarta Selatan",
    telepon: "081111222333",
    email: "bambang@email.com",
    pekerjaan: "Karyawan Swasta",
    namaKeluarga: "Siti Aminah",
    teleponKeluarga: "081111222334",
    alergi: ["Penisilin"],
    status: "aktif",
    createdAt: new Date("2024-01-10"),
  },
  {
    id: "pasien-2",
    noRM: "RM-2024-0002",
    nik: "3201234567890002",
    nama: "Maria Theresia",
    tanggalLahir: new Date("1990-08-20"),
    jenisKelamin: "P",
    golonganDarah: "B",
    alamat: "Jl. Sudirman No. 456, Jakarta Pusat",
    telepon: "082222333444",
    pekerjaan: "Guru",
    status: "rawat_inap",
    createdAt: new Date("2024-01-15"),
  },
  {
    id: "pasien-3",
    noRM: "RM-2024-0003",
    nik: "3201234567890003",
    nama: "Ahmad Fauzi",
    tanggalLahir: new Date("1978-12-01"),
    jenisKelamin: "L",
    golonganDarah: "O",
    alamat: "Jl. Gatot Subroto No. 789, Jakarta Barat",
    telepon: "083333444555",
    pekerjaan: "Wiraswasta",
    alergi: ["Sulfa", "Seafood"],
    status: "aktif",
    createdAt: new Date("2024-02-01"),
  },
  {
    id: "pasien-4",
    noRM: "RM-2024-0004",
    nik: "3201234567890004",
    nama: "Putri Handayani",
    tanggalLahir: new Date("2018-03-10"),
    jenisKelamin: "P",
    golonganDarah: "AB",
    alamat: "Jl. Thamrin No. 321, Jakarta Utara",
    telepon: "084444555666",
    namaKeluarga: "Agus Handayani",
    teleponKeluarga: "084444555667",
    status: "aktif",
    createdAt: new Date("2024-02-10"),
  },
  {
    id: "pasien-5",
    noRM: "RM-2024-0005",
    nik: "3201234567890005",
    nama: "Hendra Wijaya",
    tanggalLahir: new Date("1965-07-25"),
    jenisKelamin: "L",
    golonganDarah: "A",
    alamat: "Jl. Kuningan No. 654, Jakarta Selatan",
    telepon: "085555666777",
    pekerjaan: "Pensiunan",
    alergi: ["Aspirin"],
    status: "rawat_inap",
    createdAt: new Date("2024-02-15"),
  },
]

// ==================== KAMAR ====================
export const mockKamar: Kamar[] = [
  {
    id: "kamar-1",
    nomorKamar: "VIP-01",
    kelas: "VIP",
    kapasitas: 1,
    terisi: 1,
    hargaPerHari: 1500000,
    fasilitas: ["AC", "TV", "Kulkas", "Sofa", "Kamar Mandi Dalam", "WiFi"],
    status: "terisi",
  },
  {
    id: "kamar-2",
    nomorKamar: "VIP-02",
    kelas: "VIP",
    kapasitas: 1,
    terisi: 0,
    hargaPerHari: 1500000,
    fasilitas: ["AC", "TV", "Kulkas", "Sofa", "Kamar Mandi Dalam", "WiFi"],
    status: "tersedia",
  },
  {
    id: "kamar-3",
    nomorKamar: "I-01",
    kelas: "I",
    kapasitas: 2,
    terisi: 1,
    hargaPerHari: 800000,
    fasilitas: ["AC", "TV", "Kamar Mandi Dalam"],
    status: "terisi",
  },
  {
    id: "kamar-4",
    nomorKamar: "II-01",
    kelas: "II",
    kapasitas: 4,
    terisi: 2,
    hargaPerHari: 450000,
    fasilitas: ["AC", "TV"],
    status: "terisi",
  },
  {
    id: "kamar-5",
    nomorKamar: "III-01",
    kelas: "III",
    kapasitas: 6,
    terisi: 4,
    hargaPerHari: 250000,
    fasilitas: ["Kipas Angin"],
    status: "terisi",
  },
  {
    id: "kamar-6",
    nomorKamar: "ICU-01",
    kelas: "ICU",
    kapasitas: 1,
    terisi: 0,
    hargaPerHari: 2500000,
    fasilitas: ["AC", "Monitor", "Ventilator", "Nurse Call"],
    status: "tersedia",
  },
  {
    id: "kamar-7",
    nomorKamar: "III-02",
    kelas: "III",
    kapasitas: 6,
    terisi: 0,
    hargaPerHari: 250000,
    fasilitas: ["Kipas Angin"],
    status: "maintenance",
  },
]

// ==================== OBAT ====================
export const mockObat: Obat[] = [
  {
    id: "obat-1",
    kode: "OBT-001",
    nama: "Paracetamol 500mg",
    kategori: "analgesik",
    satuan: "tablet",
    harga: 500,
    stok: 1000,
    stokMinimum: 100,
    kadaluarsa: new Date("2026-12-31"),
    deskripsi: "Obat pereda demam dan nyeri",
    createdAt: new Date("2024-01-01"),
  },
  {
    id: "obat-2",
    kode: "OBT-002",
    nama: "Amoxicillin 500mg",
    kategori: "antibiotik",
    satuan: "kapsul",
    harga: 1500,
    stok: 500,
    stokMinimum: 50,
    kadaluarsa: new Date("2025-06-30"),
    deskripsi: "Antibiotik spektrum luas",
    createdAt: new Date("2024-01-01"),
  },
  {
    id: "obat-3",
    kode: "OBT-003",
    nama: "Vitamin C 1000mg",
    kategori: "vitamin",
    satuan: "tablet",
    harga: 2000,
    stok: 800,
    stokMinimum: 100,
    kadaluarsa: new Date("2026-08-31"),
    deskripsi: "Suplemen daya tahan tubuh",
    createdAt: new Date("2024-01-01"),
  },
  {
    id: "obat-4",
    kode: "OBT-004",
    nama: "Antasida Doen",
    kategori: "antasida",
    satuan: "tablet",
    harga: 800,
    stok: 45,
    stokMinimum: 50,
    kadaluarsa: new Date("2025-12-31"),
    deskripsi: "Obat maag dan asam lambung",
    createdAt: new Date("2024-01-01"),
  },
  {
    id: "obat-5",
    kode: "OBT-005",
    nama: "Cetirizine 10mg",
    kategori: "antihistamin",
    satuan: "tablet",
    harga: 1200,
    stok: 30,
    stokMinimum: 50,
    kadaluarsa: new Date("2025-09-30"),
    deskripsi: "Obat alergi",
    createdAt: new Date("2024-01-01"),
  },
  {
    id: "obat-6",
    kode: "OBT-006",
    nama: "Omeprazole 20mg",
    kategori: "antasida",
    satuan: "kapsul",
    harga: 3500,
    stok: 200,
    stokMinimum: 30,
    kadaluarsa: new Date("2026-03-31"),
    deskripsi: "Obat tukak lambung",
    createdAt: new Date("2024-01-01"),
  },
  {
    id: "obat-7",
    kode: "OBT-007",
    nama: "Salbutamol Inhaler",
    kategori: "lainnya",
    satuan: "botol",
    harga: 45000,
    stok: 15,
    stokMinimum: 10,
    kadaluarsa: new Date("2025-11-30"),
    deskripsi: "Obat asma",
    createdAt: new Date("2024-01-01"),
  },
]

// ==================== APPOINTMENTS ====================
const today = new Date()
const tomorrow = new Date(today)
tomorrow.setDate(tomorrow.getDate() + 1)

export const mockAppointments: Appointment[] = [
  {
    id: "apt-1",
    pasienId: "pasien-1",
    dokterId: "dokter-1",
    tanggal: today,
    waktuMulai: "09:00",
    waktuSelesai: "09:30",
    keluhan: "Demam dan batuk sudah 3 hari",
    status: "menunggu",
    createdAt: new Date(),
  },
  {
    id: "apt-2",
    pasienId: "pasien-3",
    dokterId: "dokter-1",
    tanggal: today,
    waktuMulai: "09:30",
    waktuSelesai: "10:00",
    keluhan: "Kontrol tekanan darah tinggi",
    status: "menunggu",
    createdAt: new Date(),
  },
  {
    id: "apt-3",
    pasienId: "pasien-4",
    dokterId: "dokter-2",
    tanggal: today,
    waktuMulai: "10:00",
    waktuSelesai: "10:30",
    keluhan: "Anak demam dan tidak mau makan",
    status: "berlangsung",
    createdAt: new Date(),
  },
  {
    id: "apt-4",
    pasienId: "pasien-1",
    dokterId: "dokter-3",
    tanggal: tomorrow,
    waktuMulai: "14:00",
    waktuSelesai: "14:30",
    keluhan: "Konsultasi pra-operasi usus buntu",
    status: "menunggu",
    createdAt: new Date(),
  },
]

// ==================== REKAM MEDIS ====================
export const mockRekamMedis: RekamMedis[] = [
  {
    id: "rm-1",
    pasienId: "pasien-1",
    dokterId: "dokter-1",
    tanggal: new Date("2024-05-01"),
    keluhan: "Sakit kepala dan demam",
    diagnosis: "ISPA (Infeksi Saluran Pernapasan Akut)",
    tindakan: "Pemeriksaan fisik, pemberian obat",
    resep: [
      { obatId: "obat-1", jumlah: 10, aturanPakai: "3x1 setelah makan" },
      { obatId: "obat-3", jumlah: 10, aturanPakai: "1x1 pagi hari" },
    ],
    tekananDarah: "120/80",
    suhuBadan: 38.2,
    beratBadan: 70,
    denyutNadi: 88,
    createdAt: new Date("2024-05-01"),
  },
  {
    id: "rm-2",
    pasienId: "pasien-3",
    dokterId: "dokter-1",
    tanggal: new Date("2024-05-10"),
    keluhan: "Tekanan darah tinggi, pusing",
    diagnosis: "Hipertensi Grade 1",
    tindakan: "Pemeriksaan fisik, EKG, pemberian obat",
    tekananDarah: "150/95",
    suhuBadan: 36.5,
    beratBadan: 85,
    denyutNadi: 92,
    catatan: "Pasien disarankan untuk mengurangi konsumsi garam dan olahraga rutin",
    createdAt: new Date("2024-05-10"),
  },
  {
    id: "rm-3",
    pasienId: "pasien-4",
    dokterId: "dokter-2",
    tanggal: new Date("2024-05-15"),
    keluhan: "Anak demam dan batuk pilek",
    diagnosis: "Common Cold",
    tindakan: "Pemeriksaan fisik",
    resep: [
      { obatId: "obat-1", jumlah: 5, aturanPakai: "3x1/2 tablet setelah makan" },
      { obatId: "obat-3", jumlah: 5, aturanPakai: "1x1 pagi hari" },
    ],
    suhuBadan: 38.0,
    beratBadan: 18,
    denyutNadi: 100,
    createdAt: new Date("2024-05-15"),
  },
]

// ==================== RAWAT INAP ====================
export const mockRawatInap: RawatInap[] = [
  {
    id: "ri-1",
    pasienId: "pasien-2",
    dokterId: "dokter-1",
    kamarId: "kamar-1",
    tanggalMasuk: new Date("2024-05-18"),
    diagnosis: "Demam Tifoid",
    status: "aktif",
    catatan: "Pasien memerlukan infus dan istirahat total",
    createdAt: new Date("2024-05-18"),
  },
  {
    id: "ri-2",
    pasienId: "pasien-5",
    dokterId: "dokter-3",
    kamarId: "kamar-3",
    tanggalMasuk: new Date("2024-05-20"),
    diagnosis: "Post Operasi Appendektomi",
    status: "aktif",
    catatan: "Pasien dalam pemulihan pasca operasi usus buntu",
    createdAt: new Date("2024-05-20"),
  },
]

// ==================== TINDAKAN PERAWAT ====================
export const mockTindakanPerawat: TindakanPerawat[] = [
  {
    id: "tp-1",
    rawatInapId: "ri-1",
    perawatId: "perawat-1",
    tanggal: new Date(),
    jenisTindakan: "Penggantian Infus",
    deskripsi: "Mengganti cairan infus RL 500ml",
    createdAt: new Date(),
  },
  {
    id: "tp-2",
    rawatInapId: "ri-1",
    perawatId: "perawat-1",
    tanggal: new Date(),
    jenisTindakan: "Pengukuran Vital Sign",
    deskripsi: "TD: 110/70, Suhu: 37.5°C, Nadi: 80x/menit",
    createdAt: new Date(),
  },
  {
    id: "tp-3",
    rawatInapId: "ri-2",
    perawatId: "perawat-2",
    tanggal: new Date(),
    jenisTindakan: "Perawatan Luka",
    deskripsi: "Mengganti perban luka operasi, kondisi luka kering",
    createdAt: new Date(),
  },
]

// ==================== JADWAL DOKTER ====================
export const mockJadwalDokter: JadwalDokter[] = [
  {
    id: "jd-1",
    dokterId: "dokter-1",
    hari: "senin",
    waktuMulai: "08:00",
    waktuSelesai: "12:00",
    kuota: 20,
    aktif: true,
  },
  {
    id: "jd-2",
    dokterId: "dokter-1",
    hari: "rabu",
    waktuMulai: "08:00",
    waktuSelesai: "12:00",
    kuota: 20,
    aktif: true,
  },
  {
    id: "jd-3",
    dokterId: "dokter-1",
    hari: "jumat",
    waktuMulai: "14:00",
    waktuSelesai: "17:00",
    kuota: 15,
    aktif: true,
  },
  {
    id: "jd-4",
    dokterId: "dokter-2",
    hari: "selasa",
    waktuMulai: "09:00",
    waktuSelesai: "14:00",
    kuota: 25,
    aktif: true,
  },
  {
    id: "jd-5",
    dokterId: "dokter-2",
    hari: "kamis",
    waktuMulai: "09:00",
    waktuSelesai: "14:00",
    kuota: 25,
    aktif: true,
  },
  {
    id: "jd-6",
    dokterId: "dokter-3",
    hari: "senin",
    waktuMulai: "14:00",
    waktuSelesai: "17:00",
    kuota: 10,
    aktif: true,
  },
  {
    id: "jd-7",
    dokterId: "dokter-3",
    hari: "rabu",
    waktuMulai: "14:00",
    waktuSelesai: "17:00",
    kuota: 10,
    aktif: true,
  },
]

// ==================== JADWAL PERAWAT ====================
export const mockJadwalPerawat: JadwalPerawat[] = [
  {
    id: "jp-1",
    perawatId: "perawat-1",
    tanggal: today,
    shift: "pagi",
    kamarIds: ["kamar-1", "kamar-2", "kamar-3"],
    catatan: "Bertanggung jawab untuk lantai 1",
  },
  {
    id: "jp-2",
    perawatId: "perawat-2",
    tanggal: today,
    shift: "siang",
    kamarIds: ["kamar-4", "kamar-5", "kamar-6"],
    catatan: "Bertanggung jawab untuk lantai 2",
  },
]

// ==================== HELPER FUNCTIONS ====================
export function getPasienById(id: string): Pasien | undefined {
  return mockPasien.find((p) => p.id === id)
}

export function getUserById(id: string): User | undefined {
  return mockUsers.find((u) => u.id === id)
}

export function getKamarById(id: string): Kamar | undefined {
  return mockKamar.find((k) => k.id === id)
}

export function getObatById(id: string): Obat | undefined {
  return mockObat.find((o) => o.id === id)
}

export function getDokter(): User[] {
  return mockUsers.filter((u) => u.role === "dokter")
}

export function getPerawat(): User[] {
  return mockUsers.filter((u) => u.role === "perawat")
}
