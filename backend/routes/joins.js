const express = require('express');
const router = express.Router();
const { requireAuth } = require('../middleware/auth');
const db = require('../db');
const { v4: uuidv4 } = require('uuid');

router.post('/request', requireAuth, (req,res) => {
  const user_id = req.user.id;
  const { project_id, contribution } = req.body;
  if (!project_id) return res.status(400).json({ error: 'Missing project_id' });
  const id = uuidv4();
  db.prepare('INSERT INTO joins (id, project_id, user_id, role, status, contribution, created_at) VALUES (?,?,?,?,?,?,datetime("now"))')
    .run(id, project_id, user_id, 'helper', 'requested', contribution||0);
  res.json({ id, status: 'requested' });
});

// owner accepts/rejects
router.post('/:id/respond', requireAuth, (req,res) => {
  const joinId = req.params.id;
  const accept = req.body.accept;
  const j = db.prepare('SELECT j.*, p.owner_id FROM joins j JOIN projects p ON p.id = j.project_id WHERE j.id = ?').get(joinId);
  if (!j) return res.status(404).json({ error: 'Not found' });
  if (j.owner_id !== req.user.id) return res.status(403).json({ error: 'Not project owner' });
  const status = accept ? 'approved' : 'rejected';
  db.prepare('UPDATE joins SET status = ? WHERE id = ?').run(status, joinId);
  res.json({ id: joinId, status });
});

module.exports = router;
