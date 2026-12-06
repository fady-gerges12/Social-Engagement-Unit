const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const User = require('../models/User');
const ConsultationRequest = require('../models/ConsultationRequest');
const Service = require('../models/Service');
const WorkStep = require('../models/WorkStep');
const Department = require('../models/Department');
const TeamMember = require('../models/TeamMember');
const SuccessStory = require('../models/SuccessStory');
const SiteContent = require('../models/SiteContent');
const ContactSettings = require('../models/ContactSettings');
const { SESSION_COOKIE_NAME } = require('./auth.controller');
const { buildRequestFilter } = require('./employee.controller');
const { parsePaginationParams, paginateQuery } = require('../utils/pagination');
const {
  AppError,
  normalizeString,
  isNonEmptyString,
  isValidEmail,
  isValidPhone,
  isValidHttpUrl,
  validatePasswordStrength
} = require('../utils/validators');

const ALLOWED_ROLES = ['client', 'employee', 'admin'];

function assertValidObjectId(id, label = 'العنصر') {
  if (!mongoose.isValidObjectId(id)) {
    throw new AppError(`معرّف ${label} غير صالح`, 400);
  }
}

function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

async function listUsers(req, res, next) {
  try {
    const { page, limit } = parsePaginationParams(req.query);
    const filter = {};

    if (req.query.role) {
      const role = normalizeString(req.query.role);
      if (!ALLOWED_ROLES.includes(role)) {
        throw new AppError('قيمة الدور غير صالحة', 400);
      }
      filter.role = role;
    }

    if (req.query.search) {
      const search = normalizeString(req.query.search);
      if (search.length > 0) {
        const pattern = new RegExp(escapeRegex(search), 'i');
        filter.$or = [{ name: pattern }, { email: pattern }];
      }
    }

    const { items, pagination } = await paginateQuery(User, filter, {
      page,
      limit,
      sort: { createdAt: -1 },
      select: '_id name email role createdAt updatedAt'
    });

    return res.status(200).json({
      success: true,
      message: 'تم جلب المستخدمين بنجاح',
      data: items,
      pagination
    });
  } catch (error) {
    return next(error);
  }
}

