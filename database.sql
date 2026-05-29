-- Database setup untuk Hospital Management System

-- Buat database jika belum ada
CREATE DATABASE IF NOT EXISTS simrs_db;
USE simrs_db;

-- ==================== TABEL PASIEN ====================
CREATE TABLE IF NOT EXISTS pasien (
  id VARCHAR(50) PRIMARY KEY,
  noRM VARCHAR(20) UNIQUE NOT NULL COMMENT 'Nomor Rekam Medis',
  nik VARCHAR(16) UNIQUE NOT NULL COMMENT 'Nomor Induk Kependudukan',
  nama VARCHAR(100) NOT NULL,
  tanggal_lahir DATE NOT NULL,
  jenis_kelamin ENUM('L', 'P') NOT NULL,
  golongan_darah ENUM('A', 'B', 'AB', 'O') NULL,
  alamat TEXT NOT NULL,
  telepon VARCHAR(15) NOT NULL,
  email VARCHAR(100) NULL,
  pekerjaan VARCHAR(100) NULL,
  nama_keluarga VARCHAR(100) NULL COMMENT 'Nama keluarga/kontak darurat',
  telepon_keluarga VARCHAR(15) NULL,
  alergi TEXT NULL COMMENT 'Alergi (dipisahkan dengan koma)',
  status ENUM('aktif', 'rawat_inap', 'selesai') NOT NULL DEFAULT 'aktif',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_noRM (noRM),
  INDEX idx_nik (nik),
  INDEX idx_nama (nama),
  INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ==================== TABEL USERS ====================
CREATE TABLE IF NOT EXISTS users (
  id VARCHAR(50) PRIMARY KEY,
  nama VARCHAR(100) NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  password VARCHAR(255) NULL,
  role ENUM('admin', 'dokter', 'perawat') NOT NULL,
  spesialisasi VARCHAR(100) NULL COMMENT 'untuk dokter',
  nomor_str VARCHAR(50) NULL COMMENT 'Surat Tanda Registrasi',
  telepon VARCHAR(15) NULL,
  alamat TEXT NULL,
  avatar VARCHAR(255) NULL,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_email (email),
  INDEX idx_role (role)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ==================== TABEL APPOINTMENT ====================
CREATE TABLE IF NOT EXISTS appointment (
  id VARCHAR(50) PRIMARY KEY,
  visit_id VARCHAR(50) NULL,
  pasien_id VARCHAR(50) NOT NULL,
  dokter_id VARCHAR(50) NOT NULL,
  tanggal DATE NOT NULL,
  waktu_mulai VARCHAR(5) NOT NULL COMMENT 'Format: 09:00',
  waktu_selesai VARCHAR(5) NOT NULL,
  keluhan TEXT NOT NULL,
  status ENUM('menunggu', 'berlangsung', 'selesai', 'batal') NOT NULL DEFAULT 'menunggu',
  catatan TEXT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (pasien_id) REFERENCES pasien(id) ON DELETE CASCADE,
  FOREIGN KEY (dokter_id) REFERENCES users(id) ON DELETE RESTRICT,
  INDEX idx_tanggal (tanggal),
  INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ==================== TABEL REKAM MEDIS ====================
CREATE TABLE IF NOT EXISTS rekam_medis (
  id VARCHAR(50) PRIMARY KEY,
  pasien_id VARCHAR(50) NOT NULL,
  dokter_id VARCHAR(50) NOT NULL,
  appointment_id VARCHAR(50) NULL,
  tanggal DATE NOT NULL,
  keluhan TEXT NOT NULL,
  diagnosis TEXT NOT NULL,
  tindakan TEXT NULL,
  tekanan_darah VARCHAR(20) NULL COMMENT 'Contoh: 120/80',
  suhu_badan DECIMAL(5,2) NULL COMMENT 'Dalam Celsius',
  berat_badan DECIMAL(5,2) NULL COMMENT 'Dalam kg',
  tinggi_badan DECIMAL(5,2) NULL COMMENT 'Dalam cm',
  denyut_nadi INT NULL,
  catatan TEXT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (pasien_id) REFERENCES pasien(id) ON DELETE CASCADE,
  FOREIGN KEY (dokter_id) REFERENCES users(id) ON DELETE RESTRICT,
  FOREIGN KEY (appointment_id) REFERENCES appointment(id) ON DELETE SET NULL,
  INDEX idx_tanggal (tanggal)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ==================== TABEL KAMAR ====================
CREATE TABLE IF NOT EXISTS kamar (
  id VARCHAR(50) PRIMARY KEY,
  nomor_kamar VARCHAR(10) UNIQUE NOT NULL,
  kelas VARCHAR(50) NOT NULL COMMENT 'VIP, Kelas 1, Kelas 2, dll',
  kapasitas INT NOT NULL,
  status ENUM('tersedia', 'penuh', 'maintenance') NOT NULL DEFAULT 'tersedia',
  catatan TEXT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ==================== TABEL RAWAT INAP ====================
CREATE TABLE IF NOT EXISTS rawat_inap (
  id VARCHAR(50) PRIMARY KEY,
  pasien_id VARCHAR(50) NOT NULL,
  dokter_id VARCHAR(50) NOT NULL,
  kamar_id VARCHAR(50) NOT NULL,
  tanggal_masuk DATE NOT NULL,
  tanggal_keluar DATE NULL,
  diagnosis TEXT NOT NULL,
  status ENUM('aktif', 'selesai', 'pindah_kamar') NOT NULL DEFAULT 'aktif',
  catatan TEXT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (pasien_id) REFERENCES pasien(id) ON DELETE CASCADE,
  FOREIGN KEY (dokter_id) REFERENCES users(id) ON DELETE RESTRICT,
  FOREIGN KEY (kamar_id) REFERENCES kamar(id) ON DELETE RESTRICT,
  INDEX idx_status (status),
  INDEX idx_tanggal_masuk (tanggal_masuk)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ==================== TABEL TINDAKAN PERAWAT ====================
CREATE TABLE IF NOT EXISTS tindakan_perawat (
  id VARCHAR(50) PRIMARY KEY,
  rawat_inap_id VARCHAR(50) NOT NULL,
  perawat_id VARCHAR(50) NOT NULL,
  tanggal DATE NOT NULL,
  waktu TIME NOT NULL,
  tindakan TEXT NOT NULL,
  catatan TEXT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (rawat_inap_id) REFERENCES rawat_inap(id) ON DELETE CASCADE,
  FOREIGN KEY (perawat_id) REFERENCES users(id) ON DELETE RESTRICT,
  INDEX idx_tanggal (tanggal)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ==================== TABEL OBAT ====================
CREATE TABLE IF NOT EXISTS obat (
  id VARCHAR(50) PRIMARY KEY,
  nama VARCHAR(100) NOT NULL,
  kode_obat VARCHAR(20) UNIQUE NOT NULL,
  kategori VARCHAR(100) NOT NULL,
  satuan VARCHAR(20) NOT NULL COMMENT 'Tablet, Botol, ml, dll',
  stok INT NOT NULL DEFAULT 0,
  harga DECIMAL(10,2) NOT NULL,
  keterangan TEXT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_nama (nama),
  INDEX idx_kode (kode_obat)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ==================== TABEL RESEP OBAT ====================
CREATE TABLE IF NOT EXISTS resep_obat (
  id VARCHAR(50) PRIMARY KEY,
  rekam_medis_id VARCHAR(50) NOT NULL,
  obat_id VARCHAR(50) NOT NULL,
  jumlah INT NOT NULL,
  dosis VARCHAR(100) NOT NULL COMMENT 'Contoh: 1x3 sehari',
  durasi VARCHAR(100) NULL COMMENT 'Contoh: 5 hari',
  catatan TEXT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (rekam_medis_id) REFERENCES rekam_medis(id) ON DELETE CASCADE,
  FOREIGN KEY (obat_id) REFERENCES obat(id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ==================== TABEL JADWAL ====================
CREATE TABLE IF NOT EXISTS jadwal (
  id VARCHAR(50) PRIMARY KEY,
  user_id VARCHAR(50) NOT NULL,
  hari VARCHAR(20) NOT NULL COMMENT 'Senin, Selasa, dll',
  waktu_mulai VARCHAR(5) NOT NULL,
  waktu_selesai VARCHAR(5) NOT NULL,
  ruangan VARCHAR(100) NULL,
  keterangan TEXT NULL,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_hari (hari)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ==================== TABEL LAPORAN ====================
CREATE TABLE IF NOT EXISTS laporan (
  id VARCHAR(50) PRIMARY KEY,
  tipe VARCHAR(50) NOT NULL COMMENT 'pasien, appointment, rawat_inap, obat, dll',
  judul VARCHAR(200) NOT NULL,
  deskripsi TEXT NULL,
  data JSON NULL COMMENT 'Data dalam format JSON',
  dibuat_oleh VARCHAR(50) NOT NULL,
  tanggal_laporan DATE NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (dibuat_oleh) REFERENCES users(id) ON DELETE RESTRICT,
  INDEX idx_tipe (tipe),
  INDEX idx_tanggal (tanggal_laporan)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
