'use strict';

const { verifySameOrigin, getSession } = require('../../../lib/auth');
const { VALID_STATUSES, loadConsultations, saveConsultations, cleanStr, readJsonBody, sendJson } = require('../../../lib/store');

module.exports = async function handler(req, res) {
  if (!verifySameOrigin(req)) {
    return sendJson(res, 403, { error: 'Invalid request origin.' });
  }
  try {
    const session = await getSession(req);
    if (!session) return sendJson(res, 401, { error: 'Authentication required.' });

    const id = (req.query && req.query.id) || req.url.split('?')[0].split('/').pop();
    const list = await loadConsultations();
    const idx = list.findIndex(c => c.id === id);
    if (idx === -1) return sendJson(res, 404, { error: 'Consultation request not found.' });

    if (req.method === 'PATCH') {
      const body = await readJsonBody(req, 16 * 1024);
      if (body.status !== undefined) {
        if (!VALID_STATUSES.has(body.status)) {
          return sendJson(res, 400, { error: 'Invalid status value.' });
        }
        list[idx].status = body.status;
      }
      if (body.notes !== undefined) {
        list[idx].notes = cleanStr(body.notes, 4000);
      }
      list[idx].updatedAt = new Date().toISOString();
      await saveConsultations(list);
      return sendJson(res, 200, { ok: true, consultation: list[idx] });
    }

    if (req.method === 'DELETE') {
      list.splice(idx, 1);
      await saveConsultations(list);
      return sendJson(res, 200, { ok: true });
    }

    return sendJson(res, 405, { error: 'Method not allowed' });
  } catch (err) {
    return sendJson(res, err.status || 500, { error: err.message || 'Server error' });
  }
};
