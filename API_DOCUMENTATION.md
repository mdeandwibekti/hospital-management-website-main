# 🏥 CRUD API Documentation - Hospital Management System

Dokumentasi lengkap untuk semua API endpoints yang tersedia.

## 📋 Table of Contents

- [Pasien API](#pasien-api)
- [Appointment API](#appointment-api)
- [Obat API](#obat-api)
- [Kamar API](#kamar-api)
- [Staff/Users API](#staffusers-api)
- [Rawat Inap API](#rawat-inap-api)
- [Rekam Medis API](#rekam-medis-api)
- [Jadwal API](#jadwal-api)
- [Resep Obat API](#resep-obat-api)
- [Tindakan Perawat API](#tindakan-perawat-api)

---

## 🏥 Pasien API

### GET - Ambil semua pasien
```
GET /api/pasien
```

**Response:**
```json
[
  {
    "id": "pasien-1",
    "noRM": "RM-2026-0001",
    "nik": "1234567890123456",
    "nama": "John Doe",
    "tanggal_lahir": "1990-01-15",
    "jenis_kelamin": "L",
    "golongan_darah": "O",
    "alamat": "Jl. Merdeka No. 123",
    "telepon": "081234567890",
    "email": "john@example.com",
    "pekerjaan": "Karyawan",
    "nama_keluarga": "Jane Doe",
    "telepon_keluarga": "081234567891",
    "alergi": "Penisilin, Seafood",
    "status": "aktif",
    "created_at": "2026-05-25 10:00:00"
  }
]
```

### POST - Tambah pasien baru
```
POST /api/pasien
Content-Type: application/json

{
  "id": "pasien-1",
  "noRM": "RM-2026-0001",
  "nik": "1234567890123456",
  "nama": "John Doe",
  "tanggalLahir": "1990-01-15",
  "jenisKelamin": "L",
  "golonganDarah": "O",
  "alamat": "Jl. Merdeka No. 123",
  "telepon": "081234567890",
  "email": "john@example.com",
  "pekerjaan": "Karyawan",
  "namaKeluarga": "Jane Doe",
  "teleponKeluarga": "081234567891",
  "alergi": ["Penisilin", "Seafood"],
  "status": "aktif"
}
```

### PUT - Update pasien
```
PUT /api/pasien/{id}
Content-Type: application/json

{
  "nama": "John Updated",
  "alamat": "Jl. Sudirman No. 456",
  "telepon": "081234567892",
  "status": "rawat_inap"
}
```

### DELETE - Hapus pasien
```
DELETE /api/pasien/{id}
```

---

## 📅 Appointment API

### GET - Ambil semua appointment
```
GET /api/appointment
```

**Response:**
```json
[
  {
    "id": "apt-1",
    "pasien_id": "pasien-1",
    "pasien_nama": "John Doe",
    "noRM": "RM-2026-0001",
    "dokter_id": "dokter-1",
    "dokter_nama": "Dr. Ahmad",
    "spesialisasi": "Umum",
    "tanggal": "2026-05-25",
    "waktu_mulai": "09:00",
    "waktu_selesai": "09:30",
    "keluhan": "Sakit kepala",
    "status": "menunggu",
    "catatan": null,
    "created_at": "2026-05-25 08:00:00"
  }
]
```

### POST - Tambah appointment baru
```
POST /api/appointment
Content-Type: application/json

{
  "id": "apt-1",
  "pasienId": "pasien-1",
  "dokterId": "dokter-1",
  "tanggal": "2026-05-25",
  "waktuMulai": "09:00",
  "waktuSelesai": "09:30",
  "keluhan": "Sakit kepala",
  "status": "menunggu",
  "catatan": "Pasien sudah vaksin"
}
```

### PUT - Update appointment
```
PUT /api/appointment/{id}
Content-Type: application/json

{
  "status": "berlangsung",
  "catatan": "Pemeriksaan sudah dimulai"
}
```

**Status yang valid:** `menunggu`, `berlangsung`, `selesai`, `batal`

### DELETE - Hapus appointment
```
DELETE /api/appointment/{id}
```

---

## 💊 Obat API

### GET - Ambil semua obat
```
GET /api/obat
```

**Response:**
```json
[
  {
    "id": "obat-1",
    "nama": "Parasetamol 500mg",
    "kode_obat": "PARA-500",
    "kategori": "Analgesik",
    "satuan": "tablet",
    "stok": 100,
    "harga": 1500,
    "keterangan": "Obat demam dan sakit kepala",
    "created_at": "2026-05-25 10:00:00"
  }
]
```

### POST - Tambah obat baru
```
POST /api/obat
Content-Type: application/json

{
  "id": "obat-1",
  "nama": "Parasetamol 500mg",
  "kodeObat": "PARA-500",
  "kategori": "Analgesik",
  "satuan": "tablet",
  "stok": 100,
  "harga": 1500,
  "stokMinimum": 20,
  "keterangan": "Obat demam dan sakit kepala"
}
```

### PUT - Update obat
```
PUT /api/obat/{id}
Content-Type: application/json

{
  "stok": 80,
  "harga": 1400,
  "keterangan": "Promo harga"
}
```

### DELETE - Hapus obat
```
DELETE /api/obat/{id}
```

---

## 🛏️ Kamar API

### GET - Ambil semua kamar
```
GET /api/kamar
```

**Response:**
```json
[
  {
    "id": "kamar-1",
    "nomor_kamar": "101",
    "kelas": "VIP",
    "kapasitas": 1,
    "status": "tersedia",
    "terisi": 0,
    "catatan": null,
    "created_at": "2026-05-25 10:00:00"
  }
]
```

### POST - Tambah kamar baru
```
POST /api/kamar
Content-Type: application/json

{
  "id": "kamar-1",
  "nomorKamar": "101",
  "kelas": "VIP",
  "kapasitas": 1,
  "status": "tersedia",
  "catatan": "Kamar dengan AC"
}
```

**Kelas yang valid:** `VIP`, `Kelas 1`, `Kelas 2`, `Kelas 3`

### PUT - Update kamar
```
PUT /api/kamar/{id}
Content-Type: application/json

{
  "kapasitas": 2,
  "status": "penuh"
}
```

### DELETE - Hapus kamar
```
DELETE /api/kamar/{id}
```

---

## 👥 Staff/Users API

### GET - Ambil semua staff
```
GET /api/staff
```

**Response:**
```json
[
  {
    "id": "dokter-1",
    "nama": "Dr. Ahmad Saputra",
    "email": "ahmad@hospital.com",
    "role": "dokter",
    "spesialisasi": "Umum",
    "nomor_str": "123456/KLIN/2020",
    "telepon": "081234567890",
    "alamat": "Jl. Merdeka No. 123",
    "is_active": true,
    "created_at": "2026-05-25 10:00:00"
  }
]
```

### POST - Tambah staff baru
```
POST /api/staff
Content-Type: application/json

{
  "id": "dokter-1",
  "nama": "Dr. Ahmad Saputra",
  "email": "ahmad@hospital.com",
  "password": "encrypted_password",
  "role": "dokter",
  "spesialisasi": "Umum",
  "nomorStr": "123456/KLIN/2020",
  "telepon": "081234567890",
  "alamat": "Jl. Merdeka No. 123",
  "isActive": true
}
```

**Role yang valid:** `admin`, `dokter`, `perawat`

### PUT - Update staff
```
PUT /api/staff/{id}
Content-Type: application/json

{
  "spesialisasi": "Spesialis Jantung",
  "telepon": "081234567891"
}
```

### DELETE - Hapus staff
```
DELETE /api/staff/{id}
```

---

## 🏥 Rawat Inap API

### GET - Ambil semua rawat inap
```
GET /api/rawat-inap
```

**Response:**
```json
[
  {
    "id": "ri-1",
    "pasien_id": "pasien-1",
    "pasien_nama": "John Doe",
    "noRM": "RM-2026-0001",
    "dokter_id": "dokter-1",
    "dokter_nama": "Dr. Ahmad",
    "spesialisasi": "Umum",
    "kamar_id": "kamar-1",
    "nomor_kamar": "101",
    "kelas": "VIP",
    "tanggal_masuk": "2026-05-25",
    "tanggal_keluar": null,
    "diagnosis": "Pneumonia",
    "status": "aktif",
    "catatan": "Kondisi stabil",
    "created_at": "2026-05-25 10:00:00"
  }
]
```

### POST - Tambah rawat inap baru
```
POST /api/rawat-inap
Content-Type: application/json

{
  "id": "ri-1",
  "pasienId": "pasien-1",
  "dokterId": "dokter-1",
  "kamarId": "kamar-1",
  "tanggalMasuk": "2026-05-25",
  "diagnosis": "Pneumonia",
  "status": "aktif",
  "catatan": "Kondisi stabil"
}
```

### PUT - Update rawat inap
```
PUT /api/rawat-inap/{id}
Content-Type: application/json

{
  "status": "selesai",
  "tanggalKeluar": "2026-05-30",
  "catatan": "Pasien sudah pulih"
}
```

### DELETE - Hapus rawat inap
```
DELETE /api/rawat-inap/{id}
```

---

## 📝 Rekam Medis API

### GET - Ambil semua rekam medis
```
GET /api/rekam-medis
```

### POST - Tambah rekam medis baru
```
POST /api/rekam-medis
Content-Type: application/json

{
  "id": "rm-1",
  "pasienId": "pasien-1",
  "dokterId": "dokter-1",
  "appointmentId": "apt-1",
  "tanggal": "2026-05-25",
  "keluhan": "Sakit kepala",
  "diagnosis": "Migrain",
  "tindakan": "Istirahat total",
  "tekananDarah": "120/80",
  "suhuBadan": 37.5,
  "beratBadan": 70,
  "tinggiBadan": 175,
  "denyutNadi": 80,
  "catatan": "Respon baik terhadap obat"
}
```

### PUT - Update rekam medis
```
PUT /api/rekam-medis/{id}
Content-Type: application/json

{
  "diagnosis": "Migrain kronis",
  "catatan": "Kondisi membaik"
}
```

### DELETE - Hapus rekam medis
```
DELETE /api/rekam-medis/{id}
```

---

## 📅 Jadwal API

### GET - Ambil semua jadwal
```
GET /api/jadwal
```

### POST - Tambah jadwal baru
```
POST /api/jadwal
Content-Type: application/json

{
  "id": "jadwal-1",
  "userId": "dokter-1",
  "hari": "Senin",
  "waktuMulai": "08:00",
  "waktuSelesai": "12:00",
  "ruangan": "Ruang Praktek A",
  "keterangan": "Pemeriksaan umum",
  "isActive": true
}
```

**Hari yang valid:** `Senin`, `Selasa`, `Rabu`, `Kamis`, `Jumat`, `Sabtu`, `Minggu`

### PUT - Update jadwal
```
PUT /api/jadwal/{id}
Content-Type: application/json

{
  "waktuMulai": "09:00",
  "waktuSelesai": "13:00"
}
```

### DELETE - Hapus jadwal
```
DELETE /api/jadwal/{id}
```

---

## 💊 Resep Obat API

### GET - Ambil semua resep obat
```
GET /api/resep-obat
```

### POST - Tambah resep obat baru
```
POST /api/resep-obat
Content-Type: application/json

{
  "id": "resep-1",
  "rekamMedisId": "rm-1",
  "obatId": "obat-1",
  "jumlah": 10,
  "dosis": "3x1 tablet",
  "durasi": "5 hari",
  "catatan": "Diminum setelah makan"
}
```

### PUT - Update resep obat
```
PUT /api/resep-obat/{id}
Content-Type: application/json

{
  "jumlah": 15,
  "durasi": "7 hari"
}
```

### DELETE - Hapus resep obat
```
DELETE /api/resep-obat/{id}
```

---

## 🩺 Tindakan Perawat API

### GET - Ambil semua tindakan perawat
```
GET /api/tindakan-perawat
```

### POST - Tambah tindakan perawat baru
```
POST /api/tindakan-perawat
Content-Type: application/json

{
  "id": "tindakan-1",
  "rawatInapId": "ri-1",
  "perawatId": "perawat-1",
  "tanggal": "2026-05-25",
  "waktu": "10:30",
  "tindakan": "Pemberian injeksi antibiotik",
  "catatan": "Pasien toleransi baik"
}
```

### PUT - Update tindakan perawat
```
PUT /api/tindakan-perawat/{id}
Content-Type: application/json

{
  "tindakan": "Pemberian injeksi antibiotik + vitamin C",
  "catatan": "Injeksi di tangan kanan"
}
```

### DELETE - Hapus tindakan perawat
```
DELETE /api/tindakan-perawat/{id}
```

---

## 🛡️ Error Handling

Semua API akan return error dalam format:

```json
{
  "error": "Deskripsi error"
}
```

### Common Error Codes

- **400 Bad Request** - Field required tidak lengkap atau format tidak valid
- **404 Not Found** - Resource tidak ditemukan
- **409 Conflict** - Data duplikat atau constraint violation
- **500 Internal Server Error** - Database error

### Contoh Error Response

```json
{
  "error": "Pasien tidak ditemukan"
}
```

---

## 📝 Notes

1. **ID Generation** - Gunakan format: `{entity}-{timestamp}` atau `{entity}-{uuid}`
   - Contoh: `pasien-1726234567`, `apt-uuid-12345`

2. **Date Format** - Semua tanggal input harus dalam format `YYYY-MM-DD`
   - Contoh: `2026-05-25`

3. **Time Format** - Waktu dalam format `HH:MM` (24 jam)
   - Contoh: `09:00`, `14:30`

4. **Array Fields** - Untuk field alergi, split dengan koma saat disimpan
   - Input: `["Penisilin", "Seafood"]`
   - Disimpan: `"Penisilin, Seafood"`

5. **Foreign Keys** - Pastikan reference data (pasien, dokter, kamar) ada sebelum insert

6. **Connection Pooling** - Pool sudah dikonfigurasi dengan 10 connections maksimal

---

## 🚀 Best Practices

1. **Always validate input** - Jangan kirim null untuk required fields
2. **Use transactions** - Untuk operasi multi-table, gunakan transaction
3. **Check foreign keys** - Pastikan ID yang direferensi sudah ada
4. **Handle errors properly** - Catch dan log semua database errors
5. **Use pagination** - Untuk GET dengan banyak records, implement pagination

---

Untuk testing API, gunakan **Postman** atau **curl**. Good luck! 🚀
