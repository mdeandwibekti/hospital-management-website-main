import mysql from 'mysql2/promise';

// Membuat connection pool agar koneksi database lebih efisien
export const pool = mysql.createPool({
  host: 'localhost',
  user: 'root',            // Ganti sesuai username MySQL Workbench Anda
  password: 'Deandwib12345*', // Ganti dengan password MySQL Workbench Anda
  database: 'simrs_db',    // Nama database yang kita buat kemarin
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  port: 3308,          
});