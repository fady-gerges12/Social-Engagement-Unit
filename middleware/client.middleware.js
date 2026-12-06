function requireClient(req, res, next) {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: 'يجب تسجيل الدخول أولًا'
    });
  }

  if (req.user.role !== 'client') {
    return res.status(403).json({
      success: false,
      message: 'هذه العملية مخصصة لحسابات العملاء فقط'
    });
  }

  return next();
}

module.exports = {
  requireClient
};
