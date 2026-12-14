import pg from 'pg';
import { config } from '../config/env.js';

const { Pool, types } = pg;

// DATE (OID 1082) comes back as a plain 'YYYY-MM-DD' string, not a local-midnight Date.
// This avoids the timezone shift in Nepal (UTC+5:45) and anywhere else.
types.setTypeParser(1082, (value) => value);

// One shared connection pool per process. It reuses connections instead of opening one per query.
export function createPool(connectionString = config.database.url) {
  return new Pool({
    connectionString,
    connectionTimeoutMillis: 5_000,
  });
}
