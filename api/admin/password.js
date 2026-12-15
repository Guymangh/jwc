'use strict';

const { verifySameOrigin, getSession, loadAdmin, saveAdmin, verifyPassword, hashPassword, signSession, sessionCookieHeader } = require('../../lib/auth');
const { readJsonBody, sendJson } = require('../../lib/store');

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    return sendJson(res, 405, { error: 'Method not allowed' });
  }
  if (!verifySameOrigin(req)) {
    return sendJson(res, 403, { error: 'Invalid request origin.' });
  }
  try {
    const session = await getSession(req);
    if (!session) return sendJson(res, 401, { error: 'Authentication required.' });

    const body = await readJsonBody(req, 8 * 1024);
    const currentPassword = String(body.currentPassword || '');
    const newPassword = String(body.newPassword || '');
    if (newPassword.length < 8) {
      return sendJson(res, 400, { error: 'New password must be at least 8 characters.' });
    }

    const admin = await loadAdmin();
    if (!verifyPassword(currentPassword, admin.salt, admin.hash)) {
      return sendJson(res, 400, { error: 'Current password is incorrect.' });
    }

    const { salt, hash } = hashPassword(newPassword);
    const updated = { ...admin, salt, hash, updatedAt: new Date().toISOString() };
    await saveAdmin(updated);

    const token = signSession(updated);
    return sendJson(res, 200, { ok: true }, { 'Set-Cookie': sessionCookieHeader(token) });
  } catch (err) {
    return sendJson(res, err.status || 500, { error: err.message || 'Server error' });
  }
};
