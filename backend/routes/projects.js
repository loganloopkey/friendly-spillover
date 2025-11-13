const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/projectController');
const { requireAuth } = require('../middleware/auth');

router.get('/', ctrl.listProjects);
router.get('/:id', ctrl.getProject);
router.post('/', requireAuth, ctrl.createProject);

module.exports = router;
