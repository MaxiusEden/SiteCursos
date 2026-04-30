// js/toast.js

export function showToast(message, type = 'success') {
    // type: 'success' | 'error' | 'warning' | 'info'
    const container = document.getElementById('toast-container');
    if (!container) return; // fail silenty if missing context

    const toastId = 'toast-' + Math.random().toString(36).substr(2, 9);
    
    let bgClass = 'bg-primary';
    let iconClass = 'bi-info-circle';
    
    switch(type) {
        case 'success': bgClass = 'bg-success'; iconClass = 'bi-check-circle'; break;
        case 'error': bgClass = 'bg-danger'; iconClass = 'bi-exclamation-octagon'; break;
        case 'warning': bgClass = 'bg-warning text-dark'; iconClass = 'bi-exclamation-triangle'; break;
        case 'certificate': bgClass = 'bg-dark border border-warning text-warning'; iconClass = 'bi-trophy-fill'; break;
    }

    const toastHtml = `
        <div id="${toastId}" class="toast align-items-center ${bgClass} text-white border-0 mb-2" role="alert" aria-live="assertive" aria-atomic="true">
            <div class="d-flex">
                <div class="toast-body d-flex align-items-center gap-2">
                    <i class="bi ${iconClass} fs-5"></i>
                    <strong class="mx-1">${message}</strong>
                </div>
                <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Close"></button>
            </div>
        </div>
    `;

    container.insertAdjacentHTML('beforeend', toastHtml);

    const toastEl = document.getElementById(toastId);
    const bsToast = new bootstrap.Toast(toastEl, { autohide: true, delay: 4000 });
    bsToast.show();

    // Limpar o DOM apos fechar
    toastEl.addEventListener('hidden.bs.toast', () => {
        toastEl.remove();
    });
}
