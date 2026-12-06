(function () {
  const { apiRequest, showAlert, clearAlert } = window.SEUApi;
  const { initLayout } = window.SEULayout;

  document.addEventListener('DOMContentLoaded', async () => {
    const user = await initLayout();
    if (!user) {
      window.location.href = '/auth/login.html?redirect=%2Fconsultation.html';
      return;
    }

    const form = document.getElementById('consultation-form');
    const alertBox = document.getElementById('consultation-alert');
    const submitBtn = document.getElementById('consultation-submit-btn');
    let isSubmitting = false;

    if (!form) return;

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (isSubmitting) return;

      clearAlert(alertBox);

      const companyName = document.getElementById('companyName').value.trim();
      const businessField = document.getElementById('businessField').value.trim();
      const problemDescription = document.getElementById('problemDescription').value.trim();
      const whatsappNumber = document.getElementById('whatsappNumber').value.trim();

      isSubmitting = true;
      submitBtn.disabled = true;
      submitBtn.textContent = 'جاري إرسال الطلب...';

      try {
        const res = await apiRequest('/api/طلبات-الاستشارة', {
          method: 'POST',
          body: {
            companyName,
            businessField,
            problemDescription,
            whatsappNumber
          }
        });

        form.reset();
        alertBox.innerHTML = `
          <div class="alert alert-success">
            ${window.SEUApi.escapeHtml(res.message)} — يمكنك متابعة حالة الطلب والردود من
            <a href="/client/dashboard.html">لوحة تحكم العميل</a>.
          </div>
        `;
      } catch (err) {
        showAlert(alertBox, err.message, 'error');
      } finally {
        isSubmitting = false;
        submitBtn.disabled = false;
        submitBtn.textContent = 'إرسال طلب الاستشارة';
      }
    });
  });
})();
