const express = require('express');
const {
  listConsultationRequests,
  getConsultationRequestDetails,
  submitEmployeeResponse,
  updateRequestStatus
} = require('../controllers/employee.controller');
const { requireAuth } = require('../middleware/auth.middleware');
const { requireEmployee } = require('../middleware/employee.middleware');

const router = express.Router();

router.get('/الموظفون/الطلبات', requireAuth, requireEmployee, listConsultationRequests);
router.get('/الموظفون/الطلبات/:id', requireAuth, requireEmployee, getConsultationRequestDetails);
router.put('/الموظفون/الطلبات/:id/الرد', requireAuth, requireEmployee, submitEmployeeResponse);
router.patch('/الموظفون/الطلبات/:id/الحالة', requireAuth, requireEmployee, updateRequestStatus);

module.exports = router;
