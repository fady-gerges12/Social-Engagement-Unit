const bcrypt = require('bcryptjs');
const User = require('../models/User');
const {
  AppError,
  normalizeString,
  isNonEmptyString,
  isValidEmail,
  validatePasswordStrength
} = require('../utils/validators');

const SESSION_COOKIE_NAME = 'seu.sid';

async function registerClient(req, res, next) {
  try {
    const name = normalizeString(req.body.name);
    const email = normalizeString(req.body.email).toLowerCase();
    const password = typeof req.body.password === 'string' ? req.body.password : '';

    if (!isNonEmptyString(name, 2, 100)) {
      throw new AppError('الاسم الكامل يجب أن يكون بين 2 و100 حرف', 400);
    }

    if (!isValidEmail(email)) {
      throw new AppError('صيغة البريد الإلكتروني غير صالحة', 400);
    }

    const passwordCheck = validatePasswordStrength(password);
    if (!passwordCheck.valid) {
      throw new AppError(passwordCheck.message, 400);
    }

    const existingUser = await User.findOne({ email }).select('_id').lean();
    if (existingUser) {
      throw new AppError('البريد الإلكتروني مسجل بالفعل', 409);
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await User.create({
      name,
      email,
      password: hashedPassword,
      role: 'client',
      sessionVersion: 0
    });

    return res.status(201).json({
      success: true,
      message: 'تم إنشاء الحساب بنجاح'
    });
  } catch (error) {
    return next(error);
  }
}

async function loginUser(req, res, next) {
  try {
    const email = normalizeString(req.body.email).toLowerCase();
    const password = typeof req.body.password === 'string' ? req.body.password : '';

    if (!isValidEmail(email) || password.length === 0) {
      throw new AppError('يرجى إدخال البريد الإلكتروني وكلمة المرور بشكل صحيح', 400);
    }

    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      throw new AppError('البريد الإلكتروني أو كلمة المرور غير صحيحة', 401);
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      throw new AppError('البريد الإلكتروني أو كلمة المرور غير صحيحة', 401);
    }

    await new Promise((resolve, reject) => {
      req.session.regenerate((err) => {
        if (err) return reject(err);
        req.session.userId = user._id.toString();
        req.session.sessionVersion = Number(user.sessionVersion || 0);
        return req.session.save((saveErr) => {
          if (saveErr) return reject(saveErr);
          return resolve();
        });
      });
    });

    return res.status(200).json({
      success: true,
      message: 'تم تسجيل الدخول بنجاح',
      data: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    return next(error);
  }
}

function logoutUser(req, res, next) {
  if (!req.session) {
    res.clearCookie(SESSION_COOKIE_NAME);
    return res.status(200).json({
      success: true,
      message: 'تم تسجيل الخروج بنجاح'
    });
  }

  return req.session.destroy((err) => {
    if (err) {
      return next(err);
    }
    res.clearCookie(SESSION_COOKIE_NAME);
    return res.status(200).json({
      success: true,
      message: 'تم تسجيل الخروج بنجاح'
    });
  });
}

function getCurrentUser(req, res) {
  return res.status(200).json({
    success: true,
    message: 'تم جلب بيانات المستخدم الحالي بنجاح',
    data: {
      id: req.user.id,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role
    }
  });
}

module.exports = {
  SESSION_COOKIE_NAME,
  registerClient,
  loginUser,
  logoutUser,
  getCurrentUser
};
