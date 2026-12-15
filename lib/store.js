'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { IS_VERCEL, LOCAL_DATA_DIR, getKvConfig, kvCommand } = require('./auth');

const CONSULTATIONS_FILE = path.join(LOCAL_DATA_DIR, 'consultations.json');
const VALID_STATUSES = new Set(['new', 'in_review', 'scheduled', 'closed']);

function ensureDir() {
  if (!fs.existsSync(LOCAL_DATA_DIR)) fs.mkdirSync(LOCAL_DATA_DIR, { recursive: true });
}

function getStorageMode() {
  if (getKvConfig()) return 'kv';
  if (IS_VERCEL) return 'ephemeral';
  return 'file';
}

async function loadConsultations() {
  if (getKvConfig()) {
    const raw = await kvCommand(['GET', 'jwc:consultations']);
    if (!raw) return [];
    try {
      const list = JSON.parse(raw);
      return Array.isArray(list) ? list : [];
    } catch {
      return [];
    }
  }
  ensureDir();
  if (!fs.existsSync(CONSULTATIONS_FILE)) {
    fs.writeFileSync(CONSULTATIONS_FILE, '[]');
    return [];
  }
  try {
    const list = JSON.parse(fs.readFileSync(CONSULTATIONS_FILE, 'utf8'));
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

async function saveConsultations(list) {
  if (getKvConfig()) {
    await kvCommand(['SET', 'jwc:consultations', JSON.stringify(list)]);
    return;
  }
  ensureDir();
  const tmp = CONSULTATIONS_FILE + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(list, null, 2));
  fs.renameSync(tmp, CONSULTATIONS_FILE);
}

function cleanStr(v, max = 500) {
  return String(v ?? '').trim().slice(0, max);
}

function makeRefId() {
  const rand = crypto.randomBytes(2).toString('hex').toUpperCase();
  const yr = new Date().getFullYear().toString().slice(-2);
  return `JWC-${yr}${rand}`;
}

function csvCell(v) {
  let s = String(v ?? '').replace(/\r?\n/g, ' ');
  // Neutralize spreadsheet formula injection (Excel / Google Sheets)
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
  return /[",]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

function toCsv(list) {
  const header = ['Reference', 'Date', 'Status', 'Name', 'Email', 'Phone', 'Preferred Office', 'Location', 'Practice Area', 'Preferred Attorney', 'Message', 'Internal Notes'];
  const rows = list.map(c => [
    c.id, c.createdAt, c.status, c.name, c.email, c.phone || '', c.office, c.location || '', c.area, c.attorney || '', c.message, c.notes || ''
  ].map(csvCell).join(','));
  return [header.join(','), ...rows].join('\n');
}

async function readJsonBody(req, maxBytes = 64 * 1024) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string') {
    try { return JSON.parse(req.body); } catch { throw Object.assign(new Error('Invalid JSON'), { status: 400 }); }
  }
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', chunk => {
      size += chunk.length;
      if (size > maxBytes) {
        reject(Object.assign(new Error('Payload too large'), { status: 413 }));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf8');
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(Object.assign(new Error('Invalid JSON'), { status: 400 }));
      }
    });
    req.on('error', reject);
  });
}

function sendJson(res, status, data, extraHeaders = {}) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    ...extraHeaders
  });
  res.end(JSON.stringify(data));
}

module.exports = {
  VALID_STATUSES,
  getStorageMode,
  loadConsultations,
  saveConsultations,
  cleanStr,
  makeRefId,
  toCsv,
  readJsonBody,
  sendJson
};
