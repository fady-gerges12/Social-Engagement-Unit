(function (global) {
  const { apiRequest, escapeHtml } = global.SEUApi;

  const PUBLIC_LINKS = [
    { href: '/index.html', label: 'الرئيسية' },
    { href: '/services.html', label: 'الخدمات' },
    { href: '/how-we-work.html', label: 'كيف نعمل' },
    { href: '/about.html', label: 'من نحن والفريق' },
    { href: '/success-stories.html', label: 'قصص النجاح' },
    { href: '/contact.html', label: 'تواصل معنا' }
  ];

  const ROLE_CONFIG = {
    client: {
      roleLabel: 'حساب عميل',
      accountHref: '/client/dashboard.html',
      triggerAriaLabel: 'قائمة حساب العميل'
    },
    employee: {
      roleLabel: 'حساب موظف',
      accountHref: '/employee/dashboard.html',
      triggerAriaLabel: 'قائمة حساب الموظف'
    },
    admin: {
      roleLabel: 'حساب مدير النظام',
      accountHref: '/admin/dashboard.html',
      triggerAriaLabel: 'قائمة حساب الإدارة'
    }
  };

  const ICONS = {
    menu: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>',
    close: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>',
    user: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>',
    chevron: '<svg class="profile-chevron" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>',
    account: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M15 8h2"/><path d="M15 12h2"/><path d="M7 16h10"/></svg>',
    logout: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>'
  };

  let outsideClickHandler = null;
  let globalKeydownHandler = null;

  async function fetchCurrentUser() {
    try {
      const res = await apiRequest('/api/المستخدمون/حالي');
      return res.data || null;
    } catch {
      return null;
    }
  }

  function getNavLinks(user, currentPath) {
    if (user && user.role === 'admin' && currentPath.startsWith('/admin')) {
      return [
        { href: '/admin/dashboard.html', label: 'لوحة الإدارة' },
        { href: '/employee/dashboard.html', label: 'لوحة الموظف' },
        { href: '/index.html', label: 'الموقع العام' },
        { href: '/services.html', label: 'الخدمات' },
        { href: '/success-stories.html', label: 'قصص النجاح' },
        { href: '/contact.html', label: 'تواصل معنا' }
      ];
    }

    if (
      user &&
      (user.role === 'employee' || user.role === 'admin') &&
      currentPath.startsWith('/employee')
    ) {
      const links = [];
      if (user.role === 'admin') {
        links.push({ href: '/admin/dashboard.html', label: 'لوحة الإدارة' });
      }
      links.push(
        { href: '/employee/dashboard.html', label: 'لوحة الموظف' },
        { href: '/index.html', label: 'الموقع العام' },
        { href: '/services.html', label: 'الخدمات' },
        { href: '/contact.html', label: 'تواصل معنا' }
      );
      return links;
    }

    return PUBLIC_LINKS;
  }

  function buildAuthActions(user, currentPath) {
    if (!user) {
      return `
        <a class="btn btn-outline btn-sm" href="/auth/login.html">تسجيل الدخول</a>
        <a class="btn btn-primary btn-sm" href="/auth/register.html">إنشاء حساب</a>
      `;
    }

    if (user.role === 'client') {
      return '<a class="btn btn-accent btn-sm" href="/consultation.html">اطلب استشارة</a>';
    }

    const onDashboard =
      currentPath.startsWith('/admin') || currentPath.startsWith('/employee');
    if (onDashboard) {
      return '';
    }

    if (user.role === 'employee') {
      return '<a class="btn btn-outline btn-sm" href="/employee/dashboard.html">لوحة الموظف</a>';
    }

    if (user.role === 'admin') {
      return `
        <a class="btn btn-outline btn-sm" href="/admin/dashboard.html">لوحة الإدارة</a>
        <a class="btn btn-outline btn-sm" href="/employee/dashboard.html">لوحة الموظف</a>
      `;
    }

    return '';
  }

  function buildProfileMenu(user) {
    if (!user) return '';
    const roleMeta = ROLE_CONFIG[user.role];
    if (!roleMeta) return '';

    return `
      <div class="profile-menu" id="profile-menu">
        <button
          type="button"
          class="profile-trigger"
          id="profile-menu-btn"
          aria-haspopup="true"
          aria-expanded="false"
          aria-controls="profile-dropdown"
          aria-label="${roleMeta.triggerAriaLabel}"
        >
          <span class="profile-avatar">${ICONS.user}</span>
          <span class="profile-name">${escapeHtml(user.name)}</span>
          ${ICONS.chevron}
        </button>

        <div class="profile-dropdown" id="profile-dropdown" role="menu" aria-labelledby="profile-menu-btn">
          <div class="profile-dropdown-header">
            <span class="profile-dropdown-name">${escapeHtml(user.name)}</span>
            <span class="profile-dropdown-role">${roleMeta.roleLabel}</span>
          </div>
          <a class="profile-dropdown-item" href="${roleMeta.accountHref}" role="menuitem">
            ${ICONS.account}
            <span>حسابي</span>
          </a>
          <button type="button" class="profile-dropdown-item danger" id="logout-btn" role="menuitem">
            ${ICONS.logout}
            <span>تسجيل الخروج</span>
          </button>
        </div>
      </div>
    `;
  }

  async function performLogout(button) {
    if (button) button.disabled = true;
    try {
      await apiRequest('/api/المستخدمون/خروج', { method: 'POST' });
    } catch {
      // Proceed with client redirect even if session already expired
    }
    window.location.href = '/auth/login.html';
  }

  function bindNavbarEvents() {
    const toggleBtn = document.getElementById('nav-toggle-btn');
    const navMenu = document.getElementById('nav-menu');
    const profileMenu = document.getElementById('profile-menu');
    const profileBtn = document.getElementById('profile-menu-btn');
    const profileDropdown = document.getElementById('profile-dropdown');

    function setMobileMenuOpen(isOpen) {
      if (!navMenu || !toggleBtn) return;
      navMenu.classList.toggle('open', isOpen);
      toggleBtn.setAttribute('aria-expanded', String(isOpen));
      toggleBtn.innerHTML = isOpen ? ICONS.close : ICONS.menu;
    }

    function setProfileDropdownOpen(isOpen) {
      if (!profileBtn || !profileDropdown) return;
      profileDropdown.classList.toggle('open', isOpen);
      profileBtn.setAttribute('aria-expanded', String(isOpen));
    }

    if (toggleBtn && navMenu) {
      toggleBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const nextState = !navMenu.classList.contains('open');
        setMobileMenuOpen(nextState);
        if (nextState) setProfileDropdownOpen(false);
      });

      navMenu.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', () => {
          setMobileMenuOpen(false);
        });
      });
    }

    if (profileBtn && profileDropdown && profileMenu) {
      const menuItems = Array.from(profileDropdown.querySelectorAll('[role="menuitem"]'));

      profileBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const nextState = !profileDropdown.classList.contains('open');
        setProfileDropdownOpen(nextState);
        if (nextState) setMobileMenuOpen(false);
      });

      profileBtn.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          setProfileDropdownOpen(true);
          if (menuItems[0]) menuItems[0].focus();
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          setProfileDropdownOpen(true);
          if (menuItems[menuItems.length - 1]) menuItems[menuItems.length - 1].focus();
        }
      });

      menuItems.forEach((item, index) => {
        item.addEventListener('click', () => {
          setProfileDropdownOpen(false);
        });

        item.addEventListener('keydown', (e) => {
          if (e.key === 'ArrowDown') {
            e.preventDefault();
            menuItems[(index + 1) % menuItems.length].focus();
          } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            menuItems[(index - 1 + menuItems.length) % menuItems.length].focus();
          } else if (e.key === 'Escape') {
            e.preventDefault();
            setProfileDropdownOpen(false);
            profileBtn.focus();
          } else if (e.key === 'Tab') {
            setProfileDropdownOpen(false);
          }
        });
      });
    }

    if (outsideClickHandler) {
      document.removeEventListener('click', outsideClickHandler);
    }
    outsideClickHandler = (e) => {
      if (profileMenu && !profileMenu.contains(e.target)) {
        setProfileDropdownOpen(false);
      }
      const header = document.getElementById('site-header');
      if (header && !header.contains(e.target)) {
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener('click', outsideClickHandler);

    if (globalKeydownHandler) {
      document.removeEventListener('keydown', globalKeydownHandler);
    }
    globalKeydownHandler = (e) => {
      if (e.key === 'Escape') {
        if (profileDropdown && profileDropdown.classList.contains('open')) {
          setProfileDropdownOpen(false);
          if (profileBtn) profileBtn.focus();
        }
        if (navMenu && navMenu.classList.contains('open')) {
          setMobileMenuOpen(false);
          if (toggleBtn) toggleBtn.focus();
        }
      }
    };
    document.addEventListener('keydown', globalKeydownHandler);

    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', () => performLogout(logoutBtn));
    }
  }

  function renderHeader(user) {
    const header = document.getElementById('site-header');
    if (!header) return;

    const currentPath = window.location.pathname === '/' ? '/index.html' : window.location.pathname;
    const navLinks = getNavLinks(user, currentPath);
    const linksHtml = navLinks
      .map((item) => {
        const isActive = currentPath === item.href ? 'active' : '';
        return `<li><a class="${isActive}" href="${item.href}">${item.label}</a></li>`;
      })
      .join('');

    const profileMenuHtml = buildProfileMenu(user);

    header.className = 'site-header';
    header.innerHTML = `
      <div class="container navbar">
        <a class="brand" href="/index.html">
          <span class="brand-mark">و</span>
          <span class="brand-text">وحدة المشاركة المجتمعية</span>
        </a>

        <div class="nav-menu" id="nav-menu">
          <ul class="nav-links">${linksHtml}</ul>
          <div class="nav-actions" id="nav-actions">${buildAuthActions(user, currentPath)}</div>
        </div>

        <div class="navbar-end ${profileMenuHtml ? 'has-profile' : ''}">
          ${profileMenuHtml}
          <button
            type="button"
            class="nav-toggle"
            id="nav-toggle-btn"
            aria-label="فتح قائمة التنقل"
            aria-expanded="false"
            aria-controls="nav-menu"
          >${ICONS.menu}</button>
        </div>
      </div>
    `;

    bindNavbarEvents();
  }

  function renderFooter() {
    const footer = document.getElementById('site-footer');
    if (!footer) return;
    const year = new Date().getFullYear();
    footer.className = 'site-footer';
    footer.innerHTML = `
      <div class="container footer-inner">
        <div>وحدة المشاركة المجتمعية – منصة الاستشارات للشركات الصغيرة © ${year}</div>
        <div class="footer-links">
          <a href="/services.html">الخدمات</a>
          <a href="/how-we-work.html">كيف نعمل</a>
          <a href="/about.html">عن الوحدة</a>
          <a href="/contact.html">تواصل معنا</a>
        </div>
      </div>
    `;
  }

  async function initLayout() {
    renderFooter();
    const user = await fetchCurrentUser();
    renderHeader(user);
    return user;
  }

  global.SEULayout = {
    initLayout,
    fetchCurrentUser
  };
})(window);
