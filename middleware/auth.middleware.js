const User = require('../models/User');

async function resolveSessionUser(req) {
  if (!req.session || !req.session.userId) {
    return null;
  }

  const user = await User.findById(req.session.userId)
    .select('_id name email role sessionVersion')
    .lean();

  if (!user) {
    return null;
  }

  const sessionVersion = Number(req.session.sessionVersion || 0);
  const userVersion = Number(user.sessionVersion || 0);
  if (sessionVersion !== userVersion) {
    return null;
  }

  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role
  };
}

function destroySessionSafely(req) {
  if (!req.session) return;
  req.session.destroy(() => {});
}

async function requireAuth(req, res, next) {
  try {
    const user = await resolveSessionUser(req);
    if (!user) {
      destroySessionSafely(req);
      return res.status(401).json({
        success: false,
        message: 'يجب تسجيل الدخول أولًا للوصول إلى هذا المورد'
      });
    }

    req.user = user;
    return next();
  } catch (error) {
    return next(error);
  }
}

function requirePageAuth(allowedRoles = []) {
  return async (req, res, next) => {
    try {
      const user = await resolveSessionUser(req);
      if (!user) {
        destroySessionSafely(req);
        const redirectTarget = encodeURIComponent(req.originalUrl || '/');
        return res.redirect(`/auth/login.html?redirect=${redirectTarget}`);
      }

      if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
        return res.status(403).send(`<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>غير مصرح بالوصول</title>
  <link rel="stylesheet" href="/css/main.css">
</head>
<body>
  <main class="container" style="padding: 4rem 1rem; text-align: center;">
    <h1>403 - غير مصرح لك بالوصول</h1>
    <p>لا تملك الصلاحية اللازمة لعرض هذه الصفحة.</p>
    <p><a class="btn btn-primary" href="/">العودة إلى الصفحة الرئيسية</a></p>
  </main>
</body>
</html>`);
      }

      req.user = user;
      return next();
    } catch (error) {
      return next(error);
    }
  };
}

module.exports = {
  requireAuth,
  requirePageAuth
};
