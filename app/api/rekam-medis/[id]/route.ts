import { NextResponse } from 'next/server';
import { pool } from '@/lib/db';

// PUT - Update rekam medis
export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  let connection;
  try {
    const { id } = await params;
    const body = await request.json();
    const {
      diagnosis, tindakan, tekananDarah, suhuBadan, beratBadan, tinggiBadan, denyutNadi, catatan
    } = body;

    connection = await pool.getConnection();

    // Cek rekam medis ada
    const [existing] = await connection.execute(
      'SELECT id FROM rekam_medis WHERE id = ?',
      [id]
    ) as any[];

    if (!existing || existing.length === 0) {
      connection.release();
      return NextResponse.json(
        { error: 'Rekam medis tidak ditemukan' },
        { status: 404 }
      );
    }

    const query = `
      UPDATE rekam_medis SET 
        diagnosis = COALESCE(?, diagnosis),
        tindakan = COALESCE(?, tindakan),
        tekanan_darah = COALESCE(?, tekanan_darah),
        suhu_badan = COALESCE(?, suhu_badan),
        berat_badan = COALESCE(?, berat_badan),
        tinggi_badan = COALESCE(?, tinggi_badan),
        denyut_nadi = COALESCE(?, denyut_nadi),
        catatan = COALESCE(?, catatan)
      WHERE id = ?
    `;

    await connection.execute(query, [
      diagnosis, tindakan, tekananDarah, suhuBadan, beratBadan, tinggiBadan, denyutNadi, catatan, id
    ]);

    connection.release();
    return NextResponse.json(
      { message: 'Rekam medis berhasil diperbarui' },
      { status: 200 }
    );
  } catch (error: any) {
    if (connection) connection.release();
    console.error('Error:', error);
    return NextResponse.json(
      { error: 'Gagal memperbarui rekam medis: ' + error.message },
      { status: 500 }
    );
  }
}

// DELETE - Hapus rekam medis
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  let connection;
  try {
    const { id } = await params;

    connection = await pool.getConnection();

    // Cek rekam medis ada
    const [existing] = await connection.execute(
      'SELECT id FROM rekam_medis WHERE id = ?',
      [id]
    ) as any[];

    if (!existing || existing.length === 0) {
      connection.release();
      return NextResponse.json(
        { error: 'Rekam medis tidak ditemukan' },
        { status: 404 }
      );
    }

    // Cek apakah ada resep obat terkait
    const [resep] = await connection.execute(
      'SELECT id FROM resep_obat WHERE rekam_medis_id = ?',
      [id]
    ) as any[];

    if (resep && resep.length > 0) {
      connection.release();
      return NextResponse.json(
        { error: 'Rekam medis memiliki resep obat, tidak bisa dihapus' },
        { status: 409 }
      );
    }

    await connection.execute('DELETE FROM rekam_medis WHERE id = ?', [id]);

    connection.release();
    return NextResponse.json(
      { message: 'Rekam medis berhasil dihapus' },
      { status: 200 }
    );
  } catch (error: any) {
    if (connection) connection.release();
    console.error('Error:', error);
    return NextResponse.json(
      { error: 'Gagal menghapus rekam medis: ' + error.message },
      { status: 500 }
    );
  }
}
