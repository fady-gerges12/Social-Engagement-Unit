const express = require('express');
const {
  registerClient,
  loginUser,
  logoutUser,
  getCurrentUser
} = require('../controllers/auth.controller');
const { requireAuth } = require('../middleware/auth.middleware');

const router = express.Router();

router.post('/المستخدمون/تسجيل', registerClient);
router.post('/المستخدمون/دخول', loginUser);
router.post('/المستخدمون/خروج', requireAuth, logoutUser);
router.get('/المستخدمون/حالي', requireAuth, getCurrentUser);

module.exports = router;
