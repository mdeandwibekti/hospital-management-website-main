import { NextResponse } from 'next/server';
import { pool } from '@/lib/db';

export async function GET() {
  try {
    const [rows] = await pool.execute("SELECT * FROM pasien ORDER BY created_at DESC");
    return NextResponse.json(rows);
  } catch (error: any) {
    console.error('Database error:', error);
    return NextResponse.json(
      { error: 'Gagal mengambil data pasien: ' + error.message },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  let connection;
  try {
    // Menerima data JSON yang dikirim dari form website
    const body = await request.json();
    
    const {
      id, noRM, nik, nama, tanggalLahir, jenisKelamin, 
      golonganDarah, alamat, telepon, email, pekerjaan,
      namaKeluarga, teleponKeluarga, alergi, status
    } = body;

    // Validasi field required
    if (!id || !noRM || !nik || !nama || !tanggalLahir || !jenisKelamin || !alamat || !telepon) {
      return NextResponse.json(
        { error: 'Field yang diperlukan belum lengkap (id, noRM, nik, nama, tanggalLahir, jenisKelamin, alamat, telepon)' },
        { status: 400 }
      );
    }

    // Validasi format tanggal
    const dateObj = new Date(tanggalLahir);
    if (isNaN(dateObj.getTime())) {
      return NextResponse.json(
        { error: 'Format tanggal lahir tidak valid. Gunakan format: YYYY-MM-DD' },
        { status: 400 }
      );
    }

    // Konversi tanggal ke format MySQL
    const formattedDate = dateObj.toISOString().split('T')[0];

    // Karena alergi di types.ts berbentuk array string[], kita ubah jadi string pisah koma untuk MySQL
    const alergiString = alergi && Array.isArray(alergi) ? alergi.join(', ') : null;

    // Dapatkan koneksi dari pool
    connection = await pool.getConnection();

    // Cek apakah noRM atau NIK sudah ada
    const [existingNoRM] = await connection.execute(
      'SELECT id FROM pasien WHERE noRM = ? OR nik = ?',
      [noRM, nik]
    ) as any[];

    if (existingNoRM && existingNoRM.length > 0) {
      return NextResponse.json(
        { error: 'Nomor Rekam Medis atau NIK sudah terdaftar di database' },
        { status: 409 }
      );
    }

    // Perintah SQL INSERT INTO untuk memasukkan data ke tabel pasien
    const query = `
      INSERT INTO pasien (
        id, noRM, nik, nama, tanggal_lahir, jenis_kelamin, 
        golongan_darah, alamat, telepon, email, pekerjaan, 
        nama_keluarga, telepon_keluarga, alergi, status, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())
    `;

    const values = [
      id, noRM, nik, nama, formattedDate, jenisKelamin, 
      golonganDarah || null, alamat, telepon, email || null, pekerjaan || null, 
      namaKeluarga || null, teleponKeluarga || null, alergiString, status || 'aktif'
    ];

    // Eksekusi query ke MySQL
    await connection.execute(query, values);

    // Release koneksi kembali ke pool
    connection.release();

    return NextResponse.json(
      { message: 'Data pasien berhasil disimpan ke database!' },
      { status: 201 }
    );
  } catch (error: any) {
    if (connection) {
      connection.release();
    }

    console.error('Error saat menyimpan ke database:', error);

    // Handle specific MySQL errors
    let errorMessage = error.message;
    
    if (error.code === 'ER_DUP_ENTRY') {
      errorMessage = 'Nomor Rekam Medis atau NIK sudah ada di database';
    } else if (error.code === 'ER_BAD_FIELD_ERROR') {
      errorMessage = 'Kolom tabel tidak ditemukan. Pastikan database sudah di-setup dengan benar';
    } else if (error.code === 'ER_NO_REFERENCED_ROW') {
      errorMessage = 'Data referensi tidak ditemukan';
    } else if (error.code === 'PROTOCOL_CONNECTION_LOST') {
      errorMessage = 'Koneksi database terputus. Pastikan MySQL server sedang berjalan';
    } else if (error.code === 'ER_ACCESS_DENIED_ERROR') {
      errorMessage = 'Username atau password database salah';
    } else if (error.code === 'ER_BAD_DB_ERROR') {
      errorMessage = 'Database tidak ditemukan. Pastikan database sudah dibuat';
    }

    return NextResponse.json(
      { error: 'Gagal menyimpan data: ' + errorMessage },
      { status: 500 }
    );
  }
}