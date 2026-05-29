import { NextResponse } from 'next/server';
import { pool } from '@/lib/db';

// GET - Ambil semua users/staff
export async function GET() {
  try {
    const [rows]: any = await pool.execute(
      'SELECT id, nama, email, role, spesialisasi, nomor_str, telepon, alamat, is_active, created_at FROM users ORDER BY nama ASC'
    );
    
    // Map database fields (snake_case) ke TypeScript fields (camelCase)
    const mappedRows = rows.map((row: any) => ({
      id: row.id,
      nama: row.nama,
      email: row.email,
      role: row.role,
      spesialisasi: row.spesialisasi || undefined,
      nomorSTR: row.nomor_str || undefined,
      telepon: row.telepon || undefined,
      alamat: row.alamat || undefined,
      isActive: row.is_active,
      createdAt: row.created_at
    }));
    
    return NextResponse.json(mappedRows);
  } catch (error: any) {
    console.error('Database error:', error);
    return NextResponse.json(
      { error: 'Gagal mengambil data staff: ' + error.message },
      { status: 500 }
    );
  }
}

// POST - Tambah staff baru
export async function POST(request: Request) {
  let connection;
  try {
    const body = await request.json();
    const {
      id, nama, email, password, role, spesialisasi, nomorSTR,
      telepon, alamat, isActive = true
    } = body;

    // Validasi required fields
    if (!id || !nama || !email || !role) {
      return NextResponse.json(
        { error: 'Field yang diperlukan belum lengkap' },
        { status: 400 }
      );
    }

    // Validasi role
    const validRoles = ['admin', 'dokter', 'perawat'];
    if (!validRoles.includes(role)) {
      return NextResponse.json(
        { error: 'Role tidak valid' },
        { status: 400 }
      );
    }

    connection = await pool.getConnection();

    // Cek email tidak duplikat
    const [existing] = await connection.execute(
      'SELECT id FROM users WHERE email = ?',
      [email]
    ) as any[];

    if (existing && existing.length > 0) {
      connection.release();
      return NextResponse.json(
        { error: 'Email sudah terdaftar' },
        { status: 409 }
      );
    }

    const query = `
      INSERT INTO users (
        id, nama, email, password, role, spesialisasi,
        nomor_str, telepon, alamat, is_active, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())
    `;

    await connection.execute(query, [
      id, nama, email, password || null, role, spesialisasi || null,
      nomorSTR || null, telepon || null, alamat || null, isActive
    ]);

    connection.release();
    return NextResponse.json(
      { message: 'Staff berhasil ditambahkan' },
      { status: 201 }
    );
  } catch (error: any) {
    if (connection) connection.release();
    console.error('Error:', error);
    return NextResponse.json(
      { error: 'Gagal menambahkan staff: ' + error.message },
      { status: 500 }
    );
  }
}
