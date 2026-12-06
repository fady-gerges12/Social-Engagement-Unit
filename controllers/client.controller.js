const mongoose = require('mongoose');
const ConsultationRequest = require('../models/ConsultationRequest');
const { ALLOWED_STATUSES } = require('../models/ConsultationRequest');
const { notifyNewConsultation } = require('../services/notification.service');
const { parsePaginationParams, paginateQuery } = require('../utils/pagination');
const {
  AppError,
  normalizeString,
  isNonEmptyString,
  isValidPhone
} = require('../utils/validators');

const DUPLICATE_COOLDOWN_MS = 30 * 1000;

async function createConsultationRequest(req, res, next) {
  try {
    const companyName = normalizeString(req.body.companyName);
    const businessField = normalizeString(req.body.businessField);
    const problemDescription = normalizeString(req.body.problemDescription);
    const whatsappNumber = normalizeString(req.body.whatsappNumber);

    if (!isNonEmptyString(companyName, 2, 150)) {
      throw new AppError('اسم الشركة يجب أن يكون بين 2 و150 حرفًا', 400);
    }

    if (!isNonEmptyString(businessField, 2, 150)) {
      throw new AppError('مجال العمل يجب أن يكون بين 2 و150 حرفًا', 400);
    }

    if (!isNonEmptyString(problemDescription, 10, 3000)) {
      throw new AppError('وصف المشكلة يجب أن يكون بين 10 و3000 حرف', 400);
    }

    if (!isValidPhone(whatsappNumber)) {
      throw new AppError('يرجى إدخال رقم واتساب صالح', 400);
    }

    const recentThreshold = new Date(Date.now() - DUPLICATE_COOLDOWN_MS);
    const duplicate = await ConsultationRequest.findOne({
      clientId: req.user.id,
      companyName,
      businessField,
      problemDescription,
      whatsappNumber,
      createdAt: { $gte: recentThreshold }
    })
      .select('_id')
      .lean();

    if (duplicate) {
      throw new AppError('تم إرسال هذا الطلب بالفعل، يرجى الانتظار قليلًا قبل المحاولة مجددًا', 409);
    }

    const created = await ConsultationRequest.create({
      clientId: req.user.id,
      companyName,
      businessField,
      problemDescription,
      whatsappNumber,
      status: 'pending'
    });

    await notifyNewConsultation(created, req.user);

    return res.status(201).json({
      success: true,
      message: 'تم إرسال طلب الاستشارة بنجاح',
      data: {
        id: created._id.toString(),
        status: created.status
      }
    });
  } catch (error) {
    return next(error);
  }
}

async function getMyConsultationRequests(req, res, next) {
  try {
    const { page, limit } = parsePaginationParams(req.query);
    const filter = { clientId: req.user.id };

    if (req.query.status) {
      const status = normalizeString(req.query.status);
      if (!ALLOWED_STATUSES.includes(status)) {
        throw new AppError('قيمة الحالة المطلوبة غير صالحة', 400);
      }
      filter.status = status;
    }

    const { items, pagination } = await paginateQuery(ConsultationRequest, filter, {
      page,
      limit,
      sort: { createdAt: -1 },
      populate: { path: 'respondedBy', select: 'name' }
    });

    return res.status(200).json({
      success: true,
      message: 'تم جلب طلباتك بنجاح',
      data: items,
      pagination
    });
  } catch (error) {
    return next(error);
  }
}

async function getMyConsultationRequestById(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      throw new AppError('معرّف الطلب غير صالح', 400);
    }

    const request = await ConsultationRequest.findById(id)
      .populate('respondedBy', 'name')
      .lean();

    if (!request) {
      throw new AppError('طلب الاستشارة غير موجود', 404);
    }

    if (request.clientId.toString() !== req.user.id) {
      throw new AppError('غير مصرح لك بعرض طلب استشارة لا يخصك', 403);
    }

    return res.status(200).json({
      success: true,
      message: 'تم جلب تفاصيل الطلب بنجاح',
      data: request
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  createConsultationRequest,
  getMyConsultationRequests,
  getMyConsultationRequestById
};
