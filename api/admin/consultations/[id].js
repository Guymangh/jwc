'use strict';

const { verifySameOrigin, getSession } = require('../../../lib/auth');
const { VALID_STATUSES, updateConsultation, deleteConsultation, cleanStr, readJsonBody, sendJson } = require('../../../lib/store');

module.exports = async function handler(req, res) {
  if (!verifySameOrigin(req)) {
    return sendJson(res, 403, { error: 'Invalid request origin.' });
  }
  try {
    const session = await getSession(req);
    if (!session) return sendJson(res, 401, { error: 'Authentication required.' });

    const id = (req.query && req.query.id) || req.url.split('?')[0].split('/').pop();

    if (req.method === 'PATCH') {
      const body = await readJsonBody(req, 16 * 1024);
      const patch = {};
      if (body.status !== undefined) {
        if (!VALID_STATUSES.has(body.status)) {
          return sendJson(res, 400, { error: 'Invalid status value.' });
        }
        patch.status = body.status;
      }
      if (body.notes !== undefined) {
        patch.notes = cleanStr(body.notes, 4000);
      }
      const updated = await updateConsultation(id, patch);
      if (!updated) return sendJson(res, 404, { error: 'Consultation request not found.' });
      return sendJson(res, 200, { ok: true, consultation: updated });
    }

    if (req.method === 'DELETE') {
      const deleted = await deleteConsultation(id);
      if (!deleted) return sendJson(res, 404, { error: 'Consultation request not found.' });
      return sendJson(res, 200, { ok: true });
    }

    return sendJson(res, 405, { error: 'Method not allowed' });
  } catch (err) {
    return sendJson(res, err.status || 500, { error: err.message || 'Server error' });
  }
};
