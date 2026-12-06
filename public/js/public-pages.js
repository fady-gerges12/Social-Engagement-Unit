(function () {
  const { apiRequest, escapeHtml } = window.SEUApi;
  const { initLayout } = window.SEULayout;
  const { renderPagination } = window.SEUPagination;

  let currentPage = 1;

  async function loadHomepage(user) {
    const titleEl = document.getElementById('hero-title');
    const descEl = document.getElementById('hero-description');
    const ctaBtn = document.getElementById('request-consultation-btn');

    if (ctaBtn) {
      if (!user) {
        ctaBtn.href = '/auth/login.html?redirect=%2Fconsultation.html';
      } else if (user.role === 'client') {
        ctaBtn.href = '/consultation.html';
      } else if (user.role === 'employee') {
        ctaBtn.href = '/employee/dashboard.html';
        ctaBtn.textContent = 'الانتقال إلى لوحة الموظف';
      } else if (user.role === 'admin') {
        ctaBtn.href = '/admin/dashboard.html';
        ctaBtn.textContent = 'الانتقال إلى لوحة الإدارة';
      }
    }

    try {
      const res = await apiRequest('/api/الموقع/الرئيسية');
      if (res.data) {
        if (titleEl) titleEl.textContent = res.data.title || 'وحدة المشاركة المجتمعية';
        if (descEl) descEl.textContent = res.data.description || '';
      }
    } catch {
      if (titleEl) titleEl.textContent = 'وحدة المشاركة المجتمعية';
      if (descEl) descEl.textContent = 'منصة استشارات متخصصة لدعم الشركات الصغيرة.';
    }

    const previewContainer = document.getElementById('home-services-preview');
    if (previewContainer) {
      try {
        const res = await apiRequest('/api/الخدمات');
        const services = (res.data || []).slice(0, 3);
        if (services.length === 0) {
          previewContainer.innerHTML = '<div class="empty-state">لا توجد خدمات مضافة حاليًا.</div>';
        } else {
          previewContainer.innerHTML = services
            .map(
              (s) => `
              <article class="card">
                <h3>${escapeHtml(s.title)}</h3>
                <p>${escapeHtml(s.description)}</p>
              </article>
            `
            )
            .join('');
        }
      } catch (err) {
        previewContainer.innerHTML = `<div class="alert alert-error">${escapeHtml(err.message)}</div>`;
      }
    }
  }

  async function loadServices() {
    const container = document.getElementById('services-list');
    if (!container) return;
    try {
      const res = await apiRequest('/api/الخدمات');
      const items = res.data || [];
      if (items.length === 0) {
        container.innerHTML = '<div class="empty-state">لا توجد خدمات متاحة حاليًا.</div>';
        return;
      }
      container.innerHTML = items
        .map(
          (service) => `
          <article class="card">
            <h3>${escapeHtml(service.title)}</h3>
            <p>${escapeHtml(service.description)}</p>
          </article>
        `
        )
        .join('');
    } catch (err) {
      container.innerHTML = `<div class="alert alert-error">${escapeHtml(err.message)}</div>`;
    }
  }

  async function loadWorkSteps() {
    const container = document.getElementById('work-steps-list');
    if (!container) return;
    try {
      const res = await apiRequest('/api/خطوات-العمل');
      const steps = res.data || [];
      if (steps.length === 0) {
        container.innerHTML = '<div class="empty-state">لم يتم إضافة خطوات العمل بعد.</div>';
        return;
      }
      container.innerHTML = steps
        .map(
          (step) => `
          <article class="card">
            <span class="step-badge">${escapeHtml(step.order)}</span>
            <h3>${escapeHtml(step.title)}</h3>
            <p>${escapeHtml(step.description)}</p>
          </article>
        `
        )
        .join('');
    } catch (err) {
      container.innerHTML = `<div class="alert alert-error">${escapeHtml(err.message)}</div>`;
    }
  }

  async function loadAboutAndTeam() {
    const deptContainer = document.getElementById('departments-list');
    const teamContainer = document.getElementById('team-list');
    if (!deptContainer && !teamContainer) return;

    try {
      const [deptRes, teamRes] = await Promise.all([
        apiRequest('/api/الأقسام'),
        apiRequest('/api/أعضاء-الفريق')
      ]);

      const departments = deptRes.data || [];
      const members = teamRes.data || [];

      if (deptContainer) {
        deptContainer.innerHTML =
          departments.length === 0
            ? '<div class="empty-state">لا توجد أقسام مضافة حاليًا.</div>'
            : departments
                .map(
                  (dept) => `
                <article class="card">
                  <h3>${escapeHtml(dept.name)}</h3>
                  <p>${escapeHtml(dept.description)}</p>
                </article>
              `
                )
                .join('');
      }

      if (teamContainer) {
        teamContainer.innerHTML =
          members.length === 0
            ? '<div class="empty-state">لا يوجد أعضاء فريق مضافون حاليًا.</div>'
            : members
                .map(
                  (member) => `
                <article class="card">
                  <h3>${escapeHtml(member.name)}</h3>
                  <p><strong>المسمى الوظيفي:</strong> ${escapeHtml(member.position)}</p>
                  <p><strong>القسم:</strong> ${escapeHtml(member.departmentId ? member.departmentId.name : 'غير محدد')}</p>
                </article>
              `
                )
                .join('');
      }
    } catch (err) {
      const msg = `<div class="alert alert-error">${escapeHtml(err.message)}</div>`;
      if (deptContainer) deptContainer.innerHTML = msg;
      if (teamContainer) teamContainer.innerHTML = msg;
    }
  }

  async function loadSuccessStories(page = 1) {
    const container = document.getElementById('stories-list');
    const paginationContainer = document.getElementById('stories-pagination');
    if (!container) return;

    currentPage = page;
    container.innerHTML = '<div class="loading-state">جاري تحميل قصص النجاح...</div>';

    try {
      const res = await apiRequest(`/api/قصص-النجاح?page=${page}&limit=9`);
      const stories = res.data || [];
      if (stories.length === 0) {
        container.innerHTML =
          '<div class="empty-state">لا توجد قصص نجاح منشورة حاليًا. ترقبوا إضافة قصص نجاح شركاتنا الشريكة قريبًا.</div>';
        if (paginationContainer) paginationContainer.innerHTML = '';
        return;
      }

      container.innerHTML = stories
        .map(
          (story) => `
          <article class="card">
            <h3>${escapeHtml(story.title)}</h3>
            <p>${escapeHtml(story.description)}</p>
          </article>
        `
        )
        .join('');

      renderPagination(paginationContainer, res.pagination, (nextPage) => {
        loadSuccessStories(nextPage);
      });
    } catch (err) {
      container.innerHTML = `<div class="alert alert-error">${escapeHtml(err.message)}</div>`;
    }
  }

  async function loadContactSettings() {
    const container = document.getElementById('contact-details');
    if (!container) return;

    try {
      const res = await apiRequest('/api/التواصل');
      const data = res.data || {};
      const phones = data.phoneNumbers || [];
      const whatsapps = data.whatsappNumbers || [];
      const emails = data.emailAddresses || [];
      const socials = data.socialLinks || [];

      if (
        phones.length === 0 &&
        whatsapps.length === 0 &&
        emails.length === 0 &&
        socials.length === 0
      ) {
        container.innerHTML = '<div class="empty-state">لم يتم تحديث بيانات التواصل بعد.</div>';
        return;
      }

      container.innerHTML = `
        <div class="grid grid-2">
          <div class="card">
            <h3>أرقام الهاتف</h3>
            ${
              phones.length === 0
                ? '<p>لا توجد أرقام هاتف متاحة حاليًا.</p>'
                : `<ul>${phones
                    .map(
                      (p) =>
                        `<li><a class="ltr" href="tel:${escapeHtml(p)}">${escapeHtml(p)}</a></li>`
                    )
                    .join('')}</ul>`
            }
          </div>
          <div class="card">
            <h3>أرقام الواتساب</h3>
            ${
              whatsapps.length === 0
                ? '<p>لا توجد أرقام واتساب متاحة حاليًا.</p>'
                : `<ul>${whatsapps
                    .map((w) => {
                      const cleanNum = String(w).replace(/[^\d]/g, '');
                      return `<li><a class="ltr" target="_blank" rel="noopener noreferrer" href="https://wa.me/${escapeHtml(cleanNum)}">${escapeHtml(w)}</a></li>`;
                    })
                    .join('')}</ul>`
            }
          </div>
          <div class="card">
            <h3>البريد الإلكتروني</h3>
            ${
              emails.length === 0
                ? '<p>لا توجد عناوين بريد إلكتروني متاحة حاليًا.</p>'
                : `<ul>${emails
                    .map(
                      (e) =>
                        `<li><a class="ltr" href="mailto:${escapeHtml(e)}">${escapeHtml(e)}</a></li>`
                    )
                    .join('')}</ul>`
            }
          </div>
          <div class="card">
            <h3>روابط التواصل الاجتماعي</h3>
            ${
              socials.length === 0
                ? '<p>لا توجد روابط تواصل اجتماعي متاحة حاليًا.</p>'
                : `<ul>${socials
                    .map(
                      (s) =>
                        `<li><strong>${escapeHtml(s.platform)}:</strong> <a class="ltr" target="_blank" rel="noopener noreferrer" href="${escapeHtml(s.url)}">${escapeHtml(s.url)}</a></li>`
                    )
                    .join('')}</ul>`
            }
          </div>
        </div>
      `;
    } catch (err) {
      container.innerHTML = `<div class="alert alert-error">${escapeHtml(err.message)}</div>`;
    }
  }

  document.addEventListener('DOMContentLoaded', async () => {
    const user = await initLayout();
    const page = document.body.dataset.page;

    if (page === 'home') await loadHomepage(user);
    if (page === 'services') await loadServices();
    if (page === 'how-we-work') await loadWorkSteps();
    if (page === 'about') await loadAboutAndTeam();
    if (page === 'success-stories') await loadSuccessStories(currentPage);
    if (page === 'contact') await loadContactSettings();
  });
})();
