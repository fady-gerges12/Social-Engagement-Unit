const path = require('path');
const express = require('express');
const session = require('express-session');
const MongoStore = require('connect-mongo');

const { validateEnv, getConfig } = require('./config/env');
const { connectDatabase } = require('./config/database');
const { ensureInitialAdmin, ensureDefaultSiteData } = require('./services/adminInit.service');
const { SESSION_COOKIE_NAME } = require('./controllers/auth.controller');
const { requirePageAuth } = require('./middleware/auth.middleware');
const { notFoundHandler, errorHandler } = require('./middleware/error.middleware');

const authRoutes = require('./routes/auth.routes');
const publicRoutes = require('./routes/public.routes');
const clientRoutes = require('./routes/client.routes');
const employeeRoutes = require('./routes/employee.routes');
const adminRoutes = require('./routes/admin.routes');

function decodeArabicApiPathname(req, res, next) {
  const queryIndex = req.url.indexOf('?');
  const pathPart = queryIndex === -1 ? req.url : req.url.slice(0, queryIndex);
  const queryPart = queryIndex === -1 ? '' : req.url.slice(queryIndex);

  try {
    const decodedPath = pathPart
      .split('/')
      .map((segment) => {
        const decoded = decodeURIComponent(segment);
        return decoded.includes('/') ? segment : decoded;
      })
      .join('/');
    req.url = decodedPath + queryPart;
    return next();
  } catch {
    return res.status(400).json({
      success: false,
      message: 'مسار الطلب غير صالح'
    });
  }
}

function createApp(options = {}) {
  const config = getConfig();
  const app = express();

  if (config.isProduction) {
    app.set('trust proxy', 1);
  }

  app.disable('x-powered-by');
  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: false }));

  const sessionOptions = {
    name: SESSION_COOKIE_NAME,
    secret: config.sessionSecret,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      sameSite: 'lax',
      secure: config.isProduction,
      maxAge: 7 * 24 * 60 * 60 * 1000
    }
  };

  if (options.sessionStore) {
    sessionOptions.store = options.sessionStore;
  } else {
    sessionOptions.store = MongoStore.create({
      mongoUrl: config.mongodbUri,
      collectionName: 'sessions',
      ttl: 7 * 24 * 60 * 60
    });
  }

  app.use(session(sessionOptions));

  // Protect private HTML pages before static file serving
  app.get(['/consultation.html', '/consultation'], requirePageAuth(['client']), (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'consultation.html'));
  });
  app.use('/client', requirePageAuth(['client']));
  app.use('/employee', requirePageAuth(['employee', 'admin']));
  app.use('/admin', requirePageAuth(['admin']));

  // Serve frontend static assets
  app.use(express.static(path.join(__dirname, 'public')));

  // Decode percent-encoded Arabic API routes so Express matches UTF-8 route definitions
  app.use('/api', decodeArabicApiPathname);
  app.use('/api', authRoutes);
  app.use('/api', publicRoutes);
  app.use('/api', clientRoutes);
  app.use('/api', employeeRoutes);
  app.use('/api', adminRoutes);
  app.use('/api', notFoundHandler);

  app.use(errorHandler);

  return app;
}

async function startServer() {
  validateEnv();
  const config = getConfig();

  await connectDatabase(config.mongodbUri);
  await ensureInitialAdmin({
    adminEmail: config.adminEmail,
    adminPassword: config.adminPassword
  });
  await ensureDefaultSiteData();

  const app = createApp();
  return app.listen(config.port, () => {
    console.log(`Social Engagement Unit server running on port ${config.port}`);
  });
}

if (require.main === module) {
  startServer().catch((error) => {
    console.error('Failed to start server:', error.message);
    process.exit(1);
  });
}

module.exports = {
  createApp,
  startServer
};
