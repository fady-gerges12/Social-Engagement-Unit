(function () {
  const { apiRequest, escapeHtml, formatDate, getStatusLabel, showAlert, clearAlert } = window.SEUApi;
  const { initLayout } = window.SEULayout;
  const { renderPagination } = window.SEUPagination;

  const state = {
    page: 1,
    limit: 10,
    status: '',
    search: '',
    activeRequestId: null
  };

  function buildEndpoint() {
    const params = new URLSearchParams();
    params.set('page', String(state.page));
    params.set('limit', String(state.limit));
    if (state.status) params.set('status', state.status);
    if (state.search) params.set('search', state.search);
    return `/api/الموظفون/الطلبات?${params.toString()}`;
  }

  async function openRequestModal(id) {
    state.activeRequestId = id;
    const modal = document.getElementById('employee-modal');
    const detailsEl = document.getElementById('emp-modal-details');
    const modalAlert = document.getElementById('emp-modal-alert');
    clearAlert(modalAlert);

    modal.classList.add('open');
    detailsEl.innerHTML = '<div class="loading-state">جاري جلب تفاصيل الطلب...</div>';

    try {
      const res = await apiRequest(`/api/الموظفون/الطلبات/${id}`);
      const item = res.data;
      const clientInfo = item.clientId
        ? `${escapeHtml(item.clientId.name)} (<span class="ltr">${escapeHtml(item.clientId.email)}</span>)`
        : 'غير متوفر';

      detailsEl.innerHTML = `
        <p><strong>الشركة:</strong> ${escapeHtml(item.companyName)}</p>
        <p><strong>مجال العمل:</strong> ${escapeHtml(item.businessField)}</p>
        <p><strong>العميل:</strong> ${clientInfo}</p>
        <p><strong>رقم الواتساب:</strong> <span class="ltr">${escapeHtml(item.whatsappNumber)}</span></p>
        <p><strong>تاريخ التقديم:</strong> ${escapeHtml(formatDate(item.createdAt))}</p>
        <p><strong>وصف المشكلة:</strong><br>${escapeHtml(item.problemDescription)}</p>
        ${
          item.respondedBy
            ? `<p><small>آخر رد مسجل بواسطة: ${escapeHtml(item.respondedBy.name)}</small></p>`
            : ''
        }
      `;

      document.getElementById('emp-modal-status').value = item.status;
      document.getElementById('emp-modal-response').value = item.employeeResponse || '';
    } catch (err) {
      detailsEl.innerHTML = '';
      showAlert(modalAlert, err.message, 'error');
    }
  }

  async function loadRequests() {
    const container = document.getElementById('employee-requests-container');
    const paginationEl = document.getElementById('employee-pagination');
    clearAlert(document.getElementById('employee-alert'));
    container.innerHTML = '<div class="loading-state">جاري تحميل طلبات الاستشارة...</div>';

    try {
      const res = await apiRequest(buildEndpoint());
      const items = res.data || [];

      if (items.length === 0) {
        container.innerHTML = '<div class="empty-state">لا توجد طلبات مطابقة حاليًا.</div>';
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
                  <td>
                    <button type="button" class="btn btn-primary btn-sm" data-open-id="${escapeHtml(item._id)}">عرض ومعالجة</button>
                  </td>
                </tr>
              `
                )
                .join('')}
            </tbody>
          </table>
        </div>
      `;

      container.querySelectorAll('[data-open-id]').forEach((btn) => {
        btn.addEventListener('click', () => openRequestModal(btn.dataset.openId));
      });

      renderPagination(paginationEl, res.pagination, (nextPage) => {
        state.page = nextPage;
        loadRequests();
      });
    } catch (err) {
      container.innerHTML = '';
      showAlert(document.getElementById('employee-alert'), err.message, 'error');
    }
  }

  document.addEventListener('DOMContentLoaded', async () => {
    const user = await initLayout();
    if (!user || (user.role !== 'employee' && user.role !== 'admin')) {
      window.location.href = '/auth/login.html?redirect=%2Femployee%2Fdashboard.html';
      return;
    }

    const filterForm = document.getElementById('employee-filter-form');
    const statusSelect = document.getElementById('emp-status-filter');
    const searchInput = document.getElementById('emp-search-input');

    filterForm.addEventListener('submit', (e) => {
      e.preventDefault();
      state.status = statusSelect.value;
      state.search = searchInput.value.trim();
      state.page = 1;
      loadRequests();
    });

    document.getElementById('emp-reset-btn').addEventListener('click', () => {
      statusSelect.value = '';
      searchInput.value = '';
      state.status = '';
      state.search = '';
      state.page = 1;
      loadRequests();
    });

    const modal = document.getElementById('employee-modal');
    document.getElementById('close-emp-modal').addEventListener('click', () => {
      modal.classList.remove('open');
    });
    modal.addEventListener('click', (e) => {
      if (e.target === modal) modal.classList.remove('open');
    });

    document.getElementById('emp-status-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!state.activeRequestId) return;
      const modalAlert = document.getElementById('emp-modal-alert');
      const saveBtn = document.getElementById('emp-save-status-btn');
      const status = document.getElementById('emp-modal-status').value;

      saveBtn.disabled = true;
      try {
        const res = await apiRequest(`/api/الموظفون/الطلبات/${state.activeRequestId}/الحالة`, {
          method: 'PATCH',
          body: { status }
        });
        showAlert(modalAlert, res.message, 'success');
        await loadRequests();
      } catch (err) {
        showAlert(modalAlert, err.message, 'error');
      } finally {
        saveBtn.disabled = false;
      }
    });

    document.getElementById('emp-response-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!state.activeRequestId) return;
      const modalAlert = document.getElementById('emp-modal-alert');
      const saveBtn = document.getElementById('emp-save-response-btn');
      const employeeResponse = document.getElementById('emp-modal-response').value.trim();

      saveBtn.disabled = true;
      try {
        const res = await apiRequest(`/api/الموظفون/الطلبات/${state.activeRequestId}/الرد`, {
          method: 'PUT',
          body: { employeeResponse }
        });
        showAlert(modalAlert, res.message, 'success');
        await loadRequests();
      } catch (err) {
        showAlert(modalAlert, err.message, 'error');
      } finally {
        saveBtn.disabled = false;
      }
    });

    await loadRequests();
  });
})();
