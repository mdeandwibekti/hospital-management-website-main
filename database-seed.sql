-- ==================== SEED DATA UNTUK SIMRS ====================

USE simrs_db;

-- INSERT USERS (Perbaikan: gunakan nomor_str, bukan nomorSTR)
INSERT INTO users (id, nama, email, password, role, spesialisasi, nomor_str, telepon, alamat, is_active, created_at) VALUES
('admin-1', 'Administrator', 'admin@simrs.id', 'admin123', 'admin', NULL, NULL, '081234567890', 'Jakarta', TRUE, NOW()),
('dokter-1', 'Dr. Ahmad Yusuf, Sp.PD', 'ahmad.yusuf@simrs.id', 'dokter123', 'dokter', 'Penyakit Dalam', 'STR-123456789', '081234567891', 'Jakarta', TRUE, NOW()),
('dokter-2', 'Dr. Siti Rahayu, Sp.A', 'siti.rahayu@simrs.id', 'dokter123', 'dokter', 'Anak', 'STR-987654321', '081234567892', 'Jakarta', TRUE, NOW()),
('dokter-3', 'Dr. Budi Santoso, Sp.B', 'budi.santoso@simrs.id', 'dokter123', 'dokter', 'Bedah', 'STR-456789123', '081234567893', 'Jakarta', TRUE, NOW()),
('perawat-1', 'Dewi Lestari, S.Kep', 'dewi.lestari@simrs.id', 'perawat123', 'perawat', NULL, 'STR-P-111222333', '081234567894', 'Jakarta', TRUE, NOW()),
('perawat-2', 'Rina Wulandari, S.Kep', 'rina.wulandari@simrs.id', 'perawat123', 'perawat', NULL, 'STR-P-444555666', '081234567895', 'Jakarta', TRUE, NOW());

-- INSERT PASIEN
INSERT INTO pasien (id, noRM, nik, nama, tanggal_lahir, jenis_kelamin, golongan_darah, alamat, telepon, email, pekerjaan, nama_keluarga, telepon_keluarga, alergi, status, created_at) VALUES
('pasien-1', 'RM-2024-0001', '3201234567890001', 'Bambang Supriyadi', '1985-05-15', 'L', 'A', 'Jl. Merdeka No. 123, Jakarta Selatan', '081111222333', 'bambang@email.com', 'Karyawan Swasta', 'Siti Aminah', '081111222334', 'Penisilin', 'aktif', NOW()),
('pasien-2', 'RM-2024-0002', '3201234567890002', 'Maria Theresia', '1990-08-20', 'P', 'B', 'Jl. Sudirman No. 456, Jakarta Pusat', '082222333444', NULL, 'Guru', NULL, NULL, NULL, 'rawat_inap', NOW()),
('pasien-3', 'RM-2024-0003', '3201234567890003', 'Ahmad Fauzi', '1978-12-01', 'L', 'O', 'Jl. Gatot Subroto No. 789, Jakarta Barat', '083333444555', NULL, 'Wiraswasta', NULL, NULL, 'Sulfa, Seafood', 'aktif', NOW()),
('pasien-4', 'RM-2024-0004', '3201234567890004', 'Putri Handayani', '2018-03-10', 'P', 'AB', 'Jl. Thamrin No. 321, Jakarta Utara', '084444555666', NULL, NULL, 'Agus Handayani', '084444555667', NULL, 'aktif', NOW()),
('pasien-5', 'RM-2024-0005', '3201234567890005', 'Hendra Wijaya', '1965-07-25', 'L', 'A', 'Jl. Kuningan No. 654, Jakarta Selatan', '085555666777', NULL, 'Pensiunan', NULL, NULL, 'Aspirin', 'rawat_inap', NOW());

