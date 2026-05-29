import { NextResponse } from 'next/server';
import { pool } from '@/lib/db';

// GET - Ambil semua rawat inap
export async function GET() {
  try {
    const [rows] = await pool.execute(`
      SELECT 
        ri.id, ri.pasien_id, ri.dokter_id, ri.kamar_id,
        ri.tanggal_masuk, ri.tanggal_keluar, ri.diagnosis, ri.status, ri.catatan, ri.created_at,
        p.nama as pasien_nama, p.noRM,
        u.nama as dokter_nama, u.spesialisasi,
        k.nomor_kamar, k.kelas
      FROM rawat_inap ri
      JOIN pasien p ON ri.pasien_id = p.id
      JOIN users u ON ri.dokter_id = u.id
      JOIN kamar k ON ri.kamar_id = k.id
      ORDER BY ri.tanggal_masuk DESC
    `);
    return NextResponse.json(rows);
  } catch (error: any) {
    console.error('Database error:', error);
    return NextResponse.json(
      { error: 'Gagal mengambil data rawat inap: ' + error.message },
      { status: 500 }
    );
  }
}

// POST - Tambah rawat inap baru
export async function POST(request: Request) {
  let connection;
  try {
    const body = await request.json();
    const {
      id, pasienId, dokterId, kamarId, tanggalMasuk, diagnosis, status = 'aktif', catatan
    } = body;

    // Validasi required fields
    if (!id || !pasienId || !dokterId || !kamarId || !tanggalMasuk || !diagnosis) {
      return NextResponse.json(
        { error: 'Field yang diperlukan belum lengkap' },
        { status: 400 }
      );
    }

    const formattedDate = new Date(tanggalMasuk).toISOString().split('T')[0];
    connection = await pool.getConnection();

    // Validasi pasien, dokter, dan kamar ada
    const [pasien] = await connection.execute(
      'SELECT id FROM pasien WHERE id = ?',
      [pasienId]
    ) as any[];

    const [dokter] = await connection.execute(
      'SELECT id FROM users WHERE id = ? AND role = "dokter"',
      [dokterId]
    ) as any[];

    const [kamar] = await connection.execute(
      'SELECT id, kapasitas FROM kamar WHERE id = ?',
      [kamarId]
    ) as any[];

    if (!pasien || pasien.length === 0 || !dokter || dokter.length === 0 || !kamar || kamar.length === 0) {
      connection.release();
      return NextResponse.json(
        { error: 'Pasien, dokter, atau kamar tidak ditemukan' },
        { status: 404 }
      );
    }

    // Cek kapasitas kamar
    const [occupancy] = await connection.execute(
      'SELECT COUNT(*) as count FROM rawat_inap WHERE kamar_id = ? AND status = "aktif"',
      [kamarId]
    ) as any[];

    if (occupancy[0].count >= kamar[0].kapasitas) {
      connection.release();
      return NextResponse.json(
        { error: 'Kapasitas kamar sudah penuh' },
        { status: 409 }
      );
    }

    const query = `
      INSERT INTO rawat_inap (
        id, pasien_id, dokter_id, kamar_id, tanggal_masuk,
        diagnosis, status, catatan, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW())
    `;

    await connection.execute(query, [
      id, pasienId, dokterId, kamarId, formattedDate,
      diagnosis, status, catatan || null
    ]);

    connection.release();
    return NextResponse.json(
      { message: 'Rawat inap berhasil dibuat' },
      { status: 201 }
    );
  } catch (error: any) {
    if (connection) connection.release();
    console.error('Error:', error);
    return NextResponse.json(
      { error: 'Gagal membuat rawat inap: ' + error.message },
      { status: 500 }
    );
  }
}
