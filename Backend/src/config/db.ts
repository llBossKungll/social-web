import { Pool } from 'pg';
import dotenv from 'dotenv';
import path from 'path';

// มั่นใจว่าโหลด .env ก่อนสร้าง Pool
dotenv.config({ path: path.join(process.cwd(), '.env') });

const pool = new Pool({
  user: process.env.DB_USER,
  host: 'localhost', // บังคับใช้ IPv4
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: Number(process.env.DB_PORT) || 5432,
  // เพิ่มบรรทัดนี้เพื่อป้องกันปัญหาเรื่อง SSL ในเครื่อง Local
  ssl: false, 
});

// ตรวจสอบการเชื่อมต่อ
pool.on('connect', () => {
  console.log('🐘 PostgreSQL: Pool connected');
});

pool.on('error', (err) => {
  console.error('❌ PostgreSQL Unexpected Error:', err.message);
});

export default pool;