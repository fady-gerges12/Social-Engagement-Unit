function requireEmployee(req, res, next) {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: 'يجب تسجيل الدخول أولًا'
    });
  }

  if (req.user.role !== 'employee' && req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'غير مصرح لك بالوصول؛ هذه العملية مخصصة للموظفين والإدارة'
    });
  }

  return next();
}

module.exports = {
  requireEmployee
};
