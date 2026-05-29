import { NextResponse } from 'next/server';
import { pool } from '@/lib/db';

// PUT - Update pasien
export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  let connection;
  try {
    const { id } = await params;
    const body = await request.json();
    const {
      nama, nik, tanggalLahir, jenisKelamin, golonganDarah, alamat, 
      telepon, email, pekerjaan, namaKeluarga, teleponKeluarga, alergi, status
    } = body;

    connection = await pool.getConnection();

    // Cek pasien ada
    const [existing] = await connection.execute(
      'SELECT id FROM pasien WHERE id = ?',
      [id]
    ) as any[];

    if (!existing || existing.length === 0) {
      connection.release();
      return NextResponse.json(
        { error: 'Pasien tidak ditemukan' },
        { status: 404 }
      );
    }

    // Jika NIK diubah, cek tidak duplikat
    if (nik) {
      const [nikExists] = await connection.execute(
        'SELECT id FROM pasien WHERE nik = ? AND id != ?',
        [nik, id]
      ) as any[];

      if (nikExists && nikExists.length > 0) {
        connection.release();
        return NextResponse.json(
          { error: 'NIK sudah terdaftar' },
          { status: 409 }
        );
      }
    }

    const formattedDate = tanggalLahir ? new Date(tanggalLahir).toISOString().split('T')[0] : null;
    const alergiString = alergi && Array.isArray(alergi) ? alergi.join(', ') : null;

    const query = `
      UPDATE pasien SET 
        nama = COALESCE(?, nama),
        nik = COALESCE(?, nik),
        tanggal_lahir = COALESCE(?, tanggal_lahir),
        jenis_kelamin = COALESCE(?, jenis_kelamin),
        golongan_darah = COALESCE(?, golongan_darah),
        alamat = COALESCE(?, alamat),
        telepon = COALESCE(?, telepon),
        email = COALESCE(?, email),
        pekerjaan = COALESCE(?, pekerjaan),
        nama_keluarga = COALESCE(?, nama_keluarga),
        telepon_keluarga = COALESCE(?, telepon_keluarga),
        alergi = COALESCE(?, alergi),
        status = COALESCE(?, status)
      WHERE id = ?
    `;

    await connection.execute(query, [
      nama, nik, formattedDate, jenisKelamin, golonganDarah,
      alamat, telepon, email, pekerjaan, namaKeluarga, teleponKeluarga,
      alergiString, status, id
    ]);

    connection.release();
    return NextResponse.json(
      { message: 'Pasien berhasil diperbarui' },
      { status: 200 }
    );
  } catch (error: any) {
    if (connection) connection.release();
    console.error('Error:', error);
    return NextResponse.json(
      { error: 'Gagal memperbarui pasien: ' + error.message },
      { status: 500 }
    );
  }
}

// DELETE - Hapus pasien
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  let connection;
  try {
    const { id } = await params;

    connection = await pool.getConnection();

    // Cek pasien ada
    const [existing] = await connection.execute(
      'SELECT id FROM pasien WHERE id = ?',
      [id]
    ) as any[];

    if (!existing || existing.length === 0) {
      connection.release();
      return NextResponse.json(
        { error: 'Pasien tidak ditemukan' },
        { status: 404 }
      );
    }

    // Cek apakah pasien memiliki appointment aktif
    const [appointment] = await connection.execute(
      'SELECT id FROM appointment WHERE pasien_id = ? AND status != "batal"',
      [id]
    ) as any[];

    if (appointment && appointment.length > 0) {
      connection.release();
      return NextResponse.json(
        { error: 'Pasien memiliki appointment aktif, tidak bisa dihapus' },
        { status: 409 }
      );
    }

    await connection.execute('DELETE FROM pasien WHERE id = ?', [id]);

    connection.release();
    return NextResponse.json(
      { message: 'Pasien berhasil dihapus' },
      { status: 200 }
    );
  } catch (error: any) {
    if (connection) connection.release();
    console.error('Error:', error);
    return NextResponse.json(
      { error: 'Gagal menghapus pasien: ' + error.message },
      { status: 500 }
    );
  }
}
