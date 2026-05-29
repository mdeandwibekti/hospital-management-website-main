# 🏥 Setup Database - Hospital Management System

Panduan lengkap untuk setup database MySQL agar data pasien dapat tersimpan dengan benar.

## 📋 Prasyarat

Pastikan Anda sudah menginstall:
- **MySQL Server** (versi 8.0 atau lebih baru)
- **Node.js** dan **npm/pnpm**
- Aplikasi ini sudah di-clone

---

## 🚀 Langkah-Langkah Setup

### 1️⃣ Verifikasi MySQL Server Berjalan

#### Di Windows (Command Prompt / PowerShell):
```powershell
# Cek apakah MySQL service sedang berjalan
Get-Service MySQL* | Select-Object Name, Status

# Jika belum jalan, jalankan service
Start-Service MySQL80  # atau sesuai nama service Anda
```

#### Di macOS/Linux:
```bash
# Cek status MySQL
sudo systemctl status mysql

# Jika belum jalan
sudo systemctl start mysql
```

### 2️⃣ Login ke MySQL

Buka terminal dan login ke MySQL:

```bash
mysql -h localhost -P 3308 -u root -p
# Masukkan password: Deandwib12345*
```

Jika berhasil, Anda akan melihat prompt `mysql>`.

### 3️⃣ Import Database Schema

Copy dan jalankan script berikut di MySQL command line:

```bash
mysql -h localhost -P 3308 -u root -p simrs_db < database.sql
```

**ATAU** jalankan query secara manual di MySQL:

1. Di prompt `mysql>`, jalankan:
   ```sql
   source database.sql;
   ```

2. Atau copy seluruh isi file [database.sql](./database.sql) dan paste ke MySQL client (seperti MySQL Workbench, DBeaver, atau PhpMyAdmin).

### 4️⃣ Verifikasi Database Sudah Dibuat

Jalankan query ini di MySQL untuk memastikan tabel sudah ada:

```sql
USE simrs_db;
SHOW TABLES;
```

Anda seharusnya melihat tabel-tabel berikut:
- ✅ pasien
- ✅ users
- ✅ appointment
- ✅ rekam_medis
- ✅ kamar
- ✅ rawat_inap
- ✅ tindakan_perawat
- ✅ obat
- ✅ resep_obat
- ✅ jadwal
- ✅ laporan

---

## 🔧 Konfigurasi Environment Variables

File `.env` dan `.env.local` sudah ada di project root dengan konfigurasi default:

```env
DB_HOST=localhost
DB_PORT=3308
DB_USER=root
DB_PASSWORD=Deandwib12345*
DB_NAME=simrs_db
```

**Jika konfigurasi Anda berbeda, edit file `.env` dan `.env.local` sesuai pengaturan MySQL Anda.**

---

## 🧪 Test Koneksi Database

### Dari aplikasi Next.js:

1. Install dependencies:
   ```bash
   pnpm install
   # atau
   npm install
   ```

2. Jalankan development server:
   ```bash
   pnpm dev
   # atau
   npm run dev
   ```

3. Buka browser ke `http://localhost:3000`

4. Lihat console/terminal - jika berhasil, Anda akan melihat:
   ```
   ✅ Database connected successfully
   ```

Jika ada error, baca pesan errornya untuk mengetahui masalahnya.

### Test API langsung:

Gunakan curl atau Postman untuk test:

```bash
# GET - Ambil semua data pasien
curl http://localhost:3000/api/pasien

# POST - Tambah pasien baru
curl -X POST http://localhost:3000/api/pasien \
  -H "Content-Type: application/json" \
  -d '{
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
    "status": "aktif"
  }'
```

---

## ❌ Troubleshooting

### Error: "PROTOCOL_CONNECTION_LOST"
**Penyebab:** MySQL server tidak berjalan atau sudah disconnect
**Solusi:**
- Pastikan MySQL service sedang berjalan
- Restart MySQL service

### Error: "ER_ACCESS_DENIED_ERROR"
**Penyebab:** Username atau password salah
**Solusi:**
- Verifikasi username dan password di `.env` dan `.env.local`
- Pastikan password tidak memiliki spasi atau karakter khusus yang tidak di-escape

### Error: "ER_BAD_DB_ERROR"
**Penyebab:** Database `simrs_db` tidak ada
**Solusi:**
- Jalankan script `database.sql` di MySQL untuk membuat database

### Error: "ER_BAD_FIELD_ERROR"
**Penyebab:** Kolom tabel tidak ada (schema mismatch)
**Solusi:**
- Pastikan database sudah di-setup dengan file `database.sql` terbaru

### Data tidak tersimpan tapi tidak ada error
**Penyebab:** Validasi client-side berhasil tapi ada issue di server
**Solusi:**
- Cek console/terminal di mana Anda menjalankan `pnpm dev`
- Cek Network tab di browser DevTools untuk melihat response API
- Lihat pesan error yang lebih detail

---

## 📝 Catatan Penting

1. **Password di file .env** - Untuk production, JANGAN commit password ke GitHub! Gunakan environment variable di server hosting Anda.

2. **Character Encoding** - Database sudah dikonfigurasi dengan `utf8mb4` untuk support karakter Indonesia dan emoji.

3. **Timestamps** - Semua tabel memiliki field `created_at` dan `updated_at` yang otomatis.

4. **Foreign Keys** - Database sudah menggunakan foreign keys untuk integritas data.

---

## 📚 Referensi

- [MySQL Documentation](https://dev.mysql.com/doc/)
- [Next.js API Routes](https://nextjs.org/docs/app/building-your-application/routing/route-handlers)
- [mysql2/promise Documentation](https://github.com/sidorares/node-mysql2)

---

Jika masih ada masalah, cek console/terminal output atau baca pesan error yang ditampilkan. Good luck! 🚀