async function createEmployeeAccount(req, res, next) {
  try {
    const name = normalizeString(req.body.name);
    const email = normalizeString(req.body.email).toLowerCase();
    const password = typeof req.body.password === 'string' ? req.body.password : '';

    if (!isNonEmptyString(name, 2, 100)) {
      throw new AppError('اسم الموظف يجب أن يكون بين 2 و100 حرف', 400);
    }

    if (!isValidEmail(email)) {
      throw new AppError('صيغة البريد الإلكتروني غير صالحة', 400);
    }

    const passwordCheck = validatePasswordStrength(password);
    if (!passwordCheck.valid) {
      throw new AppError(passwordCheck.message, 400);
    }

    const existing = await User.findOne({ email }).select('_id').lean();
    if (existing) {
      throw new AppError('البريد الإلكتروني مستخدم بالفعل', 409);
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const employee = await User.create({
      name,
      email,
      password: hashedPassword,
      role: 'employee',
      sessionVersion: 0
    });

    return res.status(201).json({
      success: true,
      message: 'تم إنشاء حساب الموظف بنجاح',
      data: {
        id: employee._id.toString(),
        name: employee.name,
        email: employee.email,
        role: employee.role,
        createdAt: employee.createdAt
      }
    });
  } catch (error) {
    return next(error);
  }
}

async function listAllRequests(req, res, next) {
  try {
    const { page, limit } = parsePaginationParams(req.query);
    const filter = buildRequestFilter(req.query);

    const { items, pagination } = await paginateQuery(ConsultationRequest, filter, {
      page,
      limit,
      sort: { createdAt: -1 },
      populate: [
        { path: 'clientId', select: 'name email' },
        { path: 'respondedBy', select: 'name role' }
      ]
    });

    return res.status(200).json({
      success: true,
      message: 'تم جلب طلبات الاستشارة بنجاح',
      data: items,
      pagination
    });
  } catch (error) {
    return next(error);
  }
}

async function changeAdminPassword(req, res, next) {
  try {
    const currentPassword =
      typeof req.body.currentPassword === 'string' ? req.body.currentPassword : '';
    const newPassword =
      typeof req.body.newPassword === 'string' ? req.body.newPassword : '';
    const confirmPassword =
      typeof req.body.confirmPassword === 'string' ? req.body.confirmPassword : '';

    if (!currentPassword || !newPassword || !confirmPassword) {
      throw new AppError('جميع حقول تغيير كلمة المرور مطلوبة', 400);
    }

    if (newPassword !== confirmPassword) {
      throw new AppError('كلمة المرور الجديدة وتأكيدها غير متطابقين', 400);
    }

    const adminUser = await User.findById(req.user.id).select('+password');
    if (!adminUser || adminUser.role !== 'admin') {
      throw new AppError('حساب المدير غير موجود', 404);
    }

    const isCurrentValid = await bcrypt.compare(currentPassword, adminUser.password);
    if (!isCurrentValid) {
      throw new AppError('كلمة المرور الحالية غير صحيحة', 400);
    }

    const isSameAsCurrent = await bcrypt.compare(newPassword, adminUser.password);
    if (newPassword === currentPassword || isSameAsCurrent) {
      throw new AppError('يجب أن تختلف كلمة المرور الجديدة عن كلمة المرور الحالية', 400);
    }

    const strength = validatePasswordStrength(newPassword);
    if (!strength.valid) {
      throw new AppError(strength.message, 400);
    }

    adminUser.password = await bcrypt.hash(newPassword, 10);
    adminUser.sessionVersion = Number(adminUser.sessionVersion || 0) + 1;
    await adminUser.save();

    await new Promise((resolve) => {
      if (!req.session) return resolve();
      return req.session.destroy(() => resolve());
    });
    res.clearCookie(SESSION_COOKIE_NAME);

    return res.status(200).json({
      success: true,
      message: 'تم تغيير كلمة المرور بنجاح، يرجى تسجيل الدخول مرة أخرى',
      data: {
        requiresReauth: true
      }
    });
  } catch (error) {
    return next(error);
  }
}

async function createService(req, res, next) {
  try {
    const title = normalizeString(req.body.title);
    const description = normalizeString(req.body.description);
    if (!isNonEmptyString(title, 2, 150) || !isNonEmptyString(description, 5, 2000)) {
      throw new AppError('يرجى إدخال عنوان ووصف صالحين للخدمة', 400);
    }
    const created = await Service.create({ title, description });
    return res.status(201).json({
      success: true,
      message: 'تمت إضافة الخدمة بنجاح',
      data: created
    });
  } catch (error) {
    return next(error);
  }
}

async function updateService(req, res, next) {
  try {
    assertValidObjectId(req.params.id, 'الخدمة');
    const title = normalizeString(req.body.title);
    const description = normalizeString(req.body.description);
    if (!isNonEmptyString(title, 2, 150) || !isNonEmptyString(description, 5, 2000)) {
      throw new AppError('يرجى إدخال عنوان ووصف صالحين للخدمة', 400);
    }
    const updated = await Service.findByIdAndUpdate(
      req.params.id,
      { title, description },
      { new: true, runValidators: true }
    );
    if (!updated) throw new AppError('الخدمة غير موجودة', 404);
    return res.status(200).json({
      success: true,
      message: 'تم تحديث الخدمة بنجاح',
      data: updated
    });
  } catch (error) {
    return next(error);
  }
}

async function deleteService(req, res, next) {
  try {
    assertValidObjectId(req.params.id, 'الخدمة');
    const deleted = await Service.findByIdAndDelete(req.params.id);
    if (!deleted) throw new AppError('الخدمة غير موجودة', 404);
    return res.status(200).json({
      success: true,
      message: 'تم حذف الخدمة بنجاح'
    });
  } catch (error) {
    return next(error);
  }
}

async function createWorkStep(req, res, next) {
  try {
    const title = normalizeString(req.body.title);
    const description = normalizeString(req.body.description);
    const order = Number(req.body.order);
    if (
      !isNonEmptyString(title, 2, 150) ||
      !isNonEmptyString(description, 5, 2000) ||
      !Number.isInteger(order) ||
      order < 1
    ) {
      throw new AppError('يرجى إدخال عنوان ووصف وترتيب صحيحين للخطوة', 400);
    }
    const created = await WorkStep.create({ title, description, order });
    return res.status(201).json({
      success: true,
      message: 'تمت إضافة خطوة العمل بنجاح',
      data: created
    });
  } catch (error) {
    return next(error);
  }
}

async function updateWorkStep(req, res, next) {
  try {
    assertValidObjectId(req.params.id, 'الخطوة');
    const title = normalizeString(req.body.title);
    const description = normalizeString(req.body.description);
    const order = Number(req.body.order);
    if (
      !isNonEmptyString(title, 2, 150) ||
      !isNonEmptyString(description, 5, 2000) ||
      !Number.isInteger(order) ||
      order < 1
    ) {
      throw new AppError('يرجى إدخال عنوان ووصف وترتيب صحيحين للخطوة', 400);
    }
    const updated = await WorkStep.findByIdAndUpdate(
      req.params.id,
      { title, description, order },
      { new: true, runValidators: true }
    );
    if (!updated) throw new AppError('خطوة العمل غير موجودة', 404);
    return res.status(200).json({
      success: true,
      message: 'تم تحديث خطوة العمل بنجاح',
      data: updated
    });
  } catch (error) {
    return next(error);
  }
}

async function deleteWorkStep(req, res, next) {
  try {
    assertValidObjectId(req.params.id, 'الخطوة');
    const deleted = await WorkStep.findByIdAndDelete(req.params.id);
    if (!deleted) throw new AppError('خطوة العمل غير موجودة', 404);
    return res.status(200).json({
      success: true,
      message: 'تم حذف خطوة العمل بنجاح'
    });
  } catch (error) {
    return next(error);
  }
}

async function createDepartment(req, res, next) {
  try {
    const name = normalizeString(req.body.name);
    const description = normalizeString(req.body.description);
    if (!isNonEmptyString(name, 2, 150) || !isNonEmptyString(description, 5, 2000)) {
      throw new AppError('يرجى إدخال اسم ووصف صالحين للقسم', 400);
    }
    const created = await Department.create({ name, description });
    return res.status(201).json({
      success: true,
      message: 'تمت إضافة القسم بنجاح',
      data: created
    });
  } catch (error) {
    return next(error);
  }
}

async function updateDepartment(req, res, next) {
  try {
    assertValidObjectId(req.params.id, 'القسم');
    const name = normalizeString(req.body.name);
    const description = normalizeString(req.body.description);
    if (!isNonEmptyString(name, 2, 150) || !isNonEmptyString(description, 5, 2000)) {
      throw new AppError('يرجى إدخال اسم ووصف صالحين للقسم', 400);
    }
    const updated = await Department.findByIdAndUpdate(
      req.params.id,
      { name, description },
      { new: true, runValidators: true }
    );
    if (!updated) throw new AppError('القسم غير موجود', 404);
    return res.status(200).json({
      success: true,
      message: 'تم تحديث القسم بنجاح',
      data: updated
    });
  } catch (error) {
    return next(error);
  }
}

async function deleteDepartment(req, res, next) {
  try {
    assertValidObjectId(req.params.id, 'القسم');
    const linkedMembers = await TeamMember.countDocuments({ departmentId: req.params.id });
    if (linkedMembers > 0) {
      throw new AppError('لا يمكن حذف القسم لوجود أعضاء فريق مرتبطين به؛ انقل الأعضاء أو احذفهم أولًا', 400);
    }
    const deleted = await Department.findByIdAndDelete(req.params.id);
    if (!deleted) throw new AppError('القسم غير موجود', 404);
    return res.status(200).json({
      success: true,
      message: 'تم حذف القسم بنجاح'
    });
  } catch (error) {
    return next(error);
  }
}

async function createTeamMember(req, res, next) {
  try {
    const name = normalizeString(req.body.name);
    const position = normalizeString(req.body.position);
    const departmentId = normalizeString(req.body.departmentId);

    if (!isNonEmptyString(name, 2, 120) || !isNonEmptyString(position, 2, 120)) {
      throw new AppError('يرجى إدخال اسم العضو والمسمى الوظيفي بشكل صحيح', 400);
    }
    assertValidObjectId(departmentId, 'القسم');

    const dept = await Department.findById(departmentId).select('_id').lean();
    if (!dept) throw new AppError('القسم المختار غير موجود', 404);

    const created = await TeamMember.create({ name, position, departmentId });
    const populated = await TeamMember.findById(created._id).populate('departmentId', 'name').lean();

    return res.status(201).json({
      success: true,
      message: 'تمت إضافة عضو الفريق بنجاح',
      data: populated
    });
  } catch (error) {
    return next(error);
  }
}

async function updateTeamMember(req, res, next) {
  try {
    assertValidObjectId(req.params.id, 'العضو');
    const name = normalizeString(req.body.name);
    const position = normalizeString(req.body.position);
    const departmentId = normalizeString(req.body.departmentId);

    if (!isNonEmptyString(name, 2, 120) || !isNonEmptyString(position, 2, 120)) {
      throw new AppError('يرجى إدخال اسم العضو والمسمى الوظيفي بشكل صحيح', 400);
    }
    assertValidObjectId(departmentId, 'القسم');

    const dept = await Department.findById(departmentId).select('_id').lean();
    if (!dept) throw new AppError('القسم المختار غير موجود', 404);

    const updated = await TeamMember.findByIdAndUpdate(
      req.params.id,
      { name, position, departmentId },
      { new: true, runValidators: true }
    )
      .populate('departmentId', 'name')
      .lean();

    if (!updated) throw new AppError('عضو الفريق غير موجود', 404);

    return res.status(200).json({
      success: true,
      message: 'تم تحديث بيانات عضو الفريق بنجاح',
      data: updated
    });
  } catch (error) {
    return next(error);
  }
}

async function deleteTeamMember(req, res, next) {
  try {
    assertValidObjectId(req.params.id, 'العضو');
    const deleted = await TeamMember.findByIdAndDelete(req.params.id);
    if (!deleted) throw new AppError('عضو الفريق غير موجود', 404);
    return res.status(200).json({
      success: true,
      message: 'تم حذف عضو الفريق بنجاح'
    });
  } catch (error) {
    return next(error);
  }
}

async function createSuccessStory(req, res, next) {
  try {
    const title = normalizeString(req.body.title);
    const description = normalizeString(req.body.description);
    if (!isNonEmptyString(title, 2, 200) || !isNonEmptyString(description, 10, 3000)) {
      throw new AppError('يرجى إدخال عنوان وتفاصيل صالحة لقصة النجاح', 400);
    }
    const created = await SuccessStory.create({ title, description });
    return res.status(201).json({
      success: true,
      message: 'تمت إضافة قصة النجاح بنجاح',
      data: created
    });
  } catch (error) {
    return next(error);
  }
}

async function updateSuccessStory(req, res, next) {
  try {
    assertValidObjectId(req.params.id, 'قصة النجاح');
    const title = normalizeString(req.body.title);
    const description = normalizeString(req.body.description);
    if (!isNonEmptyString(title, 2, 200) || !isNonEmptyString(description, 10, 3000)) {
      throw new AppError('يرجى إدخال عنوان وتفاصيل صالحة لقصة النجاح', 400);
    }
    const updated = await SuccessStory.findByIdAndUpdate(
      req.params.id,
      { title, description },
      { new: true, runValidators: true }
    );
    if (!updated) throw new AppError('قصة النجاح غير موجودة', 404);
    return res.status(200).json({
      success: true,
      message: 'تم تحديث قصة النجاح بنجاح',
      data: updated
    });
  } catch (error) {
    return next(error);
  }
}

async function deleteSuccessStory(req, res, next) {
  try {
    assertValidObjectId(req.params.id, 'قصة النجاح');
    const deleted = await SuccessStory.findByIdAndDelete(req.params.id);
    if (!deleted) throw new AppError('قصة النجاح غير موجودة', 404);
    return res.status(200).json({
      success: true,
      message: 'تم حذف قصة النجاح بنجاح'
    });
  } catch (error) {
    return next(error);
  }
}

async function listSiteContent(req, res, next) {
  try {
    const items = await SiteContent.find().sort({ section: 1 }).lean();
    return res.status(200).json({
      success: true,
      message: 'تم جلب محتوى الموقع بنجاح',
      data: items
    });
  } catch (error) {
    return next(error);
  }
}

async function updateSiteContent(req, res, next) {
  try {
    assertValidObjectId(req.params.id, 'محتوى الموقع');
    const title = normalizeString(req.body.title);
    const description = normalizeString(req.body.description);
    if (!isNonEmptyString(title, 2, 200) || !isNonEmptyString(description, 5, 3000)) {
      throw new AppError('يرجى إدخال عنوان ووصف صالحين للمحتوى', 400);
    }

    const updated = await SiteContent.findByIdAndUpdate(
      req.params.id,
      { title, description },
      { new: true, runValidators: true }
    );
    if (!updated) throw new AppError('قسم المحتوى غير موجود', 404);

    return res.status(200).json({
      success: true,
      message: 'تم تحديث محتوى الموقع بنجاح',
      data: updated
    });
  } catch (error) {
    return next(error);
  }
}

async function getAdminContactSettings(req, res, next) {
  try {
    let settings = await ContactSettings.findOne().lean();
    if (!settings) {
      settings = await ContactSettings.create({});
    }
    return res.status(200).json({
      success: true,
      message: 'تم جلب إعدادات التواصل بنجاح',
      data: settings
    });
  } catch (error) {
    return next(error);
  }
}

async function updateAdminContactSettings(req, res, next) {
  try {
    const rawPhones = Array.isArray(req.body.phoneNumbers) ? req.body.phoneNumbers : [];
    const rawWhatsapp = Array.isArray(req.body.whatsappNumbers) ? req.body.whatsappNumbers : [];
    const rawEmails = Array.isArray(req.body.emailAddresses) ? req.body.emailAddresses : [];
    const rawSocial = Array.isArray(req.body.socialLinks) ? req.body.socialLinks : [];

    const phoneNumbers = rawPhones.map(normalizeString).filter(Boolean);
    const whatsappNumbers = rawWhatsapp.map(normalizeString).filter(Boolean);
    const emailAddresses = rawEmails.map((e) => normalizeString(e).toLowerCase()).filter(Boolean);

    for (const phone of phoneNumbers) {
      if (!isValidPhone(phone)) {
        throw new AppError(`رقم الهاتف غير صالح: ${phone}`, 400);
      }
    }
    for (const wa of whatsappNumbers) {
      if (!isValidPhone(wa)) {
        throw new AppError(`رقم الواتساب غير صالح: ${wa}`, 400);
      }
    }
    for (const email of emailAddresses) {
      if (!isValidEmail(email)) {
        throw new AppError(`البريد الإلكتروني غير صالح: ${email}`, 400);
      }
    }

    const socialLinks = [];
    for (const item of rawSocial) {
      const platform = normalizeString(item && item.platform);
      const url = normalizeString(item && item.url);
      if (!platform && !url) continue;
      if (!isNonEmptyString(platform, 1, 60) || !isValidHttpUrl(url)) {
        throw new AppError('يرجى إدخال اسم منصة ورابط http/https صحيح لكل رابط تواصل', 400);
      }
      socialLinks.push({ platform, url });
    }

    let settings = await ContactSettings.findOne();
    if (!settings) {
      settings = new ContactSettings();
    }
    settings.phoneNumbers = phoneNumbers;
    settings.whatsappNumbers = whatsappNumbers;
    settings.emailAddresses = emailAddresses;
    settings.socialLinks = socialLinks;
    await settings.save();

    return res.status(200).json({
      success: true,
      message: 'تم تحديث إعدادات التواصل بنجاح',
      data: settings
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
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
};
