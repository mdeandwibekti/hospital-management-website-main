import { NextResponse } from "next/server";
import { pool } from "@/lib/db";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      email,
      password, // Sekarang menerima password dari frontend form
      nama,
      role,
      telepon,
      alamat,
      spesialisasi,
      nomorSTR
    } = body;

    // Validasi input wajib
    if (!email || !password || !nama || !role) {
      return NextResponse.json({ error: "Email, Password, Nama, dan Role wajib diisi!" }, { status: 400 });
    }

    // Generate ID unik untuk user baru
    const id = `${role}-${Date.now()}`;

    // Pastikan tabel 'users' Anda memiliki kolom password (VARCHAR) di MySQL Workbench
    // Gunakan snake_case untuk nama kolom database
    const query = `
      INSERT INTO users (
        id, nama, email, role, password, telepon, alamat, spesialisasi, nomor_str, is_active, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())
    `;

    const values = [
      id,
      nama,
      email.toLowerCase(),
      role,
      password, // Memasukkan password ke database
      telepon || null,
      alamat || null,
      role === "dokter" ? (spesialisasi || null) : null,
      role === "dokter" || role === "perawat" ? (nomorSTR || null) : null,
      true // is_active default true
    ];

    await pool.execute(query, values);

    return NextResponse.json({ message: "User baru berhasil didaftarkan!" }, { status: 201 });
  } catch (error: any) {
    console.error("Gagal melakukan registrasi user:", error);
    
    if (error.code === 'ER_DUP_ENTRY') {
      return NextResponse.json({ error: "Email sudah terdaftar di sistem!" }, { status: 400 });
    }
    
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}