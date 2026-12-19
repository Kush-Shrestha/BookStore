import Redis from 'ioredis';
import { config } from './config/env.js';

// The only place that creates a Redis client. Repositories receive it through the container.
export function createRedis(url = config.redisUrl) {
  const client = new Redis(url, {
    maxRetriesPerRequest: 3,
    enableReadyCheck: true,
    lazyConnect: false,
  });

  // Log command errors instead of crashing the process.
  client.on('error', (err) => {
    console.error('[redis]', err.message);
  });

  return client;
}

export async function pingRedis(client) {
  const pong = await client.ping();
  if (pong !== 'PONG') throw new Error(`Unexpected Redis PING reply: ${pong}`);
  return pong;
}
