const express = require('express');
const {
  getHomepageContent,
  getServices,
  getWorkSteps,
  getDepartments,
  getTeamMembers,
  getSuccessStories,
  getContactSettings
} = require('../controllers/public.controller');

const router = express.Router();

router.get('/الموقع/الرئيسية', getHomepageContent);
router.get('/الخدمات', getServices);
router.get('/خطوات-العمل', getWorkSteps);
router.get('/الأقسام', getDepartments);
router.get('/أعضاء-الفريق', getTeamMembers);
router.get('/قصص-النجاح', getSuccessStories);
router.get('/التواصل', getContactSettings);

module.exports = router;
