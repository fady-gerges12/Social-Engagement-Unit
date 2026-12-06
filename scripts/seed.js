const mongoose = require('mongoose');
const { validateEnv, getConfig } = require('../config/env');
const { connectDatabase } = require('../config/database');
const { ensureInitialAdmin, ensureDefaultSiteData } = require('../services/adminInit.service');
const Service = require('../models/Service');
const WorkStep = require('../models/WorkStep');
const Department = require('../models/Department');
const TeamMember = require('../models/TeamMember');
const ContactSettings = require('../models/ContactSettings');

const SAMPLE_SERVICES = [
  {
    title: 'استشارات التنظيم الإداري وتطوير الهياكل',
    description:
      'نساعد الشركات الصغيرة على بناء هيكل تنظيمي واضح، وتحديد المسؤوليات والصلاحيات، وتحسين إجراءات العمل اليومية لرفع الكفاءة التشغيلية.'
  },
  {
    title: 'استشارات الموارد البشرية والتوظيف',
    description:
      'نقدم حلولًا عملية لوضع سياسات الموارد البشرية، وإعداد بطاقات الوصف الوظيفي، وتصميم عمليات الاستقطاب والاختيار، وتطوير أنظمة تقييم الأداء.'
  },
  {
    title: 'استشارات الاتصال والتسويق',
    description:
      'ندعم المنشآت في صياغة خطط التسويق، وبناء هوية الاتصال المؤسسي، وتحديد قنوات الوصول الفعالة للجمهور المستهدف لزيادة النمو والمبيعات.'
  }
];

const SAMPLE_WORK_STEPS = [
  {
    title: 'تقديم طلب الاستشارة',
    description: 'يسجل العميل حسابه ويدخل بيانات شركته ووصف التحدي الذي يواجهه عبر نموذج الاستشارة.',
    order: 1
  },
  {
    title: 'مراجعة الطلب وتقييم الاحتياج',
    description: 'يراجع الفريق المختص بالوحدة تفاصيل الطلب ويحدد المحاور الأساسية للمشكلة.',
    order: 2
  },
  {
    title: 'إعداد التوصيات والرد الاستشاري',
    description: 'يصيغ المستشار المختص خطة عمل وتوصيات عملية مخصصة لطبيعة النشاط التجاري.',
    order: 3
  },
  {
    title: 'المتابعة عبر لوحة العميل',
    description: 'يتابع العميل حالة الطلب والردود الموثقة عبر حسابه في أي وقت مع إمكانية التواصل عبر القنوات المتاحة.',
    order: 4
  }
];

const SAMPLE_DEPARTMENTS = [
  {
    name: 'قسم التنظيم الإداري',
    description: 'يختص بإعادة هيكلة الأعمال، وتوثيق العمليات، وتحسين سلاسل الإجراءات الإدارية.'
  },
  {
    name: 'قسم الموارد البشرية والتوظيف',
    description: 'يركز على تخطيط القوى العاملة، ولوائح العمل، واستقطاب الكفاءات وتطويرها.'
  },
  {
    name: 'قسم الاتصال والتسويق',
    description: 'يعمل على استراتيجيات التسويق، وإدارة السمعة، وبناء خطط الاتصال الداخلي والخارجي.'
  }
];

async function runSeed() {
  try {
    validateEnv();
    const config = getConfig();
    await connectDatabase(config.mongodbUri);

    const adminResult = await ensureInitialAdmin({
      adminEmail: config.adminEmail,
      adminPassword: config.adminPassword
    });
    console.log(
      adminResult.created
        ? 'تم إنشاء حساب المدير الأولي بنجاح.'
        : 'حساب المدير موجود مسبقًا؛ تم الإبقاء عليه دون تغيير.'
    );

    await ensureDefaultSiteData();

    const servicesCount = await Service.countDocuments();
    if (servicesCount === 0) {
      await Service.insertMany(SAMPLE_SERVICES);
      console.log('تمت إضافة 3 خدمات استشارية تجريبية.');
    }

    const stepsCount = await WorkStep.countDocuments();
    if (stepsCount === 0) {
      await WorkStep.insertMany(SAMPLE_WORK_STEPS);
      console.log('تمت إضافة 4 خطوات عمل تجريبية.');
    }

    let departments = await Department.find().lean();
    if (departments.length === 0) {
      departments = await Department.insertMany(SAMPLE_DEPARTMENTS);
      console.log('تمت إضافة 3 أقسام تجريبية.');
    }

    const teamCount = await TeamMember.countDocuments();
    if (teamCount === 0 && departments.length > 0) {
      const sampleMembers = [
        {
          name: 'د. سارة المنصور',
          position: 'مستشارة التنظيم الإداري',
          departmentId: departments[0]._id
        },
        {
          name: 'أ. طارق العتيبي',
          position: 'أخصائي الموارد البشرية والاستقطاب',
          departmentId: (departments[1] || departments[0])._id
        },
        {
          name: 'أ. نورة السالم',
          position: 'مستشارة الاتصال والتسويق',
          departmentId: (departments[2] || departments[0])._id
        }
      ];
      await TeamMember.insertMany(sampleMembers);
      console.log('تمت إضافة أعضاء الفريق التجريبيين.');
    }

    const contact = await ContactSettings.findOne();
    if (
      contact &&
      contact.phoneNumbers.length === 0 &&
      contact.whatsappNumbers.length === 0 &&
      contact.emailAddresses.length === 0
    ) {
      contact.phoneNumbers = ['+201000000001'];
      contact.whatsappNumbers = ['+201000000002'];
      contact.emailAddresses = ['contact@seu-unit.example'];
      contact.socialLinks = [
        { platform: 'LinkedIn', url: 'https://www.linkedin.com' },
        { platform: 'X', url: 'https://x.com' }
      ];
      await contact.save();
      console.log('تمت تهيئة بيانات التواصل التجريبية.');
    }

    console.log('اكتمل تشغيل Seed بنجاح.');
  } catch (error) {
    console.error('فشل تشغيل Seed:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

runSeed();
