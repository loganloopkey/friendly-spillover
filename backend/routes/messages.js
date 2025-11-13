const express = require('express');
const router = express.Router();
const db = require('../db');
const { requireAuth } = require('../middleware/auth');
const { v4: uuidv4 } = require('uuid');

// get messages for a project
router.get('/:projectId', (req,res) => {
  const projectId = req.params.projectId;
  const rows = db.prepare('SELECT m.*, u.name as sender_name FROM messages m LEFT JOIN users u ON u.id = m.sender_id WHERE m.project_id = ? ORDER BY created_at ASC').all(projectId);
  res.json(rows);
});

// post message
router.post('/:projectId', requireAuth, (req,res) => {
  const projectId = req.params.projectId;
  const sender_id = req.user.id;
  const { text } = req.body;
  if (!text) return res.status(400).json({ error: 'Missing text' });
  const id = uuidv4();
  db.prepare('INSERT INTO messages (id, project_id, sender_id, text, created_at) VALUES (?,?,?,?,datetime("now"))').run(id, projectId, sender_id, text);
  res.json({ id, text });
});

module.exports = router;
