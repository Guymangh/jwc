'use strict';

const { ensurePgSchema, getPool, hasPostgres } = require('./db');
const { loadAdmin } = require('./auth');

(async () => {
  if (!hasPostgres()) {
    console.error('DATABASE_URL is not set.');
    process.exit(1);
  }
  await ensurePgSchema();
  const admin = await loadAdmin();
  console.log(`PostgreSQL schema ready (consultations, admin_users, rate_limits). Admin account: ${admin.email}`);
  const pool = getPool();
  if (pool) await pool.end();
})().catch(err => {
  console.error('Database initialization failed:', err.message);
  process.exit(1);
});
