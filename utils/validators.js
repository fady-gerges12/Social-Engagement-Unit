class AppError extends Error {
  constructor(message, statusCode = 500) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
  }
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^\+?[0-9\s\-()]{8,20}$/;

function normalizeString(value) {
  return typeof value === 'string' ? value.trim() : '';
}

function isNonEmptyString(value, minLength = 1, maxLength = Infinity) {
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  return trimmed.length >= minLength && trimmed.length <= maxLength;
}

function isValidEmail(value) {
  if (typeof value !== 'string') return false;
  return EMAIL_REGEX.test(value.trim().toLowerCase());
}

function isValidPhone(value) {
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  if (!PHONE_REGEX.test(trimmed)) return false;
  const digits = trimmed.replace(/\D/g, '');
  return digits.length >= 8 && digits.length <= 15;
}

function isValidHttpUrl(value) {
  if (typeof value !== 'string') return false;
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function validatePasswordStrength(password) {
  if (typeof password !== 'string' || password.length < 8) {
    return {
      valid: false,
      message: 'كلمة المرور يجب أن تتكون من 8 أحرف على الأقل'
    };
  }
  if (password.length > 128) {
    return {
      valid: false,
      message: 'كلمة المرور طويلة جدًا'
    };
  }
  if (!/[a-z]/.test(password) || !/[A-Z]/.test(password) || !/[0-9]/.test(password)) {
    return {
      valid: false,
      message: 'كلمة المرور يجب أن تحتوي على حرف كبير وحرف صغير ورقم على الأقل'
    };
  }
  return { valid: true };
}

function validateSafeRedirect(redirectPath) {
  if (typeof redirectPath !== 'string') return null;
  const trimmed = redirectPath.trim();
  if (!trimmed.startsWith('/') || trimmed.startsWith('//') || trimmed.includes('\\')) {
    return null;
  }
  return trimmed;
}

module.exports = {
  AppError,
  normalizeString,
  isNonEmptyString,
  isValidEmail,
  isValidPhone,
  isValidHttpUrl,
  validatePasswordStrength,
  validateSafeRedirect
};
