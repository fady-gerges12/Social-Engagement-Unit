const express = require('express');
const {
  listUsers,
  createEmployeeAccount,
  listAllRequests,
  changeAdminPassword,
  createService,
  updateService,
  deleteService,
  createWorkStep,
  updateWorkStep,
  deleteWorkStep,
  createDepartment,
  updateDepartment,
  deleteDepartment,
  createTeamMember,
  updateTeamMember,
  deleteTeamMember,
  createSuccessStory,
  updateSuccessStory,
  deleteSuccessStory,
  listSiteContent,
  updateSiteContent,
  getAdminContactSettings,
  updateAdminContactSettings
} = require('../controllers/admin.controller');
const { requireAuth } = require('../middleware/auth.middleware');
const { requireAdmin } = require('../middleware/admin.middleware');

const router = express.Router();

router.use('/الإدارة', requireAuth, requireAdmin);

router.get('/الإدارة/المستخدمون', listUsers);
router.post('/الإدارة/المستخدمون', createEmployeeAccount);
router.get('/الإدارة/الطلبات', listAllRequests);
router.patch('/الإدارة/تغيير-كلمة-المرور', changeAdminPassword);

router.get('/الإدارة/محتوى-الموقع', listSiteContent);
router.put('/الإدارة/محتوى-الموقع/:id', updateSiteContent);

router.post('/الإدارة/الخدمات', createService);
router.put('/الإدارة/الخدمات/:id', updateService);
router.delete('/الإدارة/الخدمات/:id', deleteService);

router.post('/الإدارة/خطوات-العمل', createWorkStep);
router.put('/الإدارة/خطوات-العمل/:id', updateWorkStep);
router.delete('/الإدارة/خطوات-العمل/:id', deleteWorkStep);

router.post('/الإدارة/الأقسام', createDepartment);
router.put('/الإدارة/الأقسام/:id', updateDepartment);
router.delete('/الإدارة/الأقسام/:id', deleteDepartment);

router.post('/الإدارة/أعضاء-الفريق', createTeamMember);
router.put('/الإدارة/أعضاء-الفريق/:id', updateTeamMember);
router.delete('/الإدارة/أعضاء-الفريق/:id', deleteTeamMember);

router.post('/الإدارة/قصص-النجاح', createSuccessStory);
router.put('/الإدارة/قصص-النجاح/:id', updateSuccessStory);
router.delete('/الإدارة/قصص-النجاح/:id', deleteSuccessStory);

router.get('/الإدارة/بيانات-التواصل', getAdminContactSettings);
router.put('/الإدارة/بيانات-التواصل', updateAdminContactSettings);

module.exports = router;
