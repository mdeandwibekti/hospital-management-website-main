import { NextResponse } from 'next/server';
import { pool } from '@/lib/db';

// PUT - Update staff
export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  let connection;
  try {
    const { id } = await params;
    const body = await request.json();
    const { nama, email, role, spesialisasi, nomorSTR, telepon, alamat, isActive } = body;

    connection = await pool.getConnection();

    // Cek staff ada
    const [existing] = await connection.execute(
      'SELECT id FROM users WHERE id = ?',
      [id]
    ) as any[];

    if (!existing || existing.length === 0) {
      connection.release();
      return NextResponse.json(
        { error: 'Staff tidak ditemukan' },
        { status: 404 }
      );
    }

    // Jika email diubah, cek tidak duplikat
    if (email) {
      const [emailExists] = await connection.execute(
        'SELECT id FROM users WHERE email = ? AND id != ?',
        [email, id]
      ) as any[];

      if (emailExists && emailExists.length > 0) {
        connection.release();
        return NextResponse.json(
          { error: 'Email sudah terdaftar' },
          { status: 409 }
        );
      }
    }

    const query = `
      UPDATE users SET 
        nama = COALESCE(?, nama),
        email = COALESCE(?, email),
        role = COALESCE(?, role),
        spesialisasi = COALESCE(?, spesialisasi),
        nomor_str = COALESCE(?, nomor_str),
        telepon = COALESCE(?, telepon),
        alamat = COALESCE(?, alamat),
        is_active = COALESCE(?, is_active)
      WHERE id = ?
    `;

    await connection.execute(query, [
      nama, email, role, spesialisasi, nomorSTR, telepon, alamat, isActive, id
    ]);

    connection.release();
    return NextResponse.json(
      { message: 'Staff berhasil diperbarui' },
      { status: 200 }
    );
  } catch (error: any) {
    if (connection) connection.release();
    console.error('Error:', error);
    return NextResponse.json(
      { error: 'Gagal memperbarui staff: ' + error.message },
      { status: 500 }
    );
  }
}

// DELETE - Hapus staff
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  let connection;
  try {
    const { id } = await params;

    connection = await pool.getConnection();

    // Cek staff ada
    const [existing] = await connection.execute(
      'SELECT id FROM users WHERE id = ?',
      [id]
    ) as any[];

    if (!existing || existing.length === 0) {
      connection.release();
      return NextResponse.json(
        { error: 'Staff tidak ditemukan' },
        { status: 404 }
      );
    }

    // Cek apakah staff masih memiliki appointment/rawat inap aktif
    const [appointment] = await connection.execute(
      'SELECT id FROM appointment WHERE dokter_id = ? AND status != "selesai"',
      [id]
    ) as any[];

    const [rawatInap] = await connection.execute(
      'SELECT id FROM rawat_inap WHERE dokter_id = ? AND status != "selesai"',
      [id]
    ) as any[];

    if ((appointment && appointment.length > 0) || (rawatInap && rawatInap.length > 0)) {
      connection.release();
      return NextResponse.json(
        { error: 'Staff masih memiliki appointment/rawat inap aktif, tidak bisa dihapus' },
        { status: 409 }
      );
    }

    await connection.execute('DELETE FROM users WHERE id = ?', [id]);

    connection.release();
    return NextResponse.json(
      { message: 'Staff berhasil dihapus' },
      { status: 200 }
    );
  } catch (error: any) {
    if (connection) connection.release();
    console.error('Error:', error);
    return NextResponse.json(
      { error: 'Gagal menghapus staff: ' + error.message },
      { status: 500 }
    );
  }
}