-- INSERT KAMAR (Perbaikan: hapus kolom terisi, harga_per_hari, fasilitas yang tidak ada)
INSERT INTO kamar (id, nomor_kamar, kelas, kapasitas, status, catatan, created_at) VALUES
('kamar-1', 'VIP-01', 'VIP', 1, 'penuh', 'AC, TV, Kulkas, Sofa, Kamar Mandi Dalam, WiFi', NOW()),
('kamar-2', 'VIP-02', 'VIP', 1, 'tersedia', 'AC, TV, Kulkas, Sofa, Kamar Mandi Dalam, WiFi', NOW()),
('kamar-3', 'I-01', 'I', 2, 'penuh', 'AC, TV, Kamar Mandi Dalam', NOW()),
('kamar-4', 'II-01', 'II', 4, 'penuh', 'AC, TV', NOW()),
('kamar-5', 'III-01', 'III', 6, 'penuh', 'Kipas Angin', NOW()),
('kamar-6', 'ICU-01', 'ICU', 1, 'tersedia', 'AC, Monitor, Ventilator, Nurse Call', NOW()),
('kamar-7', 'III-02', 'III', 6, 'maintenance', 'Kipas Angin', NOW());

-- INSERT OBAT (Perbaikan: nama kolom kode_obat, bukan kode; hapus kadaluarsa)
INSERT INTO obat (id, kode_obat, nama, kategori, satuan, harga, stok, keterangan, created_at) VALUES
('obat-1', 'OBT-001', 'Paracetamol 500mg', 'analgesik', 'tablet', 500.00, 1000, 'Obat pereda demam dan nyeri', NOW()),
('obat-2', 'OBT-002', 'Amoxicillin 500mg', 'antibiotik', 'kapsul', 1500.00, 500, 'Antibiotik spektrum luas', NOW()),
('obat-3', 'OBT-003', 'Vitamin C 1000mg', 'vitamin', 'tablet', 2000.00, 800, 'Suplemen daya tahan tubuh', NOW()),
('obat-4', 'OBT-004', 'Antasida Doen', 'antasida', 'tablet', 800.00, 45, 'Obat maag dan asam lambung', NOW()),
('obat-5', 'OBT-005', 'Cetirizine 10mg', 'antihistamin', 'tablet', 1200.00, 30, 'Obat alergi', NOW()),
('obat-6', 'OBT-006', 'Omeprazole 20mg', 'antasida', 'kapsul', 3500.00, 200, 'Obat tukak lambung', NOW()),
('obat-7', 'OBT-007', 'Salbutamol Inhaler', 'lainnya', 'botol', 45000.00, 15, 'Obat asma', NOW());

-- INSERT APPOINTMENT
INSERT INTO appointment (id, visit_id, pasien_id, dokter_id, tanggal, waktu_mulai, waktu_selesai, keluhan, status, created_at) VALUES
('apt-1', 'V-001', 'pasien-1', 'dokter-1', CURDATE(), '09:00', '09:30', 'Demam dan batuk sudah 3 hari', 'menunggu', NOW()),
('apt-2', 'V-002', 'pasien-3', 'dokter-1', CURDATE(), '09:30', '10:00', 'Kontrol tekanan darah tinggi', 'menunggu', NOW()),
('apt-3', 'V-003', 'pasien-4', 'dokter-2', CURDATE(), '10:00', '10:30', 'Anak demam dan tidak mau makan', 'berlangsung', NOW()),
('apt-4', 'V-004', 'pasien-1', 'dokter-3', DATE_ADD(CURDATE(), INTERVAL 1 DAY), '14:00', '14:30', 'Konsultasi pra-operasi usus buntu', 'menunggu', NOW());

-- INSERT REKAM MEDIS
INSERT INTO rekam_medis (id, pasien_id, dokter_id, appointment_id, tanggal, keluhan, diagnosis, tindakan, tekanan_darah, suhu_badan, berat_badan, tinggi_badan, denyut_nadi, created_at) VALUES
('rm-1', 'pasien-1', 'dokter-1', NULL, '2024-05-01', 'Sakit kepala dan demam', 'ISPA (Infeksi Saluran Pernapasan Akut)', 'Pemeriksaan fisik, pemberian obat', '120/80', 38.2, 70.0, 170.0, 88, NOW()),
('rm-2', 'pasien-3', 'dokter-1', NULL, '2024-05-10', 'Tekanan darah tinggi, pusing', 'Hipertensi Grade 1', 'Pemeriksaan fisik, EKG, pemberian obat', '150/95', 36.5, 85.0, 175.0, 92, NOW()),
('rm-3', 'pasien-4', 'dokter-2', NULL, '2024-05-15', 'Anak demam dan batuk pilek', 'Common Cold', 'Pemeriksaan fisik', NULL, 38.0, 18.0, 110.0, 100, NOW());

