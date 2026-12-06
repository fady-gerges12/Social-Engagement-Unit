const mongoose = require('mongoose');
const ConsultationRequest = require('../models/ConsultationRequest');
const { ALLOWED_STATUSES } = require('../models/ConsultationRequest');
const { parsePaginationParams, paginateQuery } = require('../utils/pagination');
const { AppError, normalizeString, isNonEmptyString } = require('../utils/validators');

function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function buildRequestFilter(query = {}) {
  const filter = {};
  if (query.status) {
    const status = normalizeString(query.status);
    if (!ALLOWED_STATUSES.includes(status)) {
      throw new AppError('قيمة الحالة المحددة غير صالحة', 400);
    }
    filter.status = status;
  }

  if (query.search) {
    const search = normalizeString(query.search);
    if (search.length > 0) {
      const pattern = new RegExp(escapeRegex(search), 'i');
      filter.$or = [{ companyName: pattern }, { businessField: pattern }];
    }
  }

  return filter;
}

async function listConsultationRequests(req, res, next) {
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

async function getConsultationRequestDetails(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      throw new AppError('معرّف الطلب غير صالح', 400);
    }

    const request = await ConsultationRequest.findById(id)
      .populate('clientId', 'name email')
      .populate('respondedBy', 'name role')
      .lean();

    if (!request) {
      throw new AppError('طلب الاستشارة غير موجود', 404);
    }

    return res.status(200).json({
      success: true,
      message: 'تم جلب تفاصيل طلب الاستشارة بنجاح',
      data: request
    });
  } catch (error) {
    return next(error);
  }
}

async function submitEmployeeResponse(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      throw new AppError('معرّف الطلب غير صالح', 400);
    }

    const employeeResponse = normalizeString(req.body.employeeResponse);
    if (!isNonEmptyString(employeeResponse, 2, 5000)) {
      throw new AppError('يجب كتابة رد مناسب (من 2 إلى 5000 حرف)', 400);
    }

    const request = await ConsultationRequest.findById(id);
    if (!request) {
      throw new AppError('طلب الاستشارة غير موجود', 404);
    }

    request.employeeResponse = employeeResponse;
    request.respondedBy = req.user.id;
    await request.save();

    const updated = await ConsultationRequest.findById(id)
      .populate('clientId', 'name email')
      .populate('respondedBy', 'name role')
      .lean();

    return res.status(200).json({
      success: true,
      message: 'تم حفظ الرد على طلب الاستشارة بنجاح',
      data: updated
    });
  } catch (error) {
    return next(error);
  }
}

async function updateRequestStatus(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      throw new AppError('معرّف الطلب غير صالح', 400);
    }

    const status = normalizeString(req.body.status);
    if (!ALLOWED_STATUSES.includes(status)) {
      throw new AppError('قيمة الحالة غير مسموح بها', 400);
    }

    const request = await ConsultationRequest.findById(id);
    if (!request) {
      throw new AppError('طلب الاستشارة غير موجود', 404);
    }

    request.status = status;
    await request.save();

    return res.status(200).json({
      success: true,
      message: 'تم تحديث حالة الطلب بنجاح',
      data: {
        id: request._id.toString(),
        status: request.status,
        updatedAt: request.updatedAt
      }
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  buildRequestFilter,
  listConsultationRequests,
  getConsultationRequestDetails,
  submitEmployeeResponse,
  updateRequestStatus
};
