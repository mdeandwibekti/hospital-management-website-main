import { NextResponse } from "next/server"
import { pool } from "@/lib/db"

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { email, password } = body

    if (!email || !password) {
      return NextResponse.json({ error: "Email dan Password wajib diisi!" }, { status: 400 })
    }

    // Cari user di database berdasarkan email riil
    const [rows]: any = await pool.execute(
      "SELECT id, nama, email, role, avatar, spesialisasi, nomor_str, telepon, alamat FROM users WHERE LOWER(email) = ? AND is_active = 1",
      [email.toLowerCase()]
    )

    // Validasi akun
    if (rows.length === 0) {
      return NextResponse.json({ error: "Akun tidak ditemukan atau tidak aktif!" }, { status: 401 })
    }

    const dbUser = rows[0]

    // Catatan untuk demo/tugas: Semua password disetujui selama >= 1 karakter sesuai auth-context lama Anda.
    // Jika Anda ingin menggunakan password spesifik, Anda bisa menambahkan kolom password di tabel users.
    if (password.length < 1) {
      return NextResponse.json({ error: "Password tidak valid!" }, { status: 401 })
    }

    // Mapping database fields (snake_case) ke TypeScript fields (camelCase)
    const user = {
      id: dbUser.id,
      nama: dbUser.nama,
      email: dbUser.email,
      role: dbUser.role,
      avatar: dbUser.avatar || undefined,
      spesialisasi: dbUser.spesialisasi || undefined,
      nomorSTR: dbUser.nomor_str || undefined,
      telepon: dbUser.telepon || undefined,
      alamat: dbUser.alamat || undefined,
      createdAt: new Date()
    }

    return NextResponse.json({ 
      message: "Login Berhasil", 
      user: user 
    }, { status: 200 })

  } catch (error: any) {
    console.error("Login API Error:", error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}