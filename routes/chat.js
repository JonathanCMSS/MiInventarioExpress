const express = require('express');
const router  = express.Router();
const { ensureAuth } = require('../config/auth');

// GET /chat
router.get('/', ensureAuth, (req, res) => {
  res.render('chat/index', {
    title: 'Chat en Tiempo Real',
    userName: req.session.userName
  });
});

module.exports = router;
