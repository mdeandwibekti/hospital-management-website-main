import { NextResponse } from 'next/server';
import { pool } from '@/lib/db';

// GET - Ambil semua obat
export async function GET() {
  try {
    const [rows] = await pool.execute(
      'SELECT * FROM obat ORDER BY nama ASC'
    );
    return NextResponse.json(rows);
  } catch (error: any) {
    console.error('Database error:', error);
    return NextResponse.json(
      { error: 'Gagal mengambil data obat: ' + error.message },
      { status: 500 }
    );
  }
}

// POST - Tambah obat baru
export async function POST(request: Request) {
  let connection;
  try {
    const body = await request.json();
    const {
      id, nama, kodeObat, kategori, satuan,
      stok = 0, harga, stokMinimum = 10, keterangan
    } = body;

    // Validasi required fields
    if (!id || !nama || !kodeObat || !kategori || !satuan || !harga) {
      return NextResponse.json(
        { error: 'Field yang diperlukan belum lengkap' },
        { status: 400 }
      );
    }

    connection = await pool.getConnection();

    // Cek kode obat tidak duplikat
    const [existing] = await connection.execute(
      'SELECT id FROM obat WHERE kode_obat = ?',
      [kodeObat]
    ) as any[];

    if (existing && existing.length > 0) {
      connection.release();
      return NextResponse.json(
        { error: 'Kode obat sudah terdaftar' },
        { status: 409 }
      );
    }

    const query = `
      INSERT INTO obat (
        id, nama, kode_obat, kategori, satuan,
        stok, harga, keterangan, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW())
    `;

    await connection.execute(query, [
      id, nama, kodeObat, kategori, satuan,
      stok, harga, keterangan || null
    ]);

    connection.release();
    return NextResponse.json(
      { message: 'Obat berhasil ditambahkan' },
      { status: 201 }
    );
  } catch (error: any) {
    if (connection) connection.release();
    console.error('Error:', error);
    return NextResponse.json(
      { error: 'Gagal menambahkan obat: ' + error.message },
      { status: 500 }
    );
  }
}
