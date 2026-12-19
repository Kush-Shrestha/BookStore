import { createApp } from './app.js';
import { config } from './config/env.js';
import { createContainer } from './container.js';
import { bootstrapAdmin } from './data/bootstrap-admin.js';
import { migrate } from './db/migrate.js';

const container = createContainer();
await migrate(container.pool); // apply any pending migrations before serving
await bootstrapAdmin(container.usersService, config.admin);
const app = createApp(container);

const server = app.listen(config.port, config.host, () => {
  console.log(`Users API on http://${config.host}:${config.port} (${config.env}, pid ${process.pid})`);
});

async function shutdown(signal) {
  console.log(`${signal} received - shutting down`);
  server.close();
  await container.pool.end();
  await container.redis?.quit();
  process.exit(0);
}
process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
