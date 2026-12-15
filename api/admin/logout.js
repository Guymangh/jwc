'use strict';

const { verifySameOrigin, sessionCookieHeader } = require('../../lib/auth');
const { sendJson } = require('../../lib/store');

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    return sendJson(res, 405, { error: 'Method not allowed' });
  }
  if (!verifySameOrigin(req)) {
    return sendJson(res, 403, { error: 'Invalid request origin.' });
  }
  return sendJson(res, 200, { ok: true }, { 'Set-Cookie': sessionCookieHeader('', true) });
};
