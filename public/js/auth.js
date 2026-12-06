(function () {
  const { apiRequest, showAlert, clearAlert } = window.SEUApi;
  const { initLayout } = window.SEULayout;

  function getSafeRedirectParam() {
    const params = new URLSearchParams(window.location.search);
    const target = params.get('redirect');
    if (!target || !target.startsWith('/') || target.startsWith('//') || target.includes('\\')) {
      return null;
    }
    return target;
  }

  function redirectByRole(role, safeRedirect) {
    if (role === 'client') {
      window.location.href = safeRedirect || '/consultation.html';
      return;
    }
    if (role === 'employee') {
      window.location.href = '/employee/dashboard.html';
      return;
    }
    if (role === 'admin') {
      window.location.href = '/admin/dashboard.html';
      return;
    }
    window.location.href = '/index.html';
  }

  document.addEventListener('DOMContentLoaded', async () => {
    const user = await initLayout();
    const safeRedirect = getSafeRedirectParam();

    if (user && (document.getElementById('login-form') || document.getElementById('register-form'))) {
      redirectByRole(user.role, safeRedirect);
      return;
    }

    const loginForm = document.getElementById('login-form');
    if (loginForm) {
      const alertBox = document.getElementById('auth-alert');
      const submitBtn = document.getElementById('login-submit-btn');

      loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        clearAlert(alertBox);

        const email = document.getElementById('email').value.trim();
        const password = document.getElementById('password').value;

        submitBtn.disabled = true;
        submitBtn.textContent = 'جاري تسجيل الدخول...';

        try {
          const res = await apiRequest('/api/المستخدمون/دخول', {
            method: 'POST',
            body: { email, password }
          });
          redirectByRole(res.data.role, safeRedirect);
        } catch (err) {
          showAlert(alertBox, err.message, 'error');
          submitBtn.disabled = false;
          submitBtn.textContent = 'تسجيل الدخول';
        }
      });
    }

    const registerForm = document.getElementById('register-form');
    if (registerForm) {
      const alertBox = document.getElementById('auth-alert');
      const submitBtn = document.getElementById('register-submit-btn');

      registerForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        clearAlert(alertBox);

        const name = document.getElementById('name').value.trim();
        const email = document.getElementById('email').value.trim();
        const password = document.getElementById('password').value;
        const confirmPassword = document.getElementById('confirmPassword').value;

        if (password !== confirmPassword) {
          showAlert(alertBox, 'كلمتا المرور غير متطابقتين', 'error');
          return;
        }

        submitBtn.disabled = true;
        submitBtn.textContent = 'جاري إنشاء الحساب...';

        try {
          const res = await apiRequest('/api/المستخدمون/تسجيل', {
            method: 'POST',
            body: { name, email, password }
          });
          showAlert(
            alertBox,
            `${res.message}. سيتم توجيهك إلى صفحة تسجيل الدخول...`,
            'success'
          );
          registerForm.reset();
          setTimeout(() => {
            window.location.href = '/auth/login.html?redirect=%2Fconsultation.html';
          }, 1200);
        } catch (err) {
          showAlert(alertBox, err.message, 'error');
          submitBtn.disabled = false;
          submitBtn.textContent = 'إنشاء الحساب';
        }
      });
    }
  });
})();
