import { randomUUID } from 'node:crypto';

// Key design (see src/redis.js):
//   refresh:token:{hash}    -> JSON row, TTL = token lifetime
//   refresh:id:{id}         -> hash (lets update() find the row by id)
//   refresh:family:{fam}    -> SET of hashes
//   refresh:user:{userId}   -> SET of hashes
// Only the SHA-256 hash of the cookie value is ever stored, never the raw token.
const tokenKey = (hash) => `refresh:token:${hash}`;
const idKey = (id) => `refresh:id:${id}`;
const familyKey = (familyId) => `refresh:family:${familyId}`;
const userKey = (userId) => `refresh:user:${userId}`;

function ttlSeconds(expiresAt) {
  const ms = new Date(expiresAt).getTime() - Date.now();
  return Math.max(1, Math.ceil(ms / 1000));
}

export class RefreshTokensRepository {
  constructor(redis) {
    this.redis = redis;
  }

  async create(data) {
    const now = new Date().toISOString();
    const row = {
      id: randomUUID(),
      userId: data.userId,
      tokenHash: data.tokenHash,
      familyId: data.familyId,
      expiresAt: data.expiresAt,
      revokedAt: data.revokedAt ?? null,
      replacedBy: data.replacedBy ?? null,
      createdAt: now,
      updatedAt: now,
    };
    const ttl = ttlSeconds(row.expiresAt);
    const pipe = this.redis.pipeline();
    pipe.set(tokenKey(row.tokenHash), JSON.stringify(row), 'EX', ttl);
    pipe.set(idKey(row.id), row.tokenHash, 'EX', ttl);
    pipe.sadd(familyKey(row.familyId), row.tokenHash);
    pipe.expire(familyKey(row.familyId), ttl);
    pipe.sadd(userKey(row.userId), row.tokenHash);
    pipe.expire(userKey(row.userId), ttl);
    await pipe.exec();
    return row;
  }

  async findByHash(tokenHash) {
    const raw = await this.redis.get(tokenKey(tokenHash));
    return raw ? JSON.parse(raw) : null;
  }

  async update(id, changes) {
    const tokenHash = await this.redis.get(idKey(id));
    if (!tokenHash) return null;
    const current = await this.findByHash(tokenHash);
    if (!current) return null;
    const row = { ...current, ...changes, updatedAt: new Date().toISOString() };
    const ttl = await this.redis.ttl(tokenKey(tokenHash));
    if (ttl > 0) {
      await this.redis.set(tokenKey(tokenHash), JSON.stringify(row), 'EX', ttl);
    }
    return row;
  }

  async revokeWhere(hashes) {
    const now = new Date().toISOString();
    for (const tokenHash of hashes) {
      const row = await this.findByHash(tokenHash);
      if (!row || row.revokedAt) continue;
      const ttl = await this.redis.ttl(tokenKey(tokenHash));
      if (ttl > 0) {
        row.revokedAt = now;
        row.updatedAt = now;
        await this.redis.set(tokenKey(tokenHash), JSON.stringify(row), 'EX', ttl);
      }
    }
  }

  async revokeFamily(familyId) {
    await this.revokeWhere(await this.redis.smembers(familyKey(familyId)));
  }

  async revokeAllForUser(userId) {
    await this.revokeWhere(await this.redis.smembers(userKey(userId)));
  }
}
