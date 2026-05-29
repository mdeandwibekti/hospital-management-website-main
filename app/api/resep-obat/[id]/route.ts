import { NextResponse } from 'next/server';
import { pool } from '@/lib/db';

// PUT - Update resep obat
export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  let connection;
  try {
    const { id } = await params;
    const body = await request.json();
    const { jumlah, dosis, durasi, catatan } = body;

    connection = await pool.getConnection();

    // Cek resep obat ada
    const [existing] = await connection.execute(
      'SELECT id FROM resep_obat WHERE id = ?',
      [id]
    ) as any[];

    if (!existing || existing.length === 0) {
      connection.release();
      return NextResponse.json(
        { error: 'Resep obat tidak ditemukan' },
        { status: 404 }
      );
    }

    const query = `
      UPDATE resep_obat SET 
        jumlah = COALESCE(?, jumlah),
        dosis = COALESCE(?, dosis),
        durasi = COALESCE(?, durasi),
        catatan = COALESCE(?, catatan)
      WHERE id = ?
    `;

    await connection.execute(query, [
      jumlah, dosis, durasi, catatan, id
    ]);

    connection.release();
    return NextResponse.json(
      { message: 'Resep obat berhasil diperbarui' },
      { status: 200 }
    );
  } catch (error: any) {
    if (connection) connection.release();
    console.error('Error:', error);
    return NextResponse.json(
      { error: 'Gagal memperbarui resep obat: ' + error.message },
      { status: 500 }
    );
  }
}

// DELETE - Hapus resep obat
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  let connection;
  try {
    const { id } = await params;

    connection = await pool.getConnection();

    // Cek resep obat ada
    const [existing] = await connection.execute(
      'SELECT id FROM resep_obat WHERE id = ?',
      [id]
    ) as any[];

    if (!existing || existing.length === 0) {
      connection.release();
      return NextResponse.json(
        { error: 'Resep obat tidak ditemukan' },
        { status: 404 }
      );
    }

    await connection.execute('DELETE FROM resep_obat WHERE id = ?', [id]);

    connection.release();
    return NextResponse.json(
      { message: 'Resep obat berhasil dihapus' },
      { status: 200 }
    );
  } catch (error: any) {
    if (connection) connection.release();
    console.error('Error:', error);
    return NextResponse.json(
      { error: 'Gagal menghapus resep obat: ' + error.message },
      { status: 500 }
    );
  }
}