-- INSERT RESEP OBAT (Perbaikan: gunakan dosis bukan aturan_pakai, dan durasi jika ada)
INSERT INTO resep_obat (id, rekam_medis_id, obat_id, jumlah, dosis, durasi, catatan, created_at) VALUES
('resep-1', 'rm-1', 'obat-1', 10, '3x1 setelah makan', '5 hari', NULL, NOW()),
('resep-2', 'rm-1', 'obat-3', 10, '1x1 pagi hari', '10 hari', NULL, NOW()),
('resep-3', 'rm-3', 'obat-1', 5, '3x1/2 tablet setelah makan', '3 hari', NULL, NOW()),
('resep-4', 'rm-3', 'obat-3', 5, '1x1 pagi hari', '10 hari', NULL, NOW());

-- INSERT RAWAT INAP
INSERT INTO rawat_inap (id, pasien_id, dokter_id, kamar_id, tanggal_masuk, tanggal_keluar, diagnosis, status, catatan, created_at) VALUES
('ri-1', 'pasien-2', 'dokter-1', 'kamar-1', '2024-05-18 08:00:00', NULL, 'Demam Tifoid', 'aktif', 'Pasien memerlukan infus dan istirahat total', NOW()),
('ri-2', 'pasien-5', 'dokter-3', 'kamar-3', '2024-05-20 10:00:00', NULL, 'Post Operasi Appendektomi', 'aktif', 'Pasien dalam pemulihan pasca operasi usus buntu', NOW());

-- INSERT TINDAKAN PERAWAT (Perbaikan: gunakan tindakan bukan jenis_tindakan, tambah waktu)
INSERT INTO tindakan_perawat (id, rawat_inap_id, perawat_id, tanggal, waktu, tindakan, catatan, created_at) VALUES
('tp-1', 'ri-1', 'perawat-1', NOW(), '08:00', 'Penggantian Infus', 'Mengganti cairan infus RL 500ml', NOW()),
('tp-2', 'ri-1', 'perawat-1', NOW(), '14:00', 'Pengukuran Vital Sign', 'TD: 110/70, Suhu: 37.5°C, Nadi: 80x/menit', NOW()),
('tp-3', 'ri-2', 'perawat-2', NOW(), '10:00', 'Perawatan Luka', 'Mengganti perban luka operasi, kondisi luka kering', NOW());

-- INSERT JADWAL (untuk dokter dan perawat)
INSERT INTO jadwal (id, user_id, hari, waktu_mulai, waktu_selesai, ruangan, keterangan, is_active, created_at) VALUES
('jd-1', 'dokter-1', 'Senin', '08:00', '12:00', 'Ruang Konsultasi 1', 'Penyakit Dalam', TRUE, NOW()),
('jd-2', 'dokter-1', 'Rabu', '08:00', '12:00', 'Ruang Konsultasi 1', 'Penyakit Dalam', TRUE, NOW()),
('jd-3', 'dokter-1', 'Jumat', '14:00', '17:00', 'Ruang Konsultasi 1', 'Penyakit Dalam', TRUE, NOW()),
('jd-4', 'dokter-2', 'Selasa', '09:00', '14:00', 'Ruang Konsultasi 2', 'Anak', TRUE, NOW()),
('jd-5', 'dokter-2', 'Kamis', '09:00', '14:00', 'Ruang Konsultasi 2', 'Anak', TRUE, NOW()),
('jd-6', 'dokter-3', 'Senin', '14:00', '17:00', 'Ruang Konsultasi 3', 'Bedah', TRUE, NOW()),
('jd-7', 'dokter-3', 'Rabu', '14:00', '17:00', 'Ruang Konsultasi 3', 'Bedah', TRUE, NOW()),
('jp-1', 'perawat-1', 'Senin', '07:00', '14:00', 'Lantai 1', 'Shift Pagi', TRUE, NOW()),
('jp-2', 'perawat-2', 'Senin', '14:00', '21:00', 'Lantai 2', 'Shift Siang', TRUE, NOW());

-- Selesai
SELECT 'Data seed berhasil dimasukkan!' AS status;
