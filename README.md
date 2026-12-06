# منصة وحدة المشاركة المجتمعية (Social Engagement Unit)

منصة استشارية تابعة للكلية تهدف إلى دعم الشركات الصغيرة والمؤسسات في مجالات التنظيم الإداري، الموارد البشرية، الاتصال والتسويق، والتوظيف.

## التقنيات المستخدمة

- **الخادم:** Node.js + Express.js (`server.js`)
- **قاعدة البيانات:** MongoDB + Mongoose
- **الواجهة الأمامية:** HTML5 + CSS3 + Vanilla JavaScript (دعم كامل للغة العربية واتجاه RTL وتصميم متجاوب)
- **المصادقة:** جلسات Express (`express-session`) مخزنة في MongoDB عبر `connect-mongo` وتشفير كلمات المرور عبر `bcryptjs`

## متطلبات التشغيل

- Node.js (الإصدار 18 أو أحدث)
- قاعدة بيانات MongoDB (محلية أو MongoDB Atlas)

## التثبيت والإعداد المحلي

1. تثبيت الاعتماديات:
   ```bash
   npm install
   ```

2. إنشاء ملف `.env` انطلاقًا من `.env.example`:
   ```bash
   cp .env.example .env
   ```
   ثم تعبئة المتغيرات المطلوبة:
   - `PORT`: المنفذ (الافتراضي `3000`)
   - `NODE_ENV`: `development` محليًا أو `production` عند النشر
   - `MONGODB_URI`: رابط الاتصال بقاعدة بيانات MongoDB
   - `SESSION_SECRET`: مفتاح سري عشوائي طويل لتوقيع الجلسات
   - `ADMIN_EMAIL`: البريد الإلكتروني لحساب المدير الأولي
   - `ADMIN_PASSWORD`: كلمة المرور الأولية لحساب المدير (تُستخدم لتهيئة الحساب لأول مرة فقط؛ أي تغيير لاحق لكلمة المرور من لوحة الإدارة يُحفظ مشفرًا في MongoDB)

   **متغيرات اختيارية للإشعارات:**
   - البريد الإلكتروني (SMTP): `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, `NOTIFICATION_EMAIL`
   - واتساب للأعمال: `WHATSAPP_API_URL`, `WHATSAPP_API_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`

3. إضافة البيانات التجريبية الأولية (الخدمات الثلاث، خطوات العمل، الأقسام، أعضاء الفريق، محتوى الموقع، وبيانات التواصل):
   ```bash
   npm run seed
   ```

4. تشغيل التطبيق:
   ```bash
   npm start
   ```
   ثم افتح المتصفح على `http://localhost:3000`.

## النشر على Railway

1. اربط المستودع بمشروع جديد على Railway (دون رفع ملف `.env`).
2. أضف جميع متغيرات البيئة المطلوبة في إعدادات Variables داخل Railway:
   - `NODE_ENV=production`
   - `MONGODB_URI`
   - `SESSION_SECRET`
   - `ADMIN_EMAIL`
   - `ADMIN_PASSWORD`
   - متغيرات SMTP أو WhatsApp Business API عند تفعيل الإشعارات
   *(يقرأ التطبيق `process.env.PORT` تلقائيًا).*
3. أمر التشغيل الافتراضي هو `npm start` (`node server.js`).
4. بعد أول نشر، يمكنك تشغيل `npm run seed` لمرة واحدة لتهيئة المحتوى التجريبي إن رغبت.
