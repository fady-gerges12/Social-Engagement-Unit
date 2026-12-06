(function () {
  const { apiRequest, escapeHtml, formatDate, getStatusLabel, showAlert } = window.SEUApi;
  const { initLayout } = window.SEULayout;
  const { renderPagination } = window.SEUPagination;

  const state = {
    page: 1,
    limit: 10,
    status: ''
  };

  function buildEndpoint() {
    const params = new URLSearchParams();
    params.set('page', String(state.page));
    params.set('limit', String(state.limit));
    if (state.status) params.set('status', state.status);
    return `/api/طلبات-الاستشارة/طلباتي?${params.toString()}`;
  }

  async function openDetailsModal(id) {
    const modal = document.getElementById('client-detail-modal');
    const body = document.getElementById('client-modal-body');
    modal.classList.add('open');
    body.innerHTML = '<div class="loading-state">جاري تحميل التفاصيل...</div>';

    try {
      const res = await apiRequest(`/api/طلبات-الاستشارة/${id}`);
      const reqItem = res.data;
      const hasResponse = Boolean(reqItem.employeeResponse && reqItem.employeeResponse.trim());
      body.innerHTML = `
        <p><strong>اسم الشركة:</strong> ${escapeHtml(reqItem.companyName)}</p>
        <p><strong>مجال العمل:</strong> ${escapeHtml(reqItem.businessField)}</p>
        <p><strong>رقم الواتساب:</strong> <span class="ltr">${escapeHtml(reqItem.whatsappNumber)}</span></p>
        <p><strong>تاريخ التقديم:</strong> ${escapeHtml(formatDate(reqItem.createdAt))}</p>
        <p><strong>الحالة الحالية:</strong> <span class="badge badge-${escapeHtml(reqItem.status)}">${escapeHtml(getStatusLabel(reqItem.status))}</span></p>
        <p><strong>وصف المشكلة:</strong><br>${escapeHtml(reqItem.problemDescription)}</p>
        <div class="response-box ${hasResponse ? '' : 'pending-box'}">
          <strong>رد وحدة المشاركة المجتمعية:</strong>
          <p style="margin-bottom:0; margin-top:0.35rem;">
            ${
              hasResponse
                ? escapeHtml(reqItem.employeeResponse)
                : 'بانتظار مراجعة الفريق المختص والرد على طلبك.'
            }
          </p>
          ${
            hasResponse && reqItem.respondedBy
              ? `<small>بواسطة: ${escapeHtml(reqItem.respondedBy.name)}</small>`
              : ''
          }
        </div>
      `;
    } catch (err) {
      body.innerHTML = `<div class="alert alert-error">${escapeHtml(err.message)}</div>`;
    }
  }

  async function loadRequests() {
    const listEl = document.getElementById('client-requests-list');
    const paginationEl = document.getElementById('client-pagination');
    listEl.innerHTML = '<div class="loading-state">جاري تحميل الطلبات...</div>';

    try {
      const res = await apiRequest(buildEndpoint());
      const items = res.data || [];

      if (items.length === 0) {
        listEl.innerHTML =
          '<div class="empty-state">لا توجد طلبات استشارة مطابقة حاليًا. يمكنك تقديم طلب جديد من الزر أعلاه.</div>';
        renderPagination(paginationEl, res.pagination, () => {});
        return;
      }

      listEl.innerHTML = items
        .map((item) => {
          const hasResponse = Boolean(item.employeeResponse && item.employeeResponse.trim());
          return `
            <article class="card">
              <div class="section-header" style="margin-bottom:0.65rem;">
                <div>
                  <h3 style="margin-bottom:0.2rem;">${escapeHtml(item.companyName)}</h3>
                  <small style="color:var(--text-muted);">مجال العمل: ${escapeHtml(item.businessField)} | تاريخ التقديم: ${escapeHtml(formatDate(item.createdAt))}</small>
                </div>
                <span class="badge badge-${escapeHtml(item.status)}">${escapeHtml(getStatusLabel(item.status))}</span>
              </div>
              <p>${escapeHtml(item.problemDescription)}</p>
              <div class="response-box ${hasResponse ? '' : 'pending-box'}">
                <strong>${hasResponse ? 'رد الوحدة:' : 'حالة الرد:'}</strong>
                <p style="margin:0.3rem 0 0;">
                  ${
                    hasResponse
                      ? escapeHtml(item.employeeResponse)
                      : 'لم يتم إضافة رد حتى الآن، الطلب قيد المتابعة.'
                  }
                </p>
              </div>
              <div style="margin-top:0.85rem;">
                <button type="button" class="btn btn-outline btn-sm" data-detail-id="${escapeHtml(item._id)}">عرض التفاصيل الكاملة</button>
              </div>
            </article>
          `;
        })
        .join('');

      listEl.querySelectorAll('[data-detail-id]').forEach((btn) => {
        btn.addEventListener('click', () => openDetailsModal(btn.dataset.detailId));
      });

      renderPagination(paginationEl, res.pagination, (nextPage) => {
        state.page = nextPage;
        loadRequests();
      });
    } catch (err) {
      showAlert(document.getElementById('client-alert'), err.message, 'error');
      listEl.innerHTML = '';
    }
  }

  document.addEventListener('DOMContentLoaded', async () => {
    const user = await initLayout();
    if (!user || user.role !== 'client') {
      window.location.href = '/auth/login.html?redirect=%2Fclient%2Fdashboard.html';
      return;
    }

    const welcomeEl = document.getElementById('client-welcome');
    if (welcomeEl) {
      welcomeEl.textContent = `مرحبًا ${user.name} — يمكنك متابعة طلبات الاستشارة وردود الفريق من هنا.`;
    }

    const statusFilter = document.getElementById('client-status-filter');
    statusFilter.addEventListener('change', () => {
      state.status = statusFilter.value;
      state.page = 1;
      loadRequests();
    });

    const modal = document.getElementById('client-detail-modal');
    document.getElementById('close-client-modal').addEventListener('click', () => {
      modal.classList.remove('open');
    });
    modal.addEventListener('click', (e) => {
      if (e.target === modal) modal.classList.remove('open');
    });

    await loadRequests();
  });
})();
