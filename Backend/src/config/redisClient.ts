import { createClient } from 'redis';
import dotenv from 'dotenv';
dotenv.config();

const redisUrl = process.env.REDIS_URL || `redis://:${process.env.REDIS_PASSWORD || ''}@${process.env.REDIS_HOST || '127.0.0.1'}:${process.env.REDIS_PORT || '6379'}`;

const redisClient = createClient({
    url: redisUrl
});

redisClient.on('error', (err) => console.error('Redis Client Error', err));

let isRedisConnected = false;
redisClient.connect().then(() => {
    isRedisConnected = true;
    console.log('📦 Redis client connected');
}).catch(console.error);

export { redisClient, isRedisConnected };
