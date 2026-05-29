import mysql from 'mysql2/promise';

// Membuat connection pool agar koneksi database lebih efisien
export const pool = mysql.createPool({
  host:     process.env.DB_HOST     || 'localhost',
  user:     process.env.DB_USER     || 'root',
  password: process.env.DB_PASSWORD || 'Deandwib12345*',
  database: process.env.DB_NAME     || 'simrs_db',
  port:     Number(process.env.DB_PORT) || 3308,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  enableKeepAlive: true,
  keepAliveInitialDelayMs: 0,
});

// Test koneksi database saat server start
pool.getConnection()
  .then(conn => {
    console.log('✅ Database connected successfully');
    conn.release();
  })
  .catch(err => {
    console.error('❌ Database connection failed:', err.message);
    console.error('Pastikan MySQL server berjalan dan konfigurasi .env sudah benar');
  });