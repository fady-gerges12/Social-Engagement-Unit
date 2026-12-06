(function (global) {
  function renderPagination(container, pagination, onPageChange) {
    if (!container) return;

    if (!pagination || pagination.totalItems === 0 || pagination.totalPages <= 1) {
      if (pagination && pagination.totalItems > 0) {
        container.innerHTML = `
          <div class="pagination-bar">
            <span class="pagination-info">الصفحة ${pagination.currentPage} من ${pagination.totalPages} (إجمالي ${pagination.totalItems})</span>
          </div>
        `;
      } else {
        container.innerHTML = '';
      }
      return;
    }

    container.innerHTML = `
      <div class="pagination-bar">
        <span class="pagination-info">
          الصفحة ${pagination.currentPage} من ${pagination.totalPages} (إجمالي ${pagination.totalItems} عنصر)
        </span>
        <div class="pagination-controls">
          <button
            type="button"
            class="btn btn-outline btn-sm"
            data-page-action="prev"
            ${pagination.hasPreviousPage ? '' : 'disabled'}
          >السابق</button>
          <button
            type="button"
            class="btn btn-outline btn-sm"
            data-page-action="next"
            ${pagination.hasNextPage ? '' : 'disabled'}
          >التالي</button>
        </div>
      </div>
    `;

    const prevBtn = container.querySelector('[data-page-action="prev"]');
    const nextBtn = container.querySelector('[data-page-action="next"]');

    if (prevBtn && pagination.hasPreviousPage) {
      prevBtn.addEventListener('click', () => onPageChange(pagination.currentPage - 1));
    }
    if (nextBtn && pagination.hasNextPage) {
      nextBtn.addEventListener('click', () => onPageChange(pagination.currentPage + 1));
    }
  }

  global.SEUPagination = {
    renderPagination
  };
})(window);
