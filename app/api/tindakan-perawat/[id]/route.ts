import { NextResponse } from 'next/server';
import { pool } from '@/lib/db';

// PUT - Update tindakan perawat
export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  let connection;
  try {
    const { id } = await params;
    const body = await request.json();
    const { tindakan, catatan } = body;

    connection = await pool.getConnection();

    // Cek tindakan perawat ada
    const [existing] = await connection.execute(
      'SELECT id FROM tindakan_perawat WHERE id = ?',
      [id]
    ) as any[];

    if (!existing || existing.length === 0) {
      connection.release();
      return NextResponse.json(
        { error: 'Tindakan perawat tidak ditemukan' },
        { status: 404 }
      );
    }

    const query = `
      UPDATE tindakan_perawat SET 
        tindakan = COALESCE(?, tindakan),
        catatan = COALESCE(?, catatan)
      WHERE id = ?
    `;

    await connection.execute(query, [
      tindakan, catatan, id
    ]);

    connection.release();
    return NextResponse.json(
      { message: 'Tindakan perawat berhasil diperbarui' },
      { status: 200 }
    );
  } catch (error: any) {
    if (connection) connection.release();
    console.error('Error:', error);
    return NextResponse.json(
      { error: 'Gagal memperbarui tindakan perawat: ' + error.message },
      { status: 500 }
    );
  }
}

// DELETE - Hapus tindakan perawat
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  let connection;
  try {
    const { id } = await params;

    connection = await pool.getConnection();

    // Cek tindakan perawat ada
    const [existing] = await connection.execute(
      'SELECT id FROM tindakan_perawat WHERE id = ?',
      [id]
    ) as any[];

    if (!existing || existing.length === 0) {
      connection.release();
      return NextResponse.json(
        { error: 'Tindakan perawat tidak ditemukan' },
        { status: 404 }
      );
    }

    await connection.execute('DELETE FROM tindakan_perawat WHERE id = ?', [id]);

    connection.release();
    return NextResponse.json(
      { message: 'Tindakan perawat berhasil dihapus' },
      { status: 200 }
    );
  } catch (error: any) {
    if (connection) connection.release();
    console.error('Error:', error);
    return NextResponse.json(
      { error: 'Gagal menghapus tindakan perawat: ' + error.message },
      { status: 500 }
    );
  }
}
