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
    this.memoryRows = redis ? null : new Map();
    this.memoryById = redis ? null : new Map();
    this.memoryFamily = redis ? null : new Map();
    this.memoryUser = redis ? null : new Map();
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
    if (!this.redis) {
      this.memoryRows.set(row.tokenHash, row);
      this.memoryById.set(row.id, row.tokenHash);
      const family = this.memoryFamily.get(row.familyId) ?? new Set();
      family.add(row.tokenHash);
      this.memoryFamily.set(row.familyId, family);
      const user = this.memoryUser.get(row.userId) ?? new Set();
      user.add(row.tokenHash);
      this.memoryUser.set(row.userId, user);
      return row;
    }
    const ttl = ttlSeconds(row.expiresAt);
    const pipe = this.redis.pipeline();
    pipe.set(tokenKey(row.tokenHash), JSON.stringify(row), 'EX', ttl);
    pipe.set(idKey(row.id), row.tokenHash, 'EX', ttl);
    pipe.sadd(familyKey(row.familyId), row.tokenHash);
    pipe.expire(familyKey(row.familyId), ttl);
    pipe.sadd(userKey(row.userId), row.tokenHash);
    pipe.expire(userKey(row.userId), ttl);
    const results = await pipe.exec();
    const failed = results?.find(([error]) => error)?.[0];
    if (failed) throw failed;
    return row;
  }

  async findByHash(tokenHash) {
    if (!this.redis) return this.memoryRows.get(tokenHash) ?? null;
    const raw = await this.redis.get(tokenKey(tokenHash));
    return raw ? JSON.parse(raw) : null;
  }

  async update(id, changes) {
    if (!this.redis) {
      const tokenHash = this.memoryById.get(id);
      if (!tokenHash) return null;
      const current = this.memoryRows.get(tokenHash);
      if (!current) return null;
      const row = { ...current, ...changes, updatedAt: new Date().toISOString() };
      this.memoryRows.set(tokenHash, row);
      return row;
    }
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
      if (!this.redis) {
        const row = this.memoryRows.get(tokenHash);
        if (row && !row.revokedAt) {
          row.revokedAt = now;
          row.updatedAt = now;
        }
        continue;
      }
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
    if (!this.redis) {
      await this.revokeWhere([...(this.memoryFamily.get(familyId) ?? [])]);
      return;
    }
    await this.revokeWhere(await this.redis.smembers(familyKey(familyId)));
  }

  async revokeAllForUser(userId) {
    if (!this.redis) {
      await this.revokeWhere([...(this.memoryUser.get(userId) ?? [])]);
      return;
    }
    await this.revokeWhere(await this.redis.smembers(userKey(userId)));
  }

  async findAll() {
    if (!this.redis) return [...this.memoryRows.values()];
    return [];
  }

  async findById(id) {
    if (!this.redis) {
      const tokenHash = this.memoryById.get(id);
      return tokenHash ? this.memoryRows.get(tokenHash) ?? null : null;
    }
    const tokenHash = await this.redis.get(idKey(id));
    return tokenHash ? this.findByHash(tokenHash) : null;
  }
}
