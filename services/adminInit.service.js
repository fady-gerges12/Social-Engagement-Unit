const bcrypt = require('bcryptjs');
const User = require('../models/User');
const SiteContent = require('../models/SiteContent');
const ContactSettings = require('../models/ContactSettings');

async function ensureInitialAdmin({ adminEmail, adminPassword }) {
  const existingAdmin = await User.findOne({ role: 'admin' }).select('_id email');
  if (existingAdmin) {
    return { created: false, adminId: existingAdmin._id };
  }

  const normalizedEmail = String(adminEmail).trim().toLowerCase();
  const existingWithEmail = await User.findOne({ email: normalizedEmail }).select('_id role');
  if (existingWithEmail) {
    throw new Error(
      `Cannot initialize Admin: email ${normalizedEmail} is already used by a non-admin user.`
    );
  }

  const hashedPassword = await bcrypt.hash(String(adminPassword), 10);
  const admin = await User.create({
    name: 'مدير النظام',
    email: normalizedEmail,
    password: hashedPassword,
    role: 'admin',
    sessionVersion: 0
  });

  return { created: true, adminId: admin._id };
}

async function ensureDefaultSiteData() {
  const existingIntro = await SiteContent.findOne({ section: 'homepage_intro' }).select('_id');
  if (!existingIntro) {
    await SiteContent.create({
      section: 'homepage_intro',
      title: 'وحدة المشاركة المجتمعية – شريكك الاستشاري لنمو أعمالك',
      description:
        'وحدة استشارية جامعية متخصصة في دعم الشركات الصغيرة والمؤسسات الناشئة لتطوير هيكلها التنظيمي، وإدارة مواردها البشرية، وتعزيز حضورها في الاتصال والتسويق واستقطاب الكفاءات.'
    });
  }

  const existingContact = await ContactSettings.findOne().select('_id');
  if (!existingContact) {
    await ContactSettings.create({
      phoneNumbers: [],
      whatsappNumbers: [],
      emailAddresses: [],
      socialLinks: []
    });
  }
}

module.exports = {
  ensureInitialAdmin,
  ensureDefaultSiteData
};
