import Redis from 'ioredis';

const { upstash_redis_url } = environmentVariables;
export const redis = new Redis(upstash_redis_url);