import { NextResponse } from 'next/server';
import { pool } from '@/lib/db';

// GET - Ambil semua jadwal
export async function GET() {
  try {
    const [rows] = await pool.execute(`
      SELECT 
        j.id, j.user_id, j.hari, j.waktu_mulai, j.waktu_selesai,
        j.ruangan, j.keterangan, j.is_active, j.created_at,
        u.nama, u.role, u.spesialisasi
      FROM jadwal j
      JOIN users u ON j.user_id = u.id
      ORDER BY j.hari, j.waktu_mulai
    `);
    return NextResponse.json(rows);
  } catch (error: any) {
    console.error('Database error:', error);
    return NextResponse.json(
      { error: 'Gagal mengambil data jadwal: ' + error.message },
      { status: 500 }
    );
  }
}

// POST - Tambah jadwal baru
export async function POST(request: Request) {
  let connection;
  try {
    const body = await request.json();
    const {
      id, userId, hari, waktuMulai, waktuSelesai, ruangan, keterangan, isActive = true
    } = body;

    // Validasi required fields
    if (!id || !userId || !hari || !waktuMulai || !waktuSelesai) {
      return NextResponse.json(
        { error: 'Field yang diperlukan belum lengkap' },
        { status: 400 }
      );
    }

    // Validasi hari
    const validDays = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];
    if (!validDays.includes(hari)) {
      return NextResponse.json(
        { error: 'Hari tidak valid' },
        { status: 400 }
      );
    }

    connection = await pool.getConnection();

    // Validasi user ada
    const [user] = await connection.execute(
      'SELECT id FROM users WHERE id = ?',
      [userId]
    ) as any[];

    if (!user || user.length === 0) {
      connection.release();
      return NextResponse.json(
        { error: 'User tidak ditemukan' },
        { status: 404 }
      );
    }

    const query = `
      INSERT INTO jadwal (
        id, user_id, hari, waktu_mulai, waktu_selesai,
        ruangan, keterangan, is_active, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW())
    `;

    await connection.execute(query, [
      id, userId, hari, waktuMulai, waktuSelesai,
      ruangan || null, keterangan || null, isActive
    ]);

    connection.release();
    return NextResponse.json(
      { message: 'Jadwal berhasil ditambahkan' },
      { status: 201 }
    );
  } catch (error: any) {
    if (connection) connection.release();
    console.error('Error:', error);
    return NextResponse.json(
      { error: 'Gagal menambahkan jadwal: ' + error.message },
      { status: 500 }
    );
  }
}
