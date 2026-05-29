import { NextResponse } from 'next/server';
import { pool } from '@/lib/db';

// GET - Ambil semua tindakan perawat
export async function GET() {
  try {
    const [rows] = await pool.execute(`
      SELECT 
        tp.id, tp.rawat_inap_id, tp.perawat_id, tp.tanggal,
        tp.waktu, tp.tindakan, tp.catatan, tp.created_at,
        ri.pasien_id, p.nama as pasien_nama,
        u.nama as perawat_nama
      FROM tindakan_perawat tp
      JOIN rawat_inap ri ON tp.rawat_inap_id = ri.id
      JOIN pasien p ON ri.pasien_id = p.id
      JOIN users u ON tp.perawat_id = u.id
      ORDER BY tp.tanggal DESC, tp.waktu DESC
    `);
    return NextResponse.json(rows);
  } catch (error: any) {
    console.error('Database error:', error);
    return NextResponse.json(
      { error: 'Gagal mengambil data tindakan perawat: ' + error.message },
      { status: 500 }
    );
  }
}

// POST - Tambah tindakan perawat baru
export async function POST(request: Request) {
  let connection;
  try {
    const body = await request.json();
    const {
      id, rawatInapId, perawatId, tanggal, waktu, tindakan, catatan
    } = body;

    // Validasi required fields
    if (!id || !rawatInapId || !perawatId || !tanggal || !waktu || !tindakan) {
      return NextResponse.json(
        { error: 'Field yang diperlukan belum lengkap' },
        { status: 400 }
      );
    }

    const formattedDate = new Date(tanggal).toISOString().split('T')[0];
    connection = await pool.getConnection();

    // Validasi rawat inap dan perawat ada
    const [rawatInap] = await connection.execute(
      'SELECT id FROM rawat_inap WHERE id = ?',
      [rawatInapId]
    ) as any[];

    const [perawat] = await connection.execute(
      'SELECT id FROM users WHERE id = ? AND role = "perawat"',
      [perawatId]
    ) as any[];

    if (!rawatInap || rawatInap.length === 0 || !perawat || perawat.length === 0) {
      connection.release();
      return NextResponse.json(
        { error: 'Rawat inap atau perawat tidak ditemukan' },
        { status: 404 }
      );
    }

    const query = `
      INSERT INTO tindakan_perawat (
        id, rawat_inap_id, perawat_id, tanggal, waktu,
        tindakan, catatan, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, NOW())
    `;

    await connection.execute(query, [
      id, rawatInapId, perawatId, formattedDate, waktu, tindakan, catatan || null
    ]);

    connection.release();
    return NextResponse.json(
      { message: 'Tindakan perawat berhasil ditambahkan' },
      { status: 201 }
    );
  } catch (error: any) {
    if (connection) connection.release();
    console.error('Error:', error);
    return NextResponse.json(
      { error: 'Gagal menambahkan tindakan perawat: ' + error.message },
      { status: 500 }
    );
  }
}
