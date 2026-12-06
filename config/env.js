require('dotenv').config();

const REQUIRED_ENV_VARS = [
  'MONGODB_URI',
  'SESSION_SECRET',
  'ADMIN_EMAIL',
  'ADMIN_PASSWORD'
];

function validateEnv(requiredVars = REQUIRED_ENV_VARS) {
  const missing = requiredVars.filter((key) => {
    const value = process.env[key];
    return !value || String(value).trim() === '';
  });

  if (missing.length > 0) {
    throw new Error(
      `Missing required environment variables: ${missing.join(', ')}`
    );
  }
}

module.exports = {
  validateEnv,
  getConfig: () => ({
    port: Number(process.env.PORT) || 3000,
    nodeEnv: process.env.NODE_ENV || 'development',
    isProduction: process.env.NODE_ENV === 'production',
    mongodbUri: process.env.MONGODB_URI,
    sessionSecret: process.env.SESSION_SECRET,
    adminEmail: process.env.ADMIN_EMAIL,
    adminPassword: process.env.ADMIN_PASSWORD,
    smtp: {
      host: process.env.SMTP_HOST || '',
      port: Number(process.env.SMTP_PORT) || 587,
      user: process.env.SMTP_USER || '',
      password: process.env.SMTP_PASSWORD || '',
      notificationEmail: process.env.NOTIFICATION_EMAIL || ''
    },
    whatsapp: {
      apiUrl: process.env.WHATSAPP_API_URL || '',
      apiToken: process.env.WHATSAPP_API_TOKEN || '',
      phoneNumberId: process.env.WHATSAPP_PHONE_NUMBER_ID || ''
    }
  })
};
