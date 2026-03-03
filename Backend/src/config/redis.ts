import { createClient } from 'redis';
import dotenv from 'dotenv';
import path from 'path';

// ระบุ Path แบบ Absolute เพื่อป้องกันปัญหาหาไฟล์ไม่เจอ
dotenv.config();

const redisClient = createClient({
  password: process.env.REDIS_PASSWORD,
  socket: {
    host: process.env.REDIS_HOST,
    port: parseInt(process.env.REDIS_PORT || '6379'),
  }
});

redisClient.on('error', (err) => console.error('❌ Redis: Client Error', err));
redisClient.on('connect', () => console.log('🚀 Redis: Connected to Cache successfully!'));

// สั่งเชื่อมต่อทันที
(async () => {
  await redisClient.connect();
})();

export default redisClient;