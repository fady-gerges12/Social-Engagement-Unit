const nodemailer = require('nodemailer');
const { getConfig } = require('../config/env');

async function sendEmailNotification(smtpConfig, requestDoc, clientUser) {
  const transporter = nodemailer.createTransport({
    host: smtpConfig.host,
    port: smtpConfig.port,
    secure: smtpConfig.port === 465,
    auth: {
      user: smtpConfig.user,
      pass: smtpConfig.password
    }
  });

  const subject = `طلب استشارة جديد - ${requestDoc.companyName}`;
  const text = [
    'تم استلام طلب استشارة جديد عبر منصة وحدة المشاركة المجتمعية:',
    `اسم الشركة: ${requestDoc.companyName}`,
    `مجال العمل: ${requestDoc.businessField}`,
    `رقم الواتساب: ${requestDoc.whatsappNumber}`,
    `العميل: ${clientUser.name} (${clientUser.email})`,
    `وصف المشكلة:\n${requestDoc.problemDescription}`
  ].join('\n');

  await transporter.sendMail({
    from: smtpConfig.user,
    to: smtpConfig.notificationEmail,
    subject,
    text
  });
}

async function sendWhatsAppNotification(whatsappConfig, requestDoc, clientUser) {
  const endpoint = `${whatsappConfig.apiUrl.replace(/\/$/, '')}/${whatsappConfig.phoneNumberId}/messages`;
  const bodyText = [
    `طلب استشارة جديد: ${requestDoc.companyName}`,
    `المجال: ${requestDoc.businessField}`,
    `العميل: ${clientUser.name}`,
    `واتساب العميل: ${requestDoc.whatsappNumber}`
  ].join('\n');

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${whatsappConfig.apiToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      messaging_product: 'whatsapp',
      type: 'text',
      text: { body: bodyText }
    })
  });

  if (!response.ok) {
    throw new Error(`WhatsApp API responded with status ${response.status}`);
  }
}

async function notifyNewConsultation(requestDoc, clientUser) {
  const { smtp, whatsapp } = getConfig();

  const emailConfigured =
    Boolean(smtp.host && smtp.user && smtp.password && smtp.notificationEmail);
  const whatsappConfigured =
    Boolean(whatsapp.apiUrl && whatsapp.apiToken && whatsapp.phoneNumberId);

  if (!emailConfigured && !whatsappConfigured) {
    return;
  }

  if (emailConfigured) {
    try {
      await sendEmailNotification(smtp, requestDoc, clientUser);
    } catch (error) {
      console.error('[Notification Error][Email]:', error.message);
    }
  }

  if (whatsappConfigured) {
    try {
      await sendWhatsAppNotification(whatsapp, requestDoc, clientUser);
    } catch (error) {
      console.error('[Notification Error][WhatsApp]:', error.message);
    }
  }
}

module.exports = {
  notifyNewConsultation
};
