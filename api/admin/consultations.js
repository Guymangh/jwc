'use strict';

const { getSession } = require('../../lib/auth');
const { loadConsultations, sendJson } = require('../../lib/store');

module.exports = async function handler(req, res) {
  if (req.method !== 'GET') {
    return sendJson(res, 405, { error: 'Method not allowed' });
  }
  try {
    const session = await getSession(req);
    if (!session) return sendJson(res, 401, { error: 'Authentication required.' });

    const consultations = await loadConsultations();
    return sendJson(res, 200, { consultations });
  } catch (err) {
    return sendJson(res, 500, { error: err.message || 'Server error' });
  }
};
