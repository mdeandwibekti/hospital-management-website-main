import { NextResponse } from 'next/server';
import { pool } from '@/lib/db';

// GET - Ambil semua resep obat
export async function GET() {
  try {
    const [rows] = await pool.execute(`
      SELECT 
        ro.id, ro.rekam_medis_id, ro.obat_id, ro.jumlah, ro.dosis,
        ro.durasi, ro.catatan, ro.created_at,
        o.nama as obat_nama, o.kode_obat, o.satuan,
        rm.pasien_id, p.nama as pasien_nama
      FROM resep_obat ro
      JOIN obat o ON ro.obat_id = o.id
      JOIN rekam_medis rm ON ro.rekam_medis_id = rm.id
      JOIN pasien p ON rm.pasien_id = p.id
      ORDER BY ro.created_at DESC
    `);
    return NextResponse.json(rows);
  } catch (error: any) {
    console.error('Database error:', error);
    return NextResponse.json(
      { error: 'Gagal mengambil data resep obat: ' + error.message },
      { status: 500 }
    );
  }
}

// POST - Tambah resep obat baru
export async function POST(request: Request) {
  let connection;
  try {
    const body = await request.json();
    const {
      id, rekamMedisId, obatId, jumlah, dosis, durasi, catatan
    } = body;

    // Validasi required fields
    if (!id || !rekamMedisId || !obatId || !jumlah || !dosis) {
      return NextResponse.json(
        { error: 'Field yang diperlukan belum lengkap' },
        { status: 400 }
      );
    }

    connection = await pool.getConnection();

    // Validasi rekam medis dan obat ada
    const [rekamMedis] = await connection.execute(
      'SELECT id FROM rekam_medis WHERE id = ?',
      [rekamMedisId]
    ) as any[];

    const [obat] = await connection.execute(
      'SELECT id FROM obat WHERE id = ?',
      [obatId]
    ) as any[];

    if (!rekamMedis || rekamMedis.length === 0 || !obat || obat.length === 0) {
      connection.release();
      return NextResponse.json(
        { error: 'Rekam medis atau obat tidak ditemukan' },
        { status: 404 }
      );
    }

    const query = `
      INSERT INTO resep_obat (
        id, rekam_medis_id, obat_id, jumlah, dosis, durasi, catatan, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, NOW())
    `;

    await connection.execute(query, [
      id, rekamMedisId, obatId, jumlah, dosis, durasi || null, catatan || null
    ]);

    connection.release();
    return NextResponse.json(
      { message: 'Resep obat berhasil ditambahkan' },
      { status: 201 }
    );
  } catch (error: any) {
    if (connection) connection.release();
    console.error('Error:', error);
    return NextResponse.json(
      { error: 'Gagal menambahkan resep obat: ' + error.message },
      { status: 500 }
    );
  }
}
