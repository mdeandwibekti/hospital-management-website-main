import { NextResponse } from 'next/server';
import { pool } from '@/lib/db';

// GET - Ambil semua kamar
export async function GET() {
  try {
    const [rows] = await pool.execute(`
      SELECT k.*, 
             COUNT(ri.id) as terisi
      FROM kamar k
      LEFT JOIN rawat_inap ri ON k.id = ri.kamar_id AND ri.status = 'aktif'
      GROUP BY k.id
      ORDER BY k.nomor_kamar ASC
    `);
    return NextResponse.json(rows);
  } catch (error: any) {
    console.error('Database error:', error);
    return NextResponse.json(
      { error: 'Gagal mengambil data kamar: ' + error.message },
      { status: 500 }
    );
  }
}

// POST - Tambah kamar baru
export async function POST(request: Request) {
  let connection;
  try {
    const body = await request.json();
    const {
      id, nomorKamar, kelas, kapasitas, status = 'tersedia', catatan
    } = body;

    // Validasi required fields
    if (!id || !nomorKamar || !kelas || !kapasitas) {
      return NextResponse.json(
        { error: 'Field yang diperlukan belum lengkap' },
        { status: 400 }
      );
    }

    connection = await pool.getConnection();

    // Cek nomor kamar tidak duplikat
    const [existing] = await connection.execute(
      'SELECT id FROM kamar WHERE nomor_kamar = ?',
      [nomorKamar]
    ) as any[];

    if (existing && existing.length > 0) {
      connection.release();
      return NextResponse.json(
        { error: 'Nomor kamar sudah ada' },
        { status: 409 }
      );
    }

    const query = `
      INSERT INTO kamar (
        id, nomor_kamar, kelas, kapasitas, status, catatan, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, NOW())
    `;

    await connection.execute(query, [
      id, nomorKamar, kelas, kapasitas, status, catatan || null
    ]);

    connection.release();
    return NextResponse.json(
      { message: 'Kamar berhasil ditambahkan' },
      { status: 201 }
    );
  } catch (error: any) {
    if (connection) connection.release();
    console.error('Error:', error);
    return NextResponse.json(
      { error: 'Gagal menambahkan kamar: ' + error.message },
      { status: 500 }
    );
  }
}
