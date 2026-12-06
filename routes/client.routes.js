const express = require('express');
const {
  createConsultationRequest,
  getMyConsultationRequests,
  getMyConsultationRequestById
} = require('../controllers/client.controller');
const { requireAuth } = require('../middleware/auth.middleware');
const { requireClient } = require('../middleware/client.middleware');

const router = express.Router();

router.post('/طلبات-الاستشارة', requireAuth, requireClient, createConsultationRequest);
router.get('/طلبات-الاستشارة/طلباتي', requireAuth, requireClient, getMyConsultationRequests);
router.get('/طلبات-الاستشارة/:id', requireAuth, requireClient, getMyConsultationRequestById);

module.exports = router;
