function notFoundHandler(req, res) {
  return res.status(404).json({
    success: false,
    message: 'نقطة النهاية المطلوبة غير موجودة'
  });
}

function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  if (err && err.type === 'entity.parse.failed') {
    return res.status(400).json({
      success: false,
      message: 'صيغة بيانات JSON المرسلة غير صالحة'
    });
  }

  if (err && err.isOperational) {
    return res.status(err.statusCode || 400).json({
      success: false,
      message: err.message
    });
  }

  if (err && err.name === 'ValidationError') {
    const firstError = Object.values(err.errors || {})[0];
    return res.status(400).json({
      success: false,
      message: firstError ? firstError.message : 'البيانات المدخلة غير صالحة'
    });
  }

  if (err && err.name === 'CastError') {
    return res.status(400).json({
      success: false,
      message: 'المعرّف المرسل غير صالح'
    });
  }

  if (err && err.code === 11000) {
    return res.status(409).json({
      success: false,
      message: 'هذه القيمة مسجلة بالفعل'
    });
  }

  console.error('[Unhandled Server Error]:', err);

  const isDev = process.env.NODE_ENV !== 'production';
  return res.status(500).json({
    success: false,
    message: isDev && err && err.message
      ? `حدث خطأ داخلي في الخادم: ${err.message}`
      : 'حدث خطأ داخلي في الخادم، يرجى المحاولة لاحقًا'
  });
}

module.exports = {
  notFoundHandler,
  errorHandler
};
