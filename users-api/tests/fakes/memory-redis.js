export class MemoryRedis {
  constructor() {
    this.values = new Map();
    this.sets = new Map();
    this.expirations = new Map();
  }

  #cleanup(key) {
    const expiresAt = this.expirations.get(key);
    if (expiresAt !== undefined && expiresAt <= Date.now()) {
      this.values.delete(key);
      this.sets.delete(key);
      this.expirations.delete(key);
    }
  }

  async get(key) {
    this.#cleanup(key);
    return this.values.get(key) ?? null;
  }

  async set(key, value, mode, seconds) {
    this.values.set(key, value);
    if (mode === 'EX') this.expirations.set(key, Date.now() + seconds * 1000);
    else this.expirations.delete(key);
    return 'OK';
  }

  async exists(key) {
    this.#cleanup(key);
    return Number(this.values.has(key) || this.sets.has(key));
  }

  async ttl(key) {
    this.#cleanup(key);
    if (!this.values.has(key) && !this.sets.has(key)) return -2;
    const expiresAt = this.expirations.get(key);
    return expiresAt === undefined ? -1 : Math.max(0, Math.ceil((expiresAt - Date.now()) / 1000));
  }

  async sadd(key, member) {
    this.#cleanup(key);
    const members = this.sets.get(key) ?? new Set();
    const size = members.size;
    members.add(member);
    this.sets.set(key, members);
    return members.size - size;
  }

  async smembers(key) {
    this.#cleanup(key);
    return [...(this.sets.get(key) ?? [])];
  }

  async expire(key, seconds) {
    this.#cleanup(key);
    if (!this.values.has(key) && !this.sets.has(key)) return 0;
    this.expirations.set(key, Date.now() + seconds * 1000);
    return 1;
  }

  pipeline() {
    const commands = [];
    const pipeline = {
      set: (...args) => {
        commands.push(() => this.set(...args));
        return pipeline;
      },
      sadd: (...args) => {
        commands.push(() => this.sadd(...args));
        return pipeline;
      },
      expire: (...args) => {
        commands.push(() => this.expire(...args));
        return pipeline;
      },
      exec: async () => Promise.all(commands.map(async (command) => [null, await command()])),
    };
    return pipeline;
  }
}
