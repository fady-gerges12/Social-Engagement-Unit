(function () {
  const {
    apiRequest,
    escapeHtml,
    formatDate,
    getStatusLabel,
    getRoleLabel,
    showAlert,
    clearAlert
  } = window.SEUApi;
  const { initLayout } = window.SEULayout;
  const { renderPagination } = window.SEUPagination;

  const state = {
    requests: { page: 1, limit: 10, status: '', search: '', activeId: null },
    users: { page: 1, limit: 10, role: '', search: '' },
    stories: { page: 1, limit: 5 }
  };

  function globalMessage(message, type = 'success') {
    const box = document.getElementById('admin-global-alert');
    showAlert(box, message, type);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function setupTabs() {
    const buttons = document.querySelectorAll('.tab-btn');
    const panels = document.querySelectorAll('.tab-panel');
    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        buttons.forEach((b) => b.classList.remove('active'));
        panels.forEach((p) => p.classList.remove('active'));
        btn.classList.add('active');
        const target = document.getElementById(btn.dataset.tab);
        if (target) target.classList.add('active');
      });
    });
  }

  // --- Consultation Requests ---
  async function loadRequests() {
    const container = document.getElementById('admin-requests-list');
    const paginationEl = document.getElementById('admin-requests-pagination');
    container.innerHTML = '<div class="loading-state">جاري تحميل الطلبات...</div>';

    const params = new URLSearchParams();
    params.set('page', String(state.requests.page));
    params.set('limit', String(state.requests.limit));
    if (state.requests.status) params.set('status', state.requests.status);
    if (state.requests.search) params.set('search', state.requests.search);

    try {
      const res = await apiRequest(`/api/الإدارة/الطلبات?${params.toString()}`);
      const items = res.data || [];
      if (items.length === 0) {
        container.innerHTML = '<div class="empty-state">لا توجد طلبات استشارة مطابقة.</div>';
        renderPagination(paginationEl, res.pagination, () => {});
        return;
      }

      container.innerHTML = `
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>الشركة</th>
                <th>المجال</th>
                <th>العميل</th>
                <th>الواتساب</th>
                <th>الحالة</th>
                <th>تاريخ التقديم</th>
                <th>الإجراء</th>
              </tr>
            </thead>
            <tbody>
              ${items
                .map(
                  (item) => `
                <tr>
                  <td>${escapeHtml(item.companyName)}</td>
                  <td>${escapeHtml(item.businessField)}</td>
                  <td>${escapeHtml(item.clientId ? item.clientId.name : '-')}</td>
                  <td><span class="ltr">${escapeHtml(item.whatsappNumber)}</span></td>
                  <td><span class="badge badge-${escapeHtml(item.status)}">${escapeHtml(getStatusLabel(item.status))}</span></td>
                  <td>${escapeHtml(formatDate(item.createdAt))}</td>
                  <td><button type="button" class="btn btn-primary btn-sm" data-admin-req-id="${escapeHtml(item._id)}">عرض ومتابعة</button></td>
                </tr>
              `
                )
                .join('')}
            </tbody>
          </table>
        </div>
      `;

      container.querySelectorAll('[data-admin-req-id]').forEach((btn) => {
        btn.addEventListener('click', () => openAdminRequestModal(btn.dataset.adminReqId));
      });

      renderPagination(paginationEl, res.pagination, (nextPage) => {
        state.requests.page = nextPage;
        loadRequests();
      });
    } catch (err) {
      globalMessage(err.message, 'error');
    }
  }

  async function openAdminRequestModal(id) {
    state.requests.activeId = id;
    const modal = document.getElementById('admin-request-modal');
    const detailsEl = document.getElementById('admin-req-modal-details');
    const alertEl = document.getElementById('admin-req-modal-alert');
    clearAlert(alertEl);
    modal.classList.add('open');
    detailsEl.innerHTML = '<div class="loading-state">جاري تحميل التفاصيل...</div>';

    try {
      const res = await apiRequest(`/api/الموظفون/الطلبات/${id}`);
      const item = res.data;
      detailsEl.innerHTML = `
        <p><strong>الشركة:</strong> ${escapeHtml(item.companyName)}</p>
        <p><strong>المجال:</strong> ${escapeHtml(item.businessField)}</p>
        <p><strong>العميل:</strong> ${escapeHtml(item.clientId ? item.clientId.name : '-')}</p>
        <p><strong>الواتساب:</strong> <span class="ltr">${escapeHtml(item.whatsappNumber)}</span></p>
        <p><strong>الوصف:</strong><br>${escapeHtml(item.problemDescription)}</p>
      `;
      document.getElementById('admin-req-modal-status').value = item.status;
      document.getElementById('admin-req-modal-response').value = item.employeeResponse || '';
    } catch (err) {
      detailsEl.innerHTML = '';
      showAlert(alertEl, err.message, 'error');
    }
  }

  // --- Users & Employee Creation ---
  async function loadUsers() {
    const container = document.getElementById('admin-users-list');
    const paginationEl = document.getElementById('admin-users-pagination');
    container.innerHTML = '<div class="loading-state">جاري تحميل المستخدمين...</div>';

    const params = new URLSearchParams();
    params.set('page', String(state.users.page));
    params.set('limit', String(state.users.limit));
    if (state.users.role) params.set('role', state.users.role);
    if (state.users.search) params.set('search', state.users.search);

    try {
      const res = await apiRequest(`/api/الإدارة/المستخدمون?${params.toString()}`);
      const users = res.data || [];
      if (users.length === 0) {
        container.innerHTML = '<div class="empty-state">لا يوجد مستخدمون مطابقون.</div>';
        renderPagination(paginationEl, res.pagination, () => {});
        return;
      }

      container.innerHTML = `
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>الاسم</th>
                <th>البريد الإلكتروني</th>
                <th>الدور</th>
                <th>تاريخ التسجيل</th>
              </tr>
            </thead>
            <tbody>
              ${users
                .map(
                  (u) => `
                <tr>
                  <td>${escapeHtml(u.name)}</td>
                  <td><span class="ltr">${escapeHtml(u.email)}</span></td>
                  <td><span class="badge badge-role">${escapeHtml(getRoleLabel(u.role))}</span></td>
                  <td>${escapeHtml(formatDate(u.createdAt))}</td>
                </tr>
              `
                )
                .join('')}
            </tbody>
          </table>
        </div>
      `;

      renderPagination(paginationEl, res.pagination, (nextPage) => {
        state.users.page = nextPage;
        loadUsers();
      });
    } catch (err) {
      globalMessage(err.message, 'error');
    }
  }

  // --- CMS: Site Content, Services, Work Steps ---
  async function loadSiteContent() {
    const container = document.getElementById('site-content-list');
    try {
      const res = await apiRequest('/api/الإدارة/محتوى-الموقع');
      const items = res.data || [];
      if (items.length === 0) {
        container.innerHTML = '<div class="empty-state">لا توجد أقسام محتوى.</div>';
        return;
      }

      container.innerHTML = items
        .map(
          (item) => `
          <form class="site-content-form" data-id="${escapeHtml(item._id)}" style="margin-bottom:1rem; padding-bottom:1rem; border-bottom:1px solid var(--border);">
            <div class="form-group">
              <label>المعرّف: <span class="ltr">${escapeHtml(item.section)}</span></label>
              <input type="text" name="title" class="form-control" required value="${escapeHtml(item.title)}">
            </div>
            <div class="form-group">
              <label>النص التوضيحي</label>
              <textarea name="description" class="form-control" required>${escapeHtml(item.description)}</textarea>
            </div>
            <button type="submit" class="btn btn-primary btn-sm">حفظ التعديلات</button>
          </form>
        `
        )
        .join('');

      container.querySelectorAll('.site-content-form').forEach((form) => {
        form.addEventListener('submit', async (e) => {
          e.preventDefault();
          const id = form.dataset.id;
          const title = form.querySelector('[name="title"]').value.trim();
          const description = form.querySelector('[name="description"]').value.trim();
          try {
            const updateRes = await apiRequest(`/api/الإدارة/محتوى-الموقع/${id}`, {
              method: 'PUT',
              body: { title, description }
            });
            globalMessage(updateRes.message, 'success');
          } catch (err) {
            globalMessage(err.message, 'error');
          }
        });
      });
    } catch (err) {
      container.innerHTML = `<div class="alert alert-error">${escapeHtml(err.message)}</div>`;
    }
  }

  async function loadServices() {
    const container = document.getElementById('admin-services-list');
    try {
      const res = await apiRequest('/api/الخدمات');
      const items = res.data || [];
      if (items.length === 0) {
        container.innerHTML = '<div class="empty-state">لا توجد خدمات مضافة.</div>';
        return;
      }
      container.innerHTML = items
        .map(
          (item) => `
          <div style="padding:0.75rem 0; border-bottom:1px solid var(--border);">
            <strong>${escapeHtml(item.title)}</strong>
            <p style="margin:0.25rem 0 0.5rem;">${escapeHtml(item.description)}</p>
            <div class="action-row">
              <button type="button" class="btn btn-outline btn-sm" data-edit-service="${escapeHtml(item._id)}">تعديل</button>
              <button type="button" class="btn btn-danger btn-sm" data-del-service="${escapeHtml(item._id)}">حذف</button>
            </div>
          </div>
        `
        )
        .join('');

      items.forEach((item) => {
        const editBtn = container.querySelector(`[data-edit-service="${item._id}"]`);
        const delBtn = container.querySelector(`[data-del-service="${item._id}"]`);
        editBtn.addEventListener('click', () => {
          document.getElementById('service-id').value = item._id;
          document.getElementById('service-title').value = item.title;
          document.getElementById('service-description').value = item.description;
          document.getElementById('service-form-title').textContent = 'تعديل الخدمة';
          document.getElementById('service-cancel-btn').style.display = 'inline-flex';
        });
        delBtn.addEventListener('click', async () => {
          if (!confirm('هل أنت متأكد من حذف هذه الخدمة؟')) return;
          try {
            const delRes = await apiRequest(`/api/الإدارة/الخدمات/${item._id}`, { method: 'DELETE' });
            globalMessage(delRes.message, 'success');
            await loadServices();
          } catch (err) {
            globalMessage(err.message, 'error');
          }
        });
      });
    } catch (err) {
      container.innerHTML = `<div class="alert alert-error">${escapeHtml(err.message)}</div>`;
    }
  }

  async function loadWorkSteps() {
    const container = document.getElementById('admin-steps-list');
    try {
      const res = await apiRequest('/api/خطوات-العمل');
      const items = res.data || [];
      if (items.length === 0) {
        container.innerHTML = '<div class="empty-state">لا توجد خطوات عمل مضافة.</div>';
        return;
      }
      container.innerHTML = items
        .map(
          (item) => `
          <div style="padding:0.75rem 0; border-bottom:1px solid var(--border);">
            <strong>(${escapeHtml(item.order)}) ${escapeHtml(item.title)}</strong>
            <p style="margin:0.25rem 0 0.5rem;">${escapeHtml(item.description)}</p>
            <div class="action-row">
              <button type="button" class="btn btn-outline btn-sm" data-edit-step="${escapeHtml(item._id)}">تعديل</button>
              <button type="button" class="btn btn-danger btn-sm" data-del-step="${escapeHtml(item._id)}">حذف</button>
            </div>
          </div>
        `
        )
        .join('');

      items.forEach((item) => {
        container.querySelector(`[data-edit-step="${item._id}"]`).addEventListener('click', () => {
          document.getElementById('step-id').value = item._id;
          document.getElementById('step-title').value = item.title;
          document.getElementById('step-order').value = item.order;
          document.getElementById('step-description').value = item.description;
          document.getElementById('step-form-title').textContent = 'تعديل خطوة العمل';
          document.getElementById('step-cancel-btn').style.display = 'inline-flex';
        });
        container.querySelector(`[data-del-step="${item._id}"]`).addEventListener('click', async () => {
          if (!confirm('هل أنت متأكد من حذف هذه الخطوة؟')) return;
          try {
            const delRes = await apiRequest(`/api/الإدارة/خطوات-العمل/${item._id}`, { method: 'DELETE' });
            globalMessage(delRes.message, 'success');
            await loadWorkSteps();
          } catch (err) {
            globalMessage(err.message, 'error');
          }
        });
      });
    } catch (err) {
      container.innerHTML = `<div class="alert alert-error">${escapeHtml(err.message)}</div>`;
    }
  }

  // --- CMS: Departments, Team, Stories ---
  async function loadDepartments() {
    const container = document.getElementById('admin-depts-list');
    const selectEl = document.getElementById('member-dept');
    try {
      const res = await apiRequest('/api/الأقسام');
      const items = res.data || [];

      if (selectEl) {
        selectEl.innerHTML =
          items.length === 0
            ? '<option value="">أضف قسمًا أولًا</option>'
            : items.map((d) => `<option value="${escapeHtml(d._id)}">${escapeHtml(d.name)}</option>`).join('');
      }

      if (items.length === 0) {
        container.innerHTML = '<div class="empty-state">لا توجد أقسام مضافة.</div>';
        return;
      }

      container.innerHTML = items
        .map(
          (item) => `
          <div style="padding:0.75rem 0; border-bottom:1px solid var(--border);">
            <strong>${escapeHtml(item.name)}</strong>
            <p style="margin:0.25rem 0 0.5rem;">${escapeHtml(item.description)}</p>
            <div class="action-row">
              <button type="button" class="btn btn-outline btn-sm" data-edit-dept="${escapeHtml(item._id)}">تعديل</button>
              <button type="button" class="btn btn-danger btn-sm" data-del-dept="${escapeHtml(item._id)}">حذف</button>
            </div>
          </div>
        `
        )
        .join('');

      items.forEach((item) => {
        container.querySelector(`[data-edit-dept="${item._id}"]`).addEventListener('click', () => {
          document.getElementById('dept-id').value = item._id;
          document.getElementById('dept-name').value = item.name;
          document.getElementById('dept-description').value = item.description;
          document.getElementById('dept-form-title').textContent = 'تعديل القسم';
          document.getElementById('dept-cancel-btn').style.display = 'inline-flex';
        });
        container.querySelector(`[data-del-dept="${item._id}"]`).addEventListener('click', async () => {
          if (!confirm('هل أنت متأكد من حذف هذا القسم؟')) return;
          try {
            const delRes = await apiRequest(`/api/الإدارة/الأقسام/${item._id}`, { method: 'DELETE' });
            globalMessage(delRes.message, 'success');
            await loadDepartments();
            await loadTeamMembers();
          } catch (err) {
            globalMessage(err.message, 'error');
          }
        });
      });
    } catch (err) {
      container.innerHTML = `<div class="alert alert-error">${escapeHtml(err.message)}</div>`;
    }
  }

  async function loadTeamMembers() {
    const container = document.getElementById('admin-members-list');
    try {
      const res = await apiRequest('/api/أعضاء-الفريق');
      const items = res.data || [];
      if (items.length === 0) {
        container.innerHTML = '<div class="empty-state">لا يوجد أعضاء فريق مضافون.</div>';
        return;
      }

      container.innerHTML = items
        .map(
          (item) => `
          <div style="padding:0.75rem 0; border-bottom:1px solid var(--border);">
            <strong>${escapeHtml(item.name)}</strong> — ${escapeHtml(item.position)}
            <p style="margin:0.25rem 0 0.5rem;">القسم: ${escapeHtml(item.departmentId ? item.departmentId.name : '-')}</p>
            <div class="action-row">
              <button type="button" class="btn btn-outline btn-sm" data-edit-member="${escapeHtml(item._id)}">تعديل</button>
              <button type="button" class="btn btn-danger btn-sm" data-del-member="${escapeHtml(item._id)}">حذف</button>
            </div>
          </div>
        `
        )
        .join('');

      items.forEach((item) => {
        container.querySelector(`[data-edit-member="${item._id}"]`).addEventListener('click', () => {
          document.getElementById('member-id').value = item._id;
          document.getElementById('member-name').value = item.name;
          document.getElementById('member-position').value = item.position;
          document.getElementById('member-dept').value = item.departmentId ? item.departmentId._id : '';
          document.getElementById('member-form-title').textContent = 'تعديل عضو الفريق';
          document.getElementById('member-cancel-btn').style.display = 'inline-flex';
        });
        container.querySelector(`[data-del-member="${item._id}"]`).addEventListener('click', async () => {
          if (!confirm('هل أنت متأكد من حذف هذا العضو؟')) return;
          try {
            const delRes = await apiRequest(`/api/الإدارة/أعضاء-الفريق/${item._id}`, { method: 'DELETE' });
            globalMessage(delRes.message, 'success');
            await loadTeamMembers();
          } catch (err) {
            globalMessage(err.message, 'error');
          }
        });
      });
    } catch (err) {
      container.innerHTML = `<div class="alert alert-error">${escapeHtml(err.message)}</div>`;
    }
  }

  async function loadStories() {
    const container = document.getElementById('admin-stories-list');
    const paginationEl = document.getElementById('admin-stories-pagination');
    try {
      const res = await apiRequest(`/api/قصص-النجاح?page=${state.stories.page}&limit=${state.stories.limit}`);
      const items = res.data || [];
      if (items.length === 0) {
        container.innerHTML = '<div class="empty-state">لا توجد قصص نجاح منشورة.</div>';
        renderPagination(paginationEl, res.pagination, () => {});
        return;
      }

      container.innerHTML = items
        .map(
          (item) => `
          <div style="padding:0.75rem 0; border-bottom:1px solid var(--border);">
            <strong>${escapeHtml(item.title)}</strong>
            <p style="margin:0.25rem 0 0.5rem;">${escapeHtml(item.description)}</p>
            <div class="action-row">
              <button type="button" class="btn btn-outline btn-sm" data-edit-story="${escapeHtml(item._id)}">تعديل</button>
              <button type="button" class="btn btn-danger btn-sm" data-del-story="${escapeHtml(item._id)}">حذف</button>
            </div>
          </div>
        `
        )
        .join('');

      items.forEach((item) => {
        container.querySelector(`[data-edit-story="${item._id}"]`).addEventListener('click', () => {
          document.getElementById('story-id').value = item._id;
          document.getElementById('story-title').value = item.title;
          document.getElementById('story-description').value = item.description;
          document.getElementById('story-form-title').textContent = 'تعديل قصة النجاح';
          document.getElementById('story-cancel-btn').style.display = 'inline-flex';
        });
        container.querySelector(`[data-del-story="${item._id}"]`).addEventListener('click', async () => {
          if (!confirm('هل أنت متأكد من حذف قصة النجاح؟')) return;
          try {
            const delRes = await apiRequest(`/api/الإدارة/قصص-النجاح/${item._id}`, { method: 'DELETE' });
            globalMessage(delRes.message, 'success');
            await loadStories();
          } catch (err) {
            globalMessage(err.message, 'error');
          }
        });
      });

      renderPagination(paginationEl, res.pagination, (nextPage) => {
        state.stories.page = nextPage;
        loadStories();
      });
    } catch (err) {
      container.innerHTML = `<div class="alert alert-error">${escapeHtml(err.message)}</div>`;
    }
  }

  // --- Contact Settings ---
  function appendSocialRow(platform = '', url = '') {
    const container = document.getElementById('social-links-rows');
    const row = document.createElement('div');
    row.className = 'social-row';
    row.style.cssText = 'display:flex; gap:0.5rem; flex-wrap:wrap;';
    row.innerHTML = `
      <input type="text" class="form-control social-platform" style="flex:1; min-width:140px;" placeholder="المنصة (مثال: LinkedIn)" value="${escapeHtml(platform)}">
      <input type="url" class="form-control ltr social-url" style="flex:2; min-width:200px;" placeholder="https://..." value="${escapeHtml(url)}">
      <button type="button" class="btn btn-danger btn-sm remove-social-btn">حذف</button>
    `;
    row.querySelector('.remove-social-btn').addEventListener('click', () => row.remove());
    container.appendChild(row);
  }

  async function loadContactSettings() {
    try {
      const res = await apiRequest('/api/الإدارة/بيانات-التواصل');
      const data = res.data || {};
      document.getElementById('contact-phones').value = (data.phoneNumbers || []).join('\n');
      document.getElementById('contact-whatsapp').value = (data.whatsappNumbers || []).join('\n');
      document.getElementById('contact-emails').value = (data.emailAddresses || []).join('\n');

      const socialWrap = document.getElementById('social-links-rows');
      socialWrap.innerHTML = '';
      (data.socialLinks || []).forEach((s) => appendSocialRow(s.platform, s.url));
    } catch (err) {
      globalMessage(err.message, 'error');
    }
  }

  function splitLines(value) {
    return value
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);
  }

  document.addEventListener('DOMContentLoaded', async () => {
    const user = await initLayout();
    if (!user || user.role !== 'admin') {
      window.location.href = '/auth/login.html?redirect=%2Fadmin%2Fdashboard.html';
      return;
    }

    setupTabs();

    // Filters: Requests
    document.getElementById('admin-requests-filter-form').addEventListener('submit', (e) => {
      e.preventDefault();
      state.requests.status = document.getElementById('admin-req-status').value;
      state.requests.search = document.getElementById('admin-req-search').value.trim();
      state.requests.page = 1;
      loadRequests();
    });
    document.getElementById('admin-req-reset').addEventListener('click', () => {
      document.getElementById('admin-req-status').value = '';
      document.getElementById('admin-req-search').value = '';
      state.requests.status = '';
      state.requests.search = '';
      state.requests.page = 1;
      loadRequests();
    });

    // Request Modal Handlers
    const reqModal = document.getElementById('admin-request-modal');
    document.getElementById('close-admin-req-modal').addEventListener('click', () => {
      reqModal.classList.remove('open');
    });
    reqModal.addEventListener('click', (e) => {
      if (e.target === reqModal) reqModal.classList.remove('open');
    });
    document.getElementById('admin-req-status-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const alertEl = document.getElementById('admin-req-modal-alert');
      try {
        const res = await apiRequest(`/api/الموظفون/الطلبات/${state.requests.activeId}/الحالة`, {
          method: 'PATCH',
          body: { status: document.getElementById('admin-req-modal-status').value }
        });
        showAlert(alertEl, res.message, 'success');
        await loadRequests();
      } catch (err) {
        showAlert(alertEl, err.message, 'error');
      }
    });
    document.getElementById('admin-req-response-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const alertEl = document.getElementById('admin-req-modal-alert');
      try {
        const res = await apiRequest(`/api/الموظفون/الطلبات/${state.requests.activeId}/الرد`, {
          method: 'PUT',
          body: {
            employeeResponse: document.getElementById('admin-req-modal-response').value.trim()
          }
        });
        showAlert(alertEl, res.message, 'success');
        await loadRequests();
      } catch (err) {
        showAlert(alertEl, err.message, 'error');
      }
    });

    // Create Employee
    document.getElementById('create-employee-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const alertEl = document.getElementById('create-employee-alert');
      const btn = document.getElementById('create-employee-btn');
      clearAlert(alertEl);
      btn.disabled = true;

      try {
        const res = await apiRequest('/api/الإدارة/المستخدمون', {
          method: 'POST',
          body: {
            name: document.getElementById('emp-name').value.trim(),
            email: document.getElementById('emp-email').value.trim(),
            password: document.getElementById('emp-password').value
          }
        });
        showAlert(alertEl, res.message, 'success');
        e.target.reset();
        await loadUsers();
      } catch (err) {
        showAlert(alertEl, err.message, 'error');
      } finally {
        btn.disabled = false;
      }
    });

    // Filters: Users
    document.getElementById('admin-users-filter-form').addEventListener('submit', (e) => {
      e.preventDefault();
      state.users.role = document.getElementById('admin-user-role').value;
      state.users.search = document.getElementById('admin-user-search').value.trim();
      state.users.page = 1;
      loadUsers();
    });
    document.getElementById('admin-user-reset').addEventListener('click', () => {
      document.getElementById('admin-user-role').value = '';
      document.getElementById('admin-user-search').value = '';
      state.users.role = '';
      state.users.search = '';
      state.users.page = 1;
      loadUsers();
    });

    // Service Form
    document.getElementById('service-cancel-btn').addEventListener('click', () => {
      document.getElementById('service-form').reset();
      document.getElementById('service-id').value = '';
      document.getElementById('service-form-title').textContent = 'إضافة خدمة جديدة';
      document.getElementById('service-cancel-btn').style.display = 'none';
    });
    document.getElementById('service-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const id = document.getElementById('service-id').value;
      const body = {
        title: document.getElementById('service-title').value.trim(),
        description: document.getElementById('service-description').value.trim()
      };
      try {
        const res = await apiRequest(id ? `/api/الإدارة/الخدمات/${id}` : '/api/الإدارة/الخدمات', {
          method: id ? 'PUT' : 'POST',
          body
        });
        globalMessage(res.message, 'success');
        document.getElementById('service-cancel-btn').click();
        await loadServices();
      } catch (err) {
        globalMessage(err.message, 'error');
      }
    });

    // Work Step Form
    document.getElementById('step-cancel-btn').addEventListener('click', () => {
      document.getElementById('step-form').reset();
      document.getElementById('step-id').value = '';
      document.getElementById('step-form-title').textContent = 'إضافة خطوة عمل';
      document.getElementById('step-cancel-btn').style.display = 'none';
    });
    document.getElementById('step-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const id = document.getElementById('step-id').value;
      const body = {
        title: document.getElementById('step-title').value.trim(),
        order: Number(document.getElementById('step-order').value),
        description: document.getElementById('step-description').value.trim()
      };
      try {
        const res = await apiRequest(id ? `/api/الإدارة/خطوات-العمل/${id}` : '/api/الإدارة/خطوات-العمل', {
          method: id ? 'PUT' : 'POST',
          body
        });
        globalMessage(res.message, 'success');
        document.getElementById('step-cancel-btn').click();
        await loadWorkSteps();
      } catch (err) {
        globalMessage(err.message, 'error');
      }
    });

    // Department Form
    document.getElementById('dept-cancel-btn').addEventListener('click', () => {
      document.getElementById('dept-form').reset();
      document.getElementById('dept-id').value = '';
      document.getElementById('dept-form-title').textContent = 'إضافة قسم جديد';
      document.getElementById('dept-cancel-btn').style.display = 'none';
    });
    document.getElementById('dept-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const id = document.getElementById('dept-id').value;
      const body = {
        name: document.getElementById('dept-name').value.trim(),
        description: document.getElementById('dept-description').value.trim()
      };
      try {
        const res = await apiRequest(id ? `/api/الإدارة/الأقسام/${id}` : '/api/الإدارة/الأقسام', {
          method: id ? 'PUT' : 'POST',
          body
        });
        globalMessage(res.message, 'success');
        document.getElementById('dept-cancel-btn').click();
        await loadDepartments();
      } catch (err) {
        globalMessage(err.message, 'error');
      }
    });

    // Team Member Form
    document.getElementById('member-cancel-btn').addEventListener('click', () => {
      document.getElementById('member-form').reset();
      document.getElementById('member-id').value = '';
      document.getElementById('member-form-title').textContent = 'إضافة عضو فريق';
      document.getElementById('member-cancel-btn').style.display = 'none';
    });
    document.getElementById('member-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const id = document.getElementById('member-id').value;
      const body = {
        name: document.getElementById('member-name').value.trim(),
        position: document.getElementById('member-position').value.trim(),
        departmentId: document.getElementById('member-dept').value
      };
      try {
        const res = await apiRequest(id ? `/api/الإدارة/أعضاء-الفريق/${id}` : '/api/الإدارة/أعضاء-الفريق', {
          method: id ? 'PUT' : 'POST',
          body
        });
        globalMessage(res.message, 'success');
        document.getElementById('member-cancel-btn').click();
        await loadTeamMembers();
      } catch (err) {
        globalMessage(err.message, 'error');
      }
    });

    // Story Form
    document.getElementById('story-cancel-btn').addEventListener('click', () => {
      document.getElementById('story-form').reset();
      document.getElementById('story-id').value = '';
      document.getElementById('story-form-title').textContent = 'إضافة قصة نجاح';
      document.getElementById('story-cancel-btn').style.display = 'none';
    });
    document.getElementById('story-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const id = document.getElementById('story-id').value;
      const body = {
        title: document.getElementById('story-title').value.trim(),
        description: document.getElementById('story-description').value.trim()
      };
      try {
        const res = await apiRequest(id ? `/api/الإدارة/قصص-النجاح/${id}` : '/api/الإدارة/قصص-النجاح', {
          method: id ? 'PUT' : 'POST',
          body
        });
        globalMessage(res.message, 'success');
        document.getElementById('story-cancel-btn').click();
        await loadStories();
      } catch (err) {
        globalMessage(err.message, 'error');
      }
    });

    // Contact Settings
    document.getElementById('add-social-link-btn').addEventListener('click', () => appendSocialRow());
    document.getElementById('contact-settings-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const socialLinks = Array.from(document.querySelectorAll('#social-links-rows .social-row')).map(
        (row) => ({
          platform: row.querySelector('.social-platform').value.trim(),
          url: row.querySelector('.social-url').value.trim()
        })
      );

      try {
        const res = await apiRequest('/api/الإدارة/بيانات-التواصل', {
          method: 'PUT',
          body: {
            phoneNumbers: splitLines(document.getElementById('contact-phones').value),
            whatsappNumbers: splitLines(document.getElementById('contact-whatsapp').value),
            emailAddresses: splitLines(document.getElementById('contact-emails').value),
            socialLinks
          }
        });
        globalMessage(res.message, 'success');
      } catch (err) {
        globalMessage(err.message, 'error');
      }
    });

    // Admin Change Password
    document.getElementById('admin-password-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const alertEl = document.getElementById('admin-password-alert');
      const btn = document.getElementById('admin-password-btn');
      clearAlert(alertEl);

      const currentPassword = document.getElementById('current-password').value;
      const newPassword = document.getElementById('new-password').value;
      const confirmPassword = document.getElementById('confirm-new-password').value;

      if (newPassword !== confirmPassword) {
        showAlert(alertEl, 'كلمة المرور الجديدة وتأكيدها غير متطابقين', 'error');
        return;
      }

      btn.disabled = true;
      btn.textContent = 'جاري التحديث...';

      try {
        const res = await apiRequest('/api/الإدارة/تغيير-كلمة-المرور', {
          method: 'PATCH',
          body: { currentPassword, newPassword, confirmPassword }
        });
        showAlert(alertEl, res.message, 'success');
        e.target.reset();
        setTimeout(() => {
          window.location.href = '/auth/login.html?redirect=%2Fadmin%2Fdashboard.html';
        }, 1500);
      } catch (err) {
        showAlert(alertEl, err.message, 'error');
        btn.disabled = false;
        btn.textContent = 'تحديث كلمة المرور';
      }
    });

    // Initial Load
    await Promise.all([
      loadRequests(),
      loadUsers(),
      loadSiteContent(),
      loadServices(),
      loadWorkSteps(),
      loadDepartments(),
      loadTeamMembers(),
      loadStories(),
      loadContactSettings()
    ]);
  });
})();
