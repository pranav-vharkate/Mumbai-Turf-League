/* ==========================================================================
   MUMBAI TURF LEAGUE (MTL) - HOME PAGE SCRIPTS (home.js)
   Animated counter, dynamic upcoming tournament cards rendering
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  renderUpcomingTournamentsHome();
  initStatsCounter();
});

window.addEventListener('mtl-store-synced', () => {
  renderUpcomingTournamentsHome();
  initStatsCounter();
});

function renderUpcomingTournamentsHome() {
  const container = document.getElementById('home-tournaments-grid');
  if (!container) return;

  const tournaments = window.mtlStore.getTournaments();
  if (tournaments.length === 0) {
    container.innerHTML = `<div class="col-12 text-center text-muted">No upcoming tournaments available at the moment.</div>`;
    return;
  }

  container.innerHTML = tournaments.map((t, idx) => {
    const isFeatured = idx === 0;
    const cardClass = isFeatured ? 'mtl-card mtl-card-featured' : 'mtl-card';
    const badgeClass = t.status === 'Open' ? (isFeatured ? 'badge-featured' : 'badge-open') : 'badge-closed';
    const badgeText = t.status === 'Open' ? (isFeatured ? 'Featured Tournament' : 'Open Registration') : t.status;

    return `
      <div class="col-12 col-md-6 col-lg-4">
        <div class="${cardClass}">
          <div class="d-flex justify-content-between align-items-center mb-3">
            <span class="badge-mtl ${badgeClass}">${badgeText}</span>
            <div class="card-icon mb-0"><i class="bi bi-trophy-fill"></i></div>
          </div>
          <h3 class="card-title">${t.name}</h3>
          <p class="text-muted fs-6 mb-3">${t.description || ''}</p>
          <ul class="list-unstyled text-muted small mb-4">
            <li class="mb-2"><i class="bi bi-calendar-event text-success me-2"></i> ${t.dates}</li>
            <li class="mb-2"><i class="bi bi-geo-alt text-success me-2"></i> ${t.location}</li>
            <li class="mb-2"><i class="bi bi-people text-success me-2"></i> Max Teams: ${t.maxTeams}</li>
            <li class="mb-2"><i class="bi bi-cash-stack text-success me-2"></i> Entry: ${t.entryFee}</li>
            <li class="fw-bold text-white"><i class="bi bi-award text-warning me-2"></i> ${t.prizePool}</li>
          </ul>
          <a href="pages/contact.html?tournamentId=${t.id}" class="btn btn-mtl-primary w-100 justify-content-center">
            Register Team <i class="bi bi-arrow-right ms-1"></i>
          </a>
        </div>
      </div>
    `;
  }).join('');
}

function initStatsCounter() {
  const statsEl = document.getElementById('home-stats-section');
  if (!statsEl) return;

  const stats = window.mtlStore.getStats();
  const teamsCount = window.mtlStore.getTeams().filter(t => t.status === 'Approved').length || 24;

  const countUp = (el, target) => {
    let current = 0;
    const step = Math.max(1, Math.ceil(target / 40));
    const timer = setInterval(() => {
      current += step;
      if (current >= target) {
        current = target;
        clearInterval(timer);
      }
      el.textContent = current;
    }, 25);
  };

  let triggered = false;
  const observer = new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting && !triggered) {
      triggered = true;
      document.querySelectorAll('.stat-counter').forEach(el => {
        const target = parseInt(el.getAttribute('data-target')) || 0;
        countUp(el, target);
      });
    }
  }, { threshold: 0.3 });

  observer.observe(statsEl);
}

/* Published announcements (from Admin > Announcements) */
document.addEventListener('DOMContentLoaded', () => {
  const items = (window.mtlStore.getData().announcements || []).filter(a => a.status === 'Published').slice(0, 3);
  const anchor = document.getElementById('home-stats-section');
  if (!items.length || !anchor) return;
  anchor.insertAdjacentHTML('beforebegin', `<section class="section-pad"><div class="container"><h2 class="text-white mb-4"><i class="bi bi-megaphone text-success me-2"></i>Latest Announcements</h2><div class="row g-3">${items.map(a => `<div class="col-md-4"><div class="mtl-card"><span class="text-success small">${a.date}</span><h5 class="text-white mt-1">${a.title}</h5><p class="text-muted small mb-0">${a.description}</p></div></div>`).join('')}</div></div></section>`);
});
