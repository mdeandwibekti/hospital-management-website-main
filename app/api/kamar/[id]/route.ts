import { NextResponse } from 'next/server';
import { pool } from '@/lib/db';

// PUT - Update kamar
export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  let connection;
  try {
    const { id } = await params;
    const body = await request.json();
    const { kelas, kapasitas, status, catatan } = body;

    connection = await pool.getConnection();

    // Cek kamar ada
    const [existing] = await connection.execute(
      'SELECT id FROM kamar WHERE id = ?',
      [id]
    ) as any[];

    if (!existing || existing.length === 0) {
      connection.release();
      return NextResponse.json(
        { error: 'Kamar tidak ditemukan' },
        { status: 404 }
      );
    }

    const query = `
      UPDATE kamar SET 
        kelas = COALESCE(?, kelas),
        kapasitas = COALESCE(?, kapasitas),
        status = COALESCE(?, status),
        catatan = COALESCE(?, catatan)
      WHERE id = ?
    `;

    await connection.execute(query, [
      kelas, kapasitas, status, catatan, id
    ]);

    connection.release();
    return NextResponse.json(
      { message: 'Kamar berhasil diperbarui' },
      { status: 200 }
    );
  } catch (error: any) {
    if (connection) connection.release();
    console.error('Error:', error);
    return NextResponse.json(
      { error: 'Gagal memperbarui kamar: ' + error.message },
      { status: 500 }
    );
  }
}

// DELETE - Hapus kamar
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  let connection;
  try {
    const { id } = await params;

    connection = await pool.getConnection();

    // Cek kamar ada
    const [existing] = await connection.execute(
      'SELECT id FROM kamar WHERE id = ?',
      [id]
    ) as any[];

    if (!existing || existing.length === 0) {
      connection.release();
      return NextResponse.json(
        { error: 'Kamar tidak ditemukan' },
        { status: 404 }
      );
    }

    // Cek apakah ada pasien aktif di kamar
    const [activePatient] = await connection.execute(
      'SELECT id FROM rawat_inap WHERE kamar_id = ? AND status = "aktif"',
      [id]
    ) as any[];

    if (activePatient && activePatient.length > 0) {
      connection.release();
      return NextResponse.json(
        { error: 'Kamar masih ada pasien yang aktif, tidak bisa dihapus' },
        { status: 409 }
      );
    }

    await connection.execute('DELETE FROM kamar WHERE id = ?', [id]);

    connection.release();
    return NextResponse.json(
      { message: 'Kamar berhasil dihapus' },
      { status: 200 }
    );
  } catch (error: any) {
    if (connection) connection.release();
    console.error('Error:', error);
    return NextResponse.json(
      { error: 'Gagal menghapus kamar: ' + error.message },
      { status: 500 }
    );
  }
}
