'use strict';

const fs = require('fs');
const path = require('path');
const { Pool } = require('pg');

function loadLocalEnv() {
  if (global.__jwcEnvLoaded) return;
  global.__jwcEnvLoaded = true;
  const envPath = path.join(__dirname, '..', '.env');
  if (!fs.existsSync(envPath)) return;
  try {
    const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
    for (const raw of lines) {
      const line = raw.trim();
      if (!line || line.startsWith('#')) continue;
      const eq = line.indexOf('=');
      if (eq === -1) continue;
      const key = line.slice(0, eq).trim();
      let val = line.slice(eq + 1).trim();
      if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
        val = val.slice(1, -1);
      }
      if (key && process.env[key] === undefined) {
        process.env[key] = val;
      }
    }
  } catch {
    // Ignore .env read errors in restricted environments
  }
}

loadLocalEnv();

function getDatabaseUrl() {
  return (
    process.env.DATABASE_URL ||
    process.env.POSTGRES_URL ||
    process.env.SUPABASE_DB_URL ||
    ''
  ).trim();
}

function hasPostgres() {
  return Boolean(getDatabaseUrl());
}

function buildPoolConfig(rawUrl) {
  let parsed;
  try {
    parsed = new URL(rawUrl);
  } catch {
    return {
      connectionString: rawUrl,
      ssl: { rejectUnauthorized: false },
      max: 5,
      idleTimeoutMillis: 15000,
      connectionTimeoutMillis: 10000
    };
  }

  const host = (parsed.hostname || '').toLowerCase();
  const isLocal = host === 'localhost' || host === '127.0.0.1' || host === '::1';
  const sslMode = (parsed.searchParams.get('sslmode') || '').toLowerCase();
  const disableSsl = sslMode === 'disable' || (isLocal && !sslMode);

  // Prevent pg-connection-string sslmode from overriding rejectUnauthorized on serverless
  parsed.searchParams.delete('sslmode');

  return {
    connectionString: parsed.toString(),
    ssl: disableSsl ? false : { rejectUnauthorized: false },
    max: 5,
    idleTimeoutMillis: 15000,
    connectionTimeoutMillis: 10000
  };
}

function getPool() {
  const url = getDatabaseUrl();
  if (!url) return null;
  if (!global.__jwcPgPool) {
    global.__jwcPgPool = new Pool(buildPoolConfig(url));
    global.__jwcPgPool.on('error', () => {
      // Prevent unhandled pool idle client errors from crashing the process
    });
  }
  return global.__jwcPgPool;
}

const SCHEMA_STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS public.consultations (
    id TEXT PRIMARY KEY,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT NOT NULL DEFAULT '',
    office TEXT NOT NULL DEFAULT 'Either / Cross-border',
    location TEXT NOT NULL DEFAULT '',
    area TEXT NOT NULL DEFAULT 'General',
    attorney TEXT NOT NULL DEFAULT '',
    message TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'in_review', 'scheduled', 'closed')),
    notes TEXT NOT NULL DEFAULT ''
  )`,
  `CREATE INDEX IF NOT EXISTS idx_consultations_created_at ON public.consultations (created_at DESC)`,
  `CREATE INDEX IF NOT EXISTS idx_consultations_status ON public.consultations (status)`,
  `CREATE TABLE IF NOT EXISTS public.admin_users (
    id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
    email TEXT NOT NULL,
    salt TEXT NOT NULL,
    hash TEXT NOT NULL,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`,
  `CREATE TABLE IF NOT EXISTS public.rate_limits (
    key TEXT PRIMARY KEY,
    count INTEGER NOT NULL DEFAULT 1,
    reset_at TIMESTAMPTZ NOT NULL
  )`,
  `ALTER TABLE public.consultations ENABLE ROW LEVEL SECURITY`,
  `ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY`,
  `ALTER TABLE public.rate_limits ENABLE ROW LEVEL SECURITY`
];

async function ensurePgSchema() {
  const pool = getPool();
  if (!pool) return false;
  if (!global.__jwcPgInitPromise) {
    global.__jwcPgInitPromise = (async () => {
      for (const sql of SCHEMA_STATEMENTS) {
        await pool.query(sql);
      }
    })().catch(err => {
      global.__jwcPgInitPromise = null;
      throw err;
    });
  }
  await global.__jwcPgInitPromise;
  return true;
}

async function pgQuery(text, params = []) {
  await ensurePgSchema();
  const pool = getPool();
  return pool.query(text, params);
}

module.exports = {
  getDatabaseUrl,
  hasPostgres,
  getPool,
  ensurePgSchema,
  pgQuery
};
