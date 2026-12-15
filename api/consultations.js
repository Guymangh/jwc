'use strict';

const { getClientIp, checkRateLimit } = require('../lib/auth');
const { loadConsultations, saveConsultations, cleanStr, makeRefId, readJsonBody, sendJson } = require('../lib/store');

const MAX_STORED = 5000;

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    return sendJson(res, 405, { error: 'Method not allowed' });
  }
  try {
    const ip = getClientIp(req);
    const allowed = await checkRateLimit('consult', ip, 10, 900);
    if (!allowed) {
      return sendJson(res, 429, { error: 'Too many requests submitted recently. Please wait a few minutes or call our office directly.' });
    }

    const body = await readJsonBody(req, 32 * 1024);
    const name = cleanStr(body.name, 120);
    const email = cleanStr(body.email, 160);
    const phone = cleanStr(body.phone, 40);
    const office = cleanStr(body.office, 120) || 'Either / Cross-border';
    const location = cleanStr(body.location, 120);
    const area = cleanStr(body.area, 80) || 'General';
    const attorney = cleanStr(body.attorney, 120);
    const message = cleanStr(body.message, 4000);

    if (!name || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !message) {
      return sendJson(res, 400, { error: 'Please provide your name, a valid email address, and a brief summary of your matter.' });
    }

    const item = {
      id: makeRefId(),
      createdAt: new Date().toISOString(),
      name,
      email,
      phone,
      office,
      location,
      area,
      attorney,
      message,
      status: 'new',
      notes: ''
    };

    const list = await loadConsultations();
    list.unshift(item);
    if (list.length > MAX_STORED) list.length = MAX_STORED;
    await saveConsultations(list);

    return sendJson(res, 201, { ok: true, id: item.id, createdAt: item.createdAt });
  } catch (err) {
    return sendJson(res, err.status || 500, { error: err.message || 'Server error' });
  }
};
