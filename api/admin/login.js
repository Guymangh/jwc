'use strict';

const { getClientIp, checkRateLimit, verifySameOrigin, loadAdmin, verifyPassword, signSession, sessionCookieHeader } = require('../../lib/auth');
const { cleanStr, readJsonBody, sendJson } = require('../../lib/store');

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    return sendJson(res, 405, { error: 'Method not allowed' });
  }
  if (!verifySameOrigin(req)) {
    return sendJson(res, 403, { error: 'Invalid request origin.' });
  }
  try {
    const ip = getClientIp(req);
    const allowed = await checkRateLimit('login', ip, 10, 900);
    if (!allowed) {
      return sendJson(res, 429, { error: 'Too many login attempts. Please wait 15 minutes and try again.' });
    }

    const body = await readJsonBody(req, 8 * 1024);
    const email = cleanStr(body.email, 160).toLowerCase();
    const password = String(body.password || '');
    const admin = await loadAdmin();

    if (email !== admin.email || !verifyPassword(password, admin.salt, admin.hash)) {
      return sendJson(res, 401, { error: 'Invalid email or password.' });
    }

    const token = signSession(admin);
    return sendJson(
      res,
      200,
      { ok: true, email: admin.email },
      { 'Set-Cookie': sessionCookieHeader(token) }
    );
  } catch (err) {
    return sendJson(res, err.status || 500, { error: err.message || 'Server error' });
  }
};
