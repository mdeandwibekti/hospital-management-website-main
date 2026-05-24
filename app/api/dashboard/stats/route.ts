import { NextResponse } from "next/server";
import { pool } from "@/lib/db";

export async function GET() {
  try {
    // 1. Hitung total pasien
    const [totalPasienRows]: any = await pool.execute("SELECT COUNT(*) as count FROM pasien");
    
    // 2. Hitung appointment hari ini
    const [appointmentHariIniRows]: any = await pool.execute(
      "SELECT COUNT(*) as count FROM appointment WHERE tanggal = CURDATE()"
    );
    
    // 3. Hitung pasien rawat inap aktif
    const [rawatInapRows]: any = await pool.execute(
      "SELECT COUNT(*) as count FROM pasien WHERE status = 'rawat_inap'"
    );
    
    // 4. Hitung kamar tersedia dan total kamar
    const [kamarRows]: any = await pool.execute(
      "SELECT COUNT(*) as total, SUM(CASE WHEN status = 'tersedia' THEN 1 ELSE 0 END) as tersedia FROM kamar"
    );
    
    // 5. Hitung obat hampir habis
    const [obatRows]: any = await pool.execute(
      "SELECT COUNT(*) as count FROM obat WHERE stok <= stok_minimum"
    );

    // 6. Data untuk Okupansi Kamar Berdasarkan Kelas
    const [kamarKelasRows]: any = await pool.execute(`
      SELECT kelas, 
             SUM(terisi) as terisi, 
             SUM(kapasitas - terisi) as tersedia 
      FROM kamar 
      GROUP BY kelas
    `);

    // 7. Data untuk Distribusi Status Appointment Hari Ini
    const [appointmentStatusRows]: any = await pool.execute(`
      SELECT status, COUNT(*) as value 
      FROM appointment 
      WHERE tanggal = CURDATE() 
      GROUP BY status
    `);

    // Mapping warna status appointment
    const colorMap: Record<string, string> = {
      menunggu: "#f59e0b",
      berlangsung: "#3b82f6",
      selesai: "#22c55e",
      batal: "#ef4444"
    };

    const appointmentByStatus = appointmentStatusRows.map((row: any) => ({
      name: row.status.charAt(0).toUpperCase() + row.status.slice(1),
      value: row.value,
      color: colorMap[row.status] || "#9ca3af"
    }));

    // 8. Ambil 5 Appointment Terakhir Hari Ini beserta Data Pasien & Dokter
    const [recentAppointments]: any = await pool.execute(`
      SELECT a.id, a.pasien_id, a.dokter_id, a.waktu_mulai, a.keluhan, a.status,
             p.nama as pasien_nama, d.nama as dokter_nama
      FROM appointment a
      JOIN pasien p ON a.pasien_id = p.id
      JOIN users d ON a.dokter_id = d.id
      WHERE a.tanggal = CURDATE()
      ORDER BY a.waktu_mulai DESC
      LIMIT 5
    `);

    // 9. Ambil 5 Rawat Inap Aktif beserta Data Pasien dan Nomor Kamar
    const [activeRawatInap]: any = await pool.execute(`
      SELECT ri.id, ri.tanggal_masuk, ri.diagnosis, p.nama as pasien_nama, k.nomor_kamar
      FROM rawat_inap ri
      JOIN pasien p ON ri.pasien_id = p.id
      JOIN kamar k ON ri.kamar_id = k.id
      WHERE ri.status = 'aktif'
      ORDER BY ri.tanggal_masuk DESC
      LIMIT 5
    `);

    return NextResponse.json({
      stats: {
        totalPasien: totalPasienRows[0].count,
        appointmentHariIni: appointmentHariIniRows[0].count,
        pasienRawatInap: rawatInapRows[0].count,
        kamarTersedia: kamarRows[0].tersedia || 0,
        totalKamar: kamarRows[0].total,
        obatHampirHabis: obatRows[0].count,
      },
      kamarByKelas: kamarKelasRows,
      appointmentByStatus: appointmentByStatus.filter((item: any) => item.value > 0),
      recentAppointments: recentAppointments,
      activeRawatInap: activeRawatInap
    });
  } catch (error: any) {
    console.error("Dashboard API Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}