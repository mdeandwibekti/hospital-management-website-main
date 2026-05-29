import { NextResponse } from 'next/server';
import { pool } from '@/lib/db';

// PUT - Update appointment
export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  let connection;
  try {
    const { id } = await params;
    const body = await request.json();
    const { status, catatan } = body;

    if (!status) {
      return NextResponse.json(
        { error: 'Status harus diisi' },
        { status: 400 }
      );
    }

    connection = await pool.getConnection();

    // Cek appointment ada
    const [existing] = await connection.execute(
      'SELECT id FROM appointment WHERE id = ?',
      [id]
    ) as any[];

    if (!existing || existing.length === 0) {
      connection.release();
      return NextResponse.json(
        { error: 'Appointment tidak ditemukan' },
        { status: 404 }
      );
    }

    const query = 'UPDATE appointment SET status = ?, catatan = ? WHERE id = ?';
    await connection.execute(query, [status, catatan || null, id]);

    connection.release();
    return NextResponse.json(
      { message: 'Appointment berhasil diperbarui' },
      { status: 200 }
    );
  } catch (error: any) {
    if (connection) connection.release();
    console.error('Error:', error);
    return NextResponse.json(
      { error: 'Gagal memperbarui appointment: ' + error.message },
      { status: 500 }
    );
  }
}

// DELETE - Hapus appointment
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  let connection;
  try {
    const { id } = await params;

    connection = await pool.getConnection();

    // Cek appointment ada
    const [existing] = await connection.execute(
      'SELECT id FROM appointment WHERE id = ?',
      [id]
    ) as any[];

    if (!existing || existing.length === 0) {
      connection.release();
      return NextResponse.json(
        { error: 'Appointment tidak ditemukan' },
        { status: 404 }
      );
    }

    await connection.execute('DELETE FROM appointment WHERE id = ?', [id]);

    connection.release();
    return NextResponse.json(
      { message: 'Appointment berhasil dihapus' },
      { status: 200 }
    );
  } catch (error: any) {
    if (connection) connection.release();
    console.error('Error:', error);
    return NextResponse.json(
      { error: 'Gagal menghapus appointment: ' + error.message },
      { status: 500 }
    );
  }
}
