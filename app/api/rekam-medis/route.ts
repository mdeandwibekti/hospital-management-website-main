import { NextResponse } from 'next/server';
import { pool } from '@/lib/db';

// GET - Ambil semua rekam medis
export async function GET() {
  try {
    const [rows] = await pool.execute(`
      SELECT 
        rm.id, rm.pasien_id, rm.dokter_id, rm.appointment_id,
        rm.tanggal, rm.keluhan, rm.diagnosis, rm.tindakan,
        rm.tekanan_darah, rm.suhu_badan, rm.berat_badan, rm.tinggi_badan, rm.denyut_nadi,
        rm.catatan, rm.created_at,
        p.nama as pasien_nama, p.noRM,
        u.nama as dokter_nama, u.spesialisasi
      FROM rekam_medis rm
      JOIN pasien p ON rm.pasien_id = p.id
      JOIN users u ON rm.dokter_id = u.id
      ORDER BY rm.tanggal DESC
    `);
    return NextResponse.json(rows);
  } catch (error: any) {
    console.error('Database error:', error);
    return NextResponse.json(
      { error: 'Gagal mengambil data rekam medis: ' + error.message },
      { status: 500 }
    );
  }
}

// POST - Tambah rekam medis baru
export async function POST(request: Request) {
  let connection;
  try {
    const body = await request.json();
    const {
      id, pasienId, dokterId, appointmentId, tanggal, keluhan, diagnosis, tindakan,
      tekananDarah, suhuBadan, beratBadan, tinggiBadan, denyutNadi, catatan
    } = body;

    // Validasi required fields
    if (!id || !pasienId || !dokterId || !tanggal || !keluhan || !diagnosis) {
      return NextResponse.json(
        { error: 'Field yang diperlukan belum lengkap' },
        { status: 400 }
      );
    }

    const formattedDate = new Date(tanggal).toISOString().split('T')[0];
    connection = await pool.getConnection();

    // Validasi pasien dan dokter ada
    const [pasien] = await connection.execute(
      'SELECT id FROM pasien WHERE id = ?',
      [pasienId]
    ) as any[];

    const [dokter] = await connection.execute(
      'SELECT id FROM users WHERE id = ? AND role = "dokter"',
      [dokterId]
    ) as any[];

    if (!pasien || pasien.length === 0 || !dokter || dokter.length === 0) {
      connection.release();
      return NextResponse.json(
        { error: 'Pasien atau dokter tidak ditemukan' },
        { status: 404 }
      );
    }

    const query = `
      INSERT INTO rekam_medis (
        id, pasien_id, dokter_id, appointment_id, tanggal, keluhan, diagnosis, tindakan,
        tekanan_darah, suhu_badan, berat_badan, tinggi_badan, denyut_nadi, catatan, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())
    `;

    await connection.execute(query, [
      id, pasienId, dokterId, appointmentId || null, formattedDate, keluhan, diagnosis, tindakan || null,
      tekananDarah || null, suhuBadan || null, beratBadan || null, tinggiBadan || null, denyutNadi || null, catatan || null
    ]);

    connection.release();
    return NextResponse.json(
      { message: 'Rekam medis berhasil dibuat' },
      { status: 201 }
    );
  } catch (error: any) {
    if (connection) connection.release();
    console.error('Error:', error);
    return NextResponse.json(
      { error: 'Gagal membuat rekam medis: ' + error.message },
      { status: 500 }
    );
  }
}
