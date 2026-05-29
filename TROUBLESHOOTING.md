# 🐛 Troubleshooting Database Connection Issues

## Masalah dan Solusi

### 1. "Email sudah terdaftar" atau "Email sudah ada di database"
**Sebab:** Email dalam form registrasi sudah ada di database
**Solusi:** 
- Gunakan email yang belum pernah didaftarkan
- Atau hapus data user dari database menggunakan query: `DELETE FROM users WHERE email = 'email@example.com';`

### 2. "Gagal terhubung ke backend" atau "Koneksi database terputus"
**Sebab:** MySQL server tidak berjalan atau tidak dapat terhubung
**Solusi:**
- Pastikan MySQL server sudah berjalan
- Periksa konfigurasi `.env` file:
  - DB_HOST (default: localhost)
  - DB_PORT (default: 3308)
  - DB_USER (default: root)
  - DB_PASSWORD
  - DB_NAME (default: simrs_db)

### 3. "Akun tidak ditemukan" saat login
**Sebab:** User belum terdaftar di database
**Solusi:**
- Lakukan registrasi terlebih dahulu
- Periksa apakah database sudah di-import dengan benar: `SHOW TABLES;`

### 4. "Kolom tabel tidak ditemukan" (ER_BAD_FIELD_ERROR)
**Sebab:** Database schema belum di-setup dengan benar
**Solusi:**
- Jalankan ulang setup database dari file `database.sql`
- Hapus database lama: `DROP DATABASE simrs_db;`
- Buat ulang database dari awal

### 5. Login berhasil tapi tidak bisa akses dashboard
**Sebab:** Role user tidak sesuai atau ada error di frontend
**Solusi:**
- Periksa console browser (F12) untuk melihat error detail
- Pastikan user memiliki role yang valid: 'admin', 'dokter', atau 'perawat'

## 📊 Testing API

### Test Register (Postman/Insomnia):
```
POST /api/auth/register
Content-Type: application/json

{
  "nama": "Test User",
  "email": "test@example.com",
  "password": "password123",
  "role": "perawat",
  "telepon": "081234567890",
  "alamat": "Jl. Test No. 1"
}
```

### Test Login:
```
POST /api/auth/login
Content-Type: application/json

{
  "email": "test@example.com",
  "password": "password123"
}
```

### Test Get All Staff:
```
GET /api/staff
```

## 🔍 Debug Database Connection

Buka file `/lib/db.ts` untuk melihat log koneksi database saat server startup.

Jika terdapat error saat startup, check:
1. Apakah MySQL server berjalan?
2. Apakah konfigurasi `.env` sudah benar?
3. Apakah database dan user MySQL sudah ada?

## ✅ Checklist Setup

- [ ] MySQL server berjalan
- [ ] Database `simrs_db` sudah dibuat
- [ ] File `.env` sudah dikonfigurasi
- [ ] Menjalankan `npm install` atau `pnpm install`
- [ ] Menjalankan `npm run dev` atau `pnpm dev`
- [ ] Dapat mengakses http://localhost:3000
- [ ] Dapat melakukan registrasi user baru
- [ ] Dapat melakukan login dengan user yang terdaftar
