import { NextResponse } from 'next/server';
import { pool } from '@/lib/db';

// GET - Ambil semua appointment
export async function GET() {
  try {
    const [rows] = await pool.execute(`
      SELECT 
        a.id, a.pasien_id, a.dokter_id, a.tanggal, a.waktu_mulai, a.waktu_selesai,
        a.keluhan, a.status, a.catatan, a.created_at,
        p.nama as pasien_nama, p.noRM,
        u.nama as dokter_nama, u.spesialisasi
      FROM appointment a
      JOIN pasien p ON a.pasien_id = p.id
      JOIN users u ON a.dokter_id = u.id
      ORDER BY a.tanggal DESC, a.waktu_mulai DESC
    `);
    return NextResponse.json(rows);
  } catch (error: any) {
    console.error('Database error:', error);
    return NextResponse.json(
      { error: 'Gagal mengambil data appointment: ' + error.message },
      { status: 500 }
    );
  }
}

// POST - Tambah appointment baru
export async function POST(request: Request) {
  let connection;
  try {
    const body = await request.json();
    const {
      id, pasienId, dokterId, tanggal, waktuMulai, waktuSelesai,
      keluhan, status = 'menunggu', catatan
    } = body;

    // Validasi required fields
    if (!id || !pasienId || !dokterId || !tanggal || !waktuMulai || !keluhan) {
      return NextResponse.json(
        { error: 'Field yang diperlukan belum lengkap' },
        { status: 400 }
      );
    }

    const formattedDate = new Date(tanggal).toISOString().split('T')[0];
    connection = await pool.getConnection();

    // Cek pasien dan dokter ada
    const [pasien] = await connection.execute(
      'SELECT id FROM pasien WHERE id = ?',
      [pasienId]
    ) as any[];

    const [dokter] = await connection.execute(
      'SELECT id FROM users WHERE id = ? AND role = "dokter"',
      [dokterId]
    ) as any[];

    if (!pasien || pasien.length === 0) {
      connection.release();
      return NextResponse.json(
        { error: 'Pasien tidak ditemukan' },
        { status: 404 }
      );
    }

    if (!dokter || dokter.length === 0) {
      connection.release();
      return NextResponse.json(
        { error: 'Dokter tidak ditemukan' },
        { status: 404 }
      );
    }

    // Cek jadwal dokter tidak bentrok
    const [conflict] = await connection.execute(
      `SELECT id FROM appointment 
       WHERE dokter_id = ? AND tanggal = ? AND waktu_mulai = ? AND status != "batal"`,
      [dokterId, formattedDate, waktuMulai]
    ) as any[];

    if (conflict && conflict.length > 0) {
      connection.release();
      return NextResponse.json(
        { error: 'Dokter sudah memiliki appointment pada waktu tersebut' },
        { status: 409 }
      );
    }

    const query = `
      INSERT INTO appointment (
        id, pasien_id, dokter_id, tanggal, waktu_mulai, waktu_selesai,
        keluhan, status, catatan, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())
    `;

    await connection.execute(query, [
      id, pasienId, dokterId, formattedDate, waktuMulai, waktuSelesai || waktuMulai,
      keluhan, status, catatan || null
    ]);

    connection.release();
    return NextResponse.json(
      { message: 'Appointment berhasil dibuat' },
      { status: 201 }
    );
  } catch (error: any) {
    if (connection) connection.release();
    console.error('Error:', error);
    return NextResponse.json(
      { error: 'Gagal membuat appointment: ' + error.message },
      { status: 500 }
    );
  }
}
