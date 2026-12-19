import request from 'supertest';
import { createApp } from '../src/app.js';
import { createContainer } from '../src/container.js';
import { createPool } from '../src/db/pool.js';
import { migrate } from '../src/db/migrate.js';
import { MemoryRedis } from './fakes/memory-redis.js';

// Fast fake password hashing so tests don't spend ~50 ms per scrypt call.
export const fakeHash = async (plain) => `fake:${plain}`;
export const fakeVerify = async (plain, stored) => stored === `fake:${plain}`;

export const ADMIN = { firstName: 'Aarav', lastName: 'Sharma', email: 'admin@example.com', password: 'Admin12345' };
export const SITA = { firstName: 'Sita', lastName: 'Gurung', email: 'sita@example.com', password: 'Secret123' };
export const RAM = { firstName: 'Ram', lastName: 'Thapa', email: 'ram@example.com', password: 'Secret456' };

// One pool and one migration run per test file (each file runs in its own worker).
const testPool = createPool(process.env.DATABASE_URL);
const ready = migrate(testPool);

// A fresh app with an empty users table and one admin, for every test.
export async function buildTestApp(overrides = {}) {
  await ready;
  await testPool.query('TRUNCATE users CASCADE');
  const container = createContainer({
    pool: testPool,
    redis: new MemoryRedis(),
    hashPassword: fakeHash,
    verifyPassword: fakeVerify,
    ...overrides,
  });
  const admin = await container.usersService.create(ADMIN, { role: 'admin' });
  return { app: createApp(container), container, admin };
}

// Register (or log in) and return { user, token, agent }. The agent keeps the refresh cookie.
export async function registerAs(app, person) {
  const agent = request.agent(app);
  const res = await agent.post('/api/v1/auth/register').send(person);
  return { user: res.body.data.user, token: res.body.data.accessToken, agent };
}

export async function loginAs(app, { email, password }) {
  const agent = request.agent(app);
  const res = await agent.post('/api/v1/auth/login').send({ email, password });
  return { user: res.body.data.user, token: res.body.data.accessToken, agent };
}

export const bearer = (token) => ({ Authorization: `Bearer ${token}` });
