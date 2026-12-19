import { describe, expect, it } from 'vitest';
import { RefreshTokensRepository } from '../../src/repositories/refresh-tokens.repository.js';
import { MemoryRedis } from '../fakes/memory-redis.js';

describe('RefreshTokensRepository with Redis', () => {
  it('stores token metadata and indexes with an expiry, using only the hash', async () => {
    const redis = new MemoryRedis();
    const repository = new RefreshTokensRepository(redis);
    const row = await repository.create({
      userId: 'user-1',
      tokenHash: 'a'.repeat(64),
      familyId: 'family-1',
      expiresAt: new Date(Date.now() + 60_000).toISOString(),
    });

    expect(await repository.findByHash(row.tokenHash)).toMatchObject({
      id: row.id,
      userId: 'user-1',
      tokenHash: 'a'.repeat(64),
    });
    expect(await redis.get(`refresh:id:${row.id}`)).toBe(row.tokenHash);
    expect(await redis.smembers('refresh:family:family-1')).toEqual([row.tokenHash]);
    expect(await redis.smembers('refresh:user:user-1')).toEqual([row.tokenHash]);
    expect(await redis.ttl(`refresh:token:${row.tokenHash}`)).toBeGreaterThan(0);
    expect(await repository.findByHash(row.tokenHash)).not.toHaveProperty('token');
  });

  it('revokes every token in a family and preserves the user index', async () => {
    const repository = new RefreshTokensRepository(new MemoryRedis());
    const expiration = new Date(Date.now() + 60_000).toISOString();
    const first = await repository.create({
      userId: 'user-1',
      tokenHash: 'a'.repeat(64),
      familyId: 'family-1',
      expiresAt: expiration,
    });
    const second = await repository.create({
      userId: 'user-1',
      tokenHash: 'b'.repeat(64),
      familyId: 'family-1',
      expiresAt: expiration,
    });

    await repository.revokeFamily('family-1');

    expect((await repository.findByHash(first.tokenHash)).revokedAt).toEqual(expect.any(String));
    expect((await repository.findByHash(second.tokenHash)).revokedAt).toEqual(expect.any(String));
  });

  it("revokes all of one user's tokens without affecting other users", async () => {
    const repository = new RefreshTokensRepository(new MemoryRedis());
    const expiresAt = new Date(Date.now() + 60_000).toISOString();
    const first = await repository.create({
      userId: 'user-1',
      tokenHash: 'a'.repeat(64),
      familyId: 'family-1',
      expiresAt,
    });
    const second = await repository.create({
      userId: 'user-1',
      tokenHash: 'b'.repeat(64),
      familyId: 'family-2',
      expiresAt,
    });
    const other = await repository.create({
      userId: 'user-2',
      tokenHash: 'c'.repeat(64),
      familyId: 'family-3',
      expiresAt,
    });

    await repository.revokeAllForUser('user-1');

    expect((await repository.findByHash(first.tokenHash)).revokedAt).toEqual(expect.any(String));
    expect((await repository.findByHash(second.tokenHash)).revokedAt).toEqual(expect.any(String));
    expect((await repository.findByHash(other.tokenHash)).revokedAt).toBeNull();
  });
});
