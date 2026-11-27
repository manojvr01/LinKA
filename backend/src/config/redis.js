import Redis from 'ioredis';

// In-memory fallback cache if Redis server is unavailable
class InMemoryCache {
  constructor() {
    this.store = new Map();
    this.ttls = new Map();
  }

  async get(key) {
    if (this.ttls.has(key) && Date.now() > this.ttls.get(key)) {
      this.store.delete(key);
      this.ttls.delete(key);
      return null;
    }
    const val = this.store.get(key);
    return val !== undefined ? val : null;
  }

  async set(key, value, mode, duration) {
    this.store.set(key, value);
    if (mode === 'EX' && duration) {
      this.ttls.set(key, Date.now() + duration * 1000);
    }
    return 'OK';
  }

  async del(key) {
    this.store.delete(key);
    this.ttls.delete(key);
    return 1;
  }

  async incr(key) {
    const current = parseInt(this.store.get(key) || '0', 10);
    const next = current + 1;
    this.store.set(key, String(next));
    return next;
  }

  async expire(key, seconds) {
    this.ttls.set(key, Date.now() + seconds * 1000);
    return 1;
  }
}

const memoryFallback = new InMemoryCache();
let redisClient = null;
let isRedisConnected = false;

const initRedis = () => {
  const redisUrl = process.env.REDIS_URL || 'redis://127.0.0.1:6379';

  try {
    redisClient = new Redis(redisUrl, {
      lazyConnect: true,
      maxRetriesPerRequest: 1,
      connectTimeout: 2000,
      retryStrategy: (times) => {
        if (times > 3) {
          // Stop retrying excessively if Redis is offline
          return null;
        }
        return Math.min(times * 100, 1000);
      },
    });

    redisClient.on('connect', () => {
      isRedisConnected = true;
      console.log(`⚡ Redis Connected successfully (${redisUrl})`);
    });

    redisClient.on('error', (err) => {
      if (isRedisConnected) {
        console.warn(`⚠️ Redis error: ${err.message}. Using in-memory fallback.`);
      }
      isRedisConnected = false;
    });

    redisClient.connect().catch(() => {
      console.log('ℹ️ Local Redis not detected. Activated high-performance In-Memory cache & rate limiter.');
    });
  } catch (err) {
    console.warn('⚠️ Could not initialize Redis client, using in-memory fallback:', err.message);
    isRedisConnected = false;
  }
};

export const cacheGet = async (key) => {
  if (isRedisConnected && redisClient) {
    try {
      return await redisClient.get(key);
    } catch {
      return await memoryFallback.get(key);
    }
  }
  return await memoryFallback.get(key);
};

export const cacheSet = async (key, value, ttlSeconds = 86400) => {
  const serialized = typeof value === 'object' ? JSON.stringify(value) : String(value);
  if (isRedisConnected && redisClient) {
    try {
      return await redisClient.set(key, serialized, 'EX', ttlSeconds);
    } catch {
      return await memoryFallback.set(key, serialized, 'EX', ttlSeconds);
    }
  }
  return await memoryFallback.set(key, serialized, 'EX', ttlSeconds);
};

export const cacheDel = async (key) => {
  if (isRedisConnected && redisClient) {
    try {
      return await redisClient.del(key);
    } catch {
      return await memoryFallback.del(key);
    }
  }
  return await memoryFallback.del(key);
};

export const cacheIncr = async (key, ttlSeconds = 60) => {
  if (isRedisConnected && redisClient) {
    try {
      const count = await redisClient.incr(key);
      if (count === 1 && ttlSeconds) {
        await redisClient.expire(key, ttlSeconds);
      }
      return count;
    } catch {
      const count = await memoryFallback.incr(key);
      if (count === 1 && ttlSeconds) {
        await memoryFallback.expire(key, ttlSeconds);
      }
      return count;
    }
  }
  const count = await memoryFallback.incr(key);
  if (count === 1 && ttlSeconds) {
    await memoryFallback.expire(key, ttlSeconds);
  }
  return count;
};

export const getRedisStatus = () => ({
  connected: isRedisConnected,
  type: isRedisConnected ? 'Redis Cluster/Instance' : 'In-Memory Fallback',
});

export { initRedis, redisClient };
