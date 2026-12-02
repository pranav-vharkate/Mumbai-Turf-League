/* ==========================================================================
   MUMBAI TURF LEAGUE (MTL) - MAIN SCRIPTS (main.js)
   Navbar toggle, glass scroll effects, toast notifications, helper functions
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  initNavbarScroll();
  highlightActiveNavLink();
  initToastContainer();
});

function initNavbarScroll() {
  const nav = document.querySelector('.navbar-custom');
  if (!nav) return;
  window.addEventListener('scroll', () => {
    if (window.scrollY > 40) {
      nav.classList.add('scrolled');
    } else {
      nav.classList.remove('scrolled');
    }
  });
}

function highlightActiveNavLink() {
  const currentPath = window.location.pathname.split('/').pop() || 'index.html';
  const navLinks = document.querySelectorAll('.nav-link');
  navLinks.forEach(link => {
    const href = link.getAttribute('href');
    if (href === currentPath || (currentPath === '' && href === 'index.html')) {
      link.classList.add('active');
    }
  });
}

function initToastContainer() {
  if (!document.getElementById('mtl-toast-container')) {
    const container = document.createElement('div');
    container.id = 'mtl-toast-container';
    container.style.cssText = `
      position: fixed;
      bottom: 24px;
      left: 24px;
      z-index: 9999;
      display: flex;
      flex-direction: column;
      gap: 10px;
    `;
    document.body.appendChild(container);
  }
}

window.showMTLToast = function (message, type = 'success') {
  initToastContainer();
  const container = document.getElementById('mtl-toast-container');
  
  const toast = document.createElement('div');
  const bg = type === 'success' ? '#00E676' : type === 'danger' ? '#FF5252' : '#FFD700';
  const color = '#000';
  const icon = type === 'success' ? 'bi-check-circle-fill' : 'bi-info-circle-fill';
  
  toast.style.cssText = `
    background: ${bg};
    color: ${color};
    padding: 14px 22px;
    border-radius: 10px;
    font-weight: 700;
    font-size: 0.95rem;
    box-shadow: 0 8px 25px rgba(0,0,0,0.5);
    display: flex;
    align-items: center;
    gap: 10px;
    transform: translateY(20px);
    opacity: 0;
    transition: all 0.3s cubic-bezier(0.25, 0.8, 0.25, 1);
  `;
  
  toast.innerHTML = `<i class="bi ${icon} fs-5"></i> <span>${message}</span>`;
  container.appendChild(toast);
  
  setTimeout(() => {
    toast.style.transform = 'translateY(0)';
    toast.style.opacity = '1';
  }, 10);
  
  setTimeout(() => {
    toast.style.transform = 'translateY(20px)';
    toast.style.opacity = '0';
    setTimeout(() => toast.remove(), 300);
  }, 4000);
};

window.downloadRulebookPDF = function() {
  window.showMTLToast('Downloading official MTL Rulebook PDF...', 'info');
  
  const pdfContent = `
MUMBAI TURF LEAGUE (MTL) - OFFICIAL RULEBOOK & CODE OF CONDUCT (2026)
----------------------------------------------------------------------
1. MATCH FORMAT & DURATION:
   - 5-a-side matches: 15 mins per half (30 mins total) with 5 min break.
   - 7-a-side matches: 20 mins per half (40 mins total).
   - Rolling substitutions allowed.

2. POINTS SYSTEM:
   - Win: 3 Points | Draw: 1 Point | Loss: 0 Points
   - Tie-breakers: Goal Difference -> Goals For -> Head to Head -> Penalty Shootout.

3. SQUAD REGULATIONS:
   - Maximum 10 players registered per squad (5-a-side).
   - All players must bring valid Govt ID card before Match 1.

4. DISCIPLINARY ACTIONS:
   - Yellow Card: Caution.
   - Red Card: Ejection from current match & automatic 1-match suspension.
   - Referee decision is final and binding on all participating teams.
  `;
  
  const blob = new Blob([pdfContent], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'MTL_Official_Rulebook_2026.txt';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};

// Discrete Admin Portal Access: Ctrl + Shift + A
document.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.shiftKey && (e.key === 'A' || e.key === 'a')) {
    e.preventDefault();
    const inPages = window.location.pathname.includes('/pages/');
    window.location.href = inPages ? 'admin.html' : 'pages/admin.html';
  }
});
