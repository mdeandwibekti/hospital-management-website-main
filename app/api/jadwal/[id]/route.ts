import { NextResponse } from 'next/server';
import { pool } from '@/lib/db';

// PUT - Update jadwal
export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  let connection;
  try {
    const { id } = await params;
    const body = await request.json();
    const { hari, waktuMulai, waktuSelesai, ruangan, keterangan, isActive } = body;

    connection = await pool.getConnection();

    // Cek jadwal ada
    const [existing] = await connection.execute(
      'SELECT id FROM jadwal WHERE id = ?',
      [id]
    ) as any[];

    if (!existing || existing.length === 0) {
      connection.release();
      return NextResponse.json(
        { error: 'Jadwal tidak ditemukan' },
        { status: 404 }
      );
    }

    const query = `
      UPDATE jadwal SET 
        hari = COALESCE(?, hari),
        waktu_mulai = COALESCE(?, waktu_mulai),
        waktu_selesai = COALESCE(?, waktu_selesai),
        ruangan = COALESCE(?, ruangan),
        keterangan = COALESCE(?, keterangan),
        is_active = COALESCE(?, is_active)
      WHERE id = ?
    `;

    await connection.execute(query, [
      hari, waktuMulai, waktuSelesai, ruangan, keterangan, isActive, id
    ]);

    connection.release();
    return NextResponse.json(
      { message: 'Jadwal berhasil diperbarui' },
      { status: 200 }
    );
  } catch (error: any) {
    if (connection) connection.release();
    console.error('Error:', error);
    return NextResponse.json(
      { error: 'Gagal memperbarui jadwal: ' + error.message },
      { status: 500 }
    );
  }
}

// DELETE - Hapus jadwal
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  let connection;
  try {
    const { id } = await params;

    connection = await pool.getConnection();

    // Cek jadwal ada
    const [existing] = await connection.execute(
      'SELECT id FROM jadwal WHERE id = ?',
      [id]
    ) as any[];

    if (!existing || existing.length === 0) {
      connection.release();
      return NextResponse.json(
        { error: 'Jadwal tidak ditemukan' },
        { status: 404 }
      );
    }

    await connection.execute('DELETE FROM jadwal WHERE id = ?', [id]);

    connection.release();
    return NextResponse.json(
      { message: 'Jadwal berhasil dihapus' },
      { status: 200 }
    );
  } catch (error: any) {
    if (connection) connection.release();
    console.error('Error:', error);
    return NextResponse.json(
      { error: 'Gagal menghapus jadwal: ' + error.message },
      { status: 500 }
    );
  }
}
