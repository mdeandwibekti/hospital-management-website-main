import { NextResponse } from 'next/server';
import { pool } from '@/lib/db';

// PUT - Update rawat inap
export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  let connection;
  try {
    const { id } = await params;
    const body = await request.json();
    const { status, tanggalKeluar, catatan } = body;

    connection = await pool.getConnection();

    // Cek rawat inap ada
    const [existing] = await connection.execute(
      'SELECT id FROM rawat_inap WHERE id = ?',
      [id]
    ) as any[];

    if (!existing || existing.length === 0) {
      connection.release();
      return NextResponse.json(
        { error: 'Rawat inap tidak ditemukan' },
        { status: 404 }
      );
    }

    const formattedDate = tanggalKeluar ? new Date(tanggalKeluar).toISOString().split('T')[0] : null;

    const query = `
      UPDATE rawat_inap SET 
        status = COALESCE(?, status),
        tanggal_keluar = COALESCE(?, tanggal_keluar),
        catatan = COALESCE(?, catatan)
      WHERE id = ?
    `;

    await connection.execute(query, [
      status, formattedDate, catatan, id
    ]);

    connection.release();
    return NextResponse.json(
      { message: 'Rawat inap berhasil diperbarui' },
      { status: 200 }
    );
  } catch (error: any) {
    if (connection) connection.release();
    console.error('Error:', error);
    return NextResponse.json(
      { error: 'Gagal memperbarui rawat inap: ' + error.message },
      { status: 500 }
    );
  }
}

// DELETE - Hapus rawat inap
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  let connection;
  try {
    const { id } = await params;

    connection = await pool.getConnection();

    // Cek rawat inap ada
    const [existing] = await connection.execute(
      'SELECT id FROM rawat_inap WHERE id = ?',
      [id]
    ) as any[];

    if (!existing || existing.length === 0) {
      connection.release();
      return NextResponse.json(
        { error: 'Rawat inap tidak ditemukan' },
        { status: 404 }
      );
    }

    // Cek apakah ada tindakan perawat terkait
    const [tindakan] = await connection.execute(
      'SELECT id FROM tindakan_perawat WHERE rawat_inap_id = ?',
      [id]
    ) as any[];

    if (tindakan && tindakan.length > 0) {
      connection.release();
      return NextResponse.json(
        { error: 'Rawat inap memiliki tindakan perawat, tidak bisa dihapus' },
        { status: 409 }
      );
    }

    await connection.execute('DELETE FROM rawat_inap WHERE id = ?', [id]);

    connection.release();
    return NextResponse.json(
      { message: 'Rawat inap berhasil dihapus' },
      { status: 200 }
    );
  } catch (error: any) {
    if (connection) connection.release();
    console.error('Error:', error);
    return NextResponse.json(
      { error: 'Gagal menghapus rawat inap: ' + error.message },
      { status: 500 }
    );
  }
}
