const SiteContent = require('../models/SiteContent');
const Service = require('../models/Service');
const WorkStep = require('../models/WorkStep');
const Department = require('../models/Department');
const TeamMember = require('../models/TeamMember');
const SuccessStory = require('../models/SuccessStory');
const ContactSettings = require('../models/ContactSettings');
const { parsePaginationParams, paginateQuery } = require('../utils/pagination');

async function getHomepageContent(req, res, next) {
  try {
    let intro = await SiteContent.findOne({ section: 'homepage_intro' }).lean();
    if (!intro) {
      intro = await SiteContent.findOne().lean();
    }

    return res.status(200).json({
      success: true,
      message: 'تم جلب محتوى الصفحة الرئيسية بنجاح',
      data: intro || {
        section: 'homepage_intro',
        title: 'وحدة المشاركة المجتمعية',
        description: 'منصة استشارية لدعم الشركات الصغيرة والمؤسسات.'
      }
    });
  } catch (error) {
    return next(error);
  }
}

async function getServices(req, res, next) {
  try {
    const services = await Service.find().sort({ createdAt: 1 }).lean();
    return res.status(200).json({
      success: true,
      message: 'تم جلب الخدمات بنجاح',
      data: services
    });
  } catch (error) {
    return next(error);
  }
}

async function getWorkSteps(req, res, next) {
  try {
    const steps = await WorkStep.find().sort({ order: 1, createdAt: 1 }).lean();
    return res.status(200).json({
      success: true,
      message: 'تم جلب خطوات العمل بنجاح',
      data: steps
    });
  } catch (error) {
    return next(error);
  }
}

async function getDepartments(req, res, next) {
  try {
    const departments = await Department.find().sort({ createdAt: 1 }).lean();
    return res.status(200).json({
      success: true,
      message: 'تم جلب الأقسام بنجاح',
      data: departments
    });
  } catch (error) {
    return next(error);
  }
}

async function getTeamMembers(req, res, next) {
  try {
    const members = await TeamMember.find()
      .populate('departmentId', 'name description')
      .sort({ createdAt: 1 })
      .lean();

    return res.status(200).json({
      success: true,
      message: 'تم جلب أعضاء الفريق بنجاح',
      data: members
    });
  } catch (error) {
    return next(error);
  }
}

async function getSuccessStories(req, res, next) {
  try {
    const { page, limit } = parsePaginationParams(req.query, {
      defaultLimit: 9,
      maxLimit: 50
    });

    const { items, pagination } = await paginateQuery(SuccessStory, {}, {
      page,
      limit,
      sort: { createdAt: -1 }
    });

    return res.status(200).json({
      success: true,
      message: 'تم جلب قصص النجاح بنجاح',
      data: items,
      pagination
    });
  } catch (error) {
    return next(error);
  }
}

async function getContactSettings(req, res, next) {
  try {
    const settings = await ContactSettings.findOne().lean();
    return res.status(200).json({
      success: true,
      message: 'تم جلب بيانات التواصل بنجاح',
      data: settings || {
        phoneNumbers: [],
        whatsappNumbers: [],
        emailAddresses: [],
        socialLinks: []
      }
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getHomepageContent,
  getServices,
  getWorkSteps,
  getDepartments,
  getTeamMembers,
  getSuccessStories,
  getContactSettings
};
