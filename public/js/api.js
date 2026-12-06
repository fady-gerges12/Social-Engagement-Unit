(function (global) {
  async function apiRequest(endpoint, options = {}) {
    const url = encodeURI(endpoint);
    const config = {
      method: options.method || 'GET',
      credentials: 'same-origin',
      headers: {
        ...(options.body ? { 'Content-Type': 'application/json' } : {}),
        ...(options.headers || {})
      },
      ...(options.body ? { body: JSON.stringify(options.body) } : {})
    };

    const response = await fetch(url, config);
    let payload = null;
    try {
      payload = await response.json();
    } catch {
      payload = null;
    }

    if (!response.ok || (payload && payload.success === false)) {
      const error = new Error(
        (payload && payload.message) || 'تعذر إتمام الطلب، يرجى المحاولة لاحقًا'
      );
      error.status = response.status;
      error.payload = payload;
      throw error;
    }

    return payload;
  }

  function escapeHtml(value) {
    if (value === null || value === undefined) return '';
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatDate(dateString) {
    if (!dateString) return '-';
    const date = new Date(dateString);
    if (Number.isNaN(date.getTime())) return '-';
    return date.toLocaleDateString('ar-EG', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  const STATUS_LABELS = {
    pending: 'قيد الانتظار',
    in_progress: 'قيد المعالجة',
    replied: 'تم الرد',
    closed: 'مغلق'
  };

  const ROLE_LABELS = {
    client: 'عميل',
    employee: 'موظف',
    admin: 'مدير النظام'
  };

  function getStatusLabel(status) {
    return STATUS_LABELS[status] || status;
  }

  function getRoleLabel(role) {
    return ROLE_LABELS[role] || role;
  }

  function showAlert(container, message, type = 'error') {
    if (!container) return;
    container.innerHTML = `<div class="alert alert-${escapeHtml(type)}">${escapeHtml(message)}</div>`;
  }

  function clearAlert(container) {
    if (!container) return;
    container.innerHTML = '';
  }

  global.SEUApi = {
    apiRequest,
    escapeHtml,
    formatDate,
    getStatusLabel,
    getRoleLabel,
    showAlert,
    clearAlert
  };
})(window);
