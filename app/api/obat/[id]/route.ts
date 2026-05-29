import { NextResponse } from 'next/server';
import { pool } from '@/lib/db';

// PUT - Update obat
export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  let connection;
  try {
    const { id } = await params;
    const body = await request.json();
    const { nama, kategori, satuan, stok, harga, keterangan } = body;

    connection = await pool.getConnection();

    // Cek obat ada
    const [existing] = await connection.execute(
      'SELECT id FROM obat WHERE id = ?',
      [id]
    ) as any[];

    if (!existing || existing.length === 0) {
      connection.release();
      return NextResponse.json(
        { error: 'Obat tidak ditemukan' },
        { status: 404 }
      );
    }

    const query = `
      UPDATE obat SET 
        nama = COALESCE(?, nama),
        kategori = COALESCE(?, kategori),
        satuan = COALESCE(?, satuan),
        stok = COALESCE(?, stok),
        harga = COALESCE(?, harga),
        keterangan = COALESCE(?, keterangan)
      WHERE id = ?
    `;

    await connection.execute(query, [
      nama, kategori, satuan, stok, harga, keterangan, id
    ]);

    connection.release();
    return NextResponse.json(
      { message: 'Obat berhasil diperbarui' },
      { status: 200 }
    );
  } catch (error: any) {
    if (connection) connection.release();
    console.error('Error:', error);
    return NextResponse.json(
      { error: 'Gagal memperbarui obat: ' + error.message },
      { status: 500 }
    );
  }
}

// DELETE - Hapus obat
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  let connection;
  try {
    const { id } = await params;

    connection = await pool.getConnection();

    // Cek obat ada
    const [existing] = await connection.execute(
      'SELECT id FROM obat WHERE id = ?',
      [id]
    ) as any[];

    if (!existing || existing.length === 0) {
      connection.release();
      return NextResponse.json(
        { error: 'Obat tidak ditemukan' },
        { status: 404 }
      );
    }

    // Cek apakah obat sudah digunakan di resep
    const [resep] = await connection.execute(
      'SELECT id FROM resep_obat WHERE obat_id = ?',
      [id]
    ) as any[];

    if (resep && resep.length > 0) {
      connection.release();
      return NextResponse.json(
        { error: 'Obat sudah digunakan dalam resep, tidak bisa dihapus' },
        { status: 409 }
      );
    }

    await connection.execute('DELETE FROM obat WHERE id = ?', [id]);

    connection.release();
    return NextResponse.json(
      { message: 'Obat berhasil dihapus' },
      { status: 200 }
    );
  } catch (error: any) {
    if (connection) connection.release();
    console.error('Error:', error);
    return NextResponse.json(
      { error: 'Gagal menghapus obat: ' + error.message },
      { status: 500 }
    );
  }
}
