import { NextResponse } from 'next/server';
import { pool } from '@/lib/db';

export async function GET() {
  try {
    const [rows] = await pool.execute("SELECT * FROM pasien ORDER BY created_at DESC");
    return NextResponse.json(rows);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    // Menerima data JSON yang dikirim dari form website
    const body = await request.json();
    
    const {
      id, noRM, nik, nama, tanggalLahir, jenisKelamin, 
      golonganDarah, alamat, telepon, email, pekerjaan,
      namaKeluarga, teleponKeluarga, alergi, status
    } = body;

    // Karena alergi di types.ts berbentuk array string[], kita ubah jadi string pisah koma untuk MySQL
    const alergiString = alergi ? alergi.join(', ') : null;

    // Perintah SQL INSERT INTO untuk memasukkan data ke tabel pasien
    const query = `
      INSERT INTO pasien (
        id, noRM, nik, nama, tanggal_lahir, jenis_kelamin, 
        golongan_darah, alamat, telepon, email, pekerjaan, 
        nama_keluarga, telepon_keluarga, alergi, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    const values = [
      id, noRM, nik, nama, tanggalLahir, jenisKelamin, 
      golonganDarah, alamat, telepon, email, pekerjaan, 
      namaKeluarga, teleponKeluarga, alergiString, status || 'aktif'
    ];

    // Eksekusi query ke MySQL
    await pool.execute(query, values);

    return NextResponse.json({ message: 'Data pasien berhasil disimpan ke database!' }, { status: 201 });
  } catch (error: any) {
    console.error('Error saat menyimpan ke database:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}