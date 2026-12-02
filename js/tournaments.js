/* ==========================================================================
   MUMBAI TURF LEAGUE (MTL) - TOURNAMENTS SCRIPTS (tournaments.js)
   Renders upcoming tournaments, dynamic fixtures schedule, rules, points system
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  renderTournamentsList();
  renderFixturesSchedule();
  initFixtureFilters();
});

window.addEventListener('mtl-store-synced', () => {
  renderTournamentsList();
  renderFixturesSchedule();
});

function renderTournamentsList() {
  const container = document.getElementById('tournaments-list-container');
  if (!container) return;

  const tournaments = window.mtlStore.getTournaments();
  if (tournaments.length === 0) {
    container.innerHTML = `<div class="text-center text-muted py-5">No tournaments found.</div>`;
    return;
  }

  container.innerHTML = tournaments.map(t => `
    <div class="col-12 col-lg-6 mb-4">
      <div class="mtl-card">
        <div class="d-flex justify-content-between align-items-center mb-3">
          <span class="badge-mtl ${t.status === 'Open' ? 'badge-open' : 'badge-closed'}">${t.status}</span>
          <span class="text-muted small"><i class="bi bi-diagram-3 me-1"></i> Format: ${t.format}</span>
        </div>
        <h3 class="card-title text-success">${t.name}</h3>
        <p class="text-muted mb-3">${t.description || ''}</p>
        
        <div class="row g-3 mb-4">
          <div class="col-6">
            <div class="p-3 rounded bg-dark border border-secondary border-opacity-25">
              <span class="text-muted d-block small">DATES</span>
              <strong class="text-white">${t.dates}</strong>
            </div>
          </div>
          <div class="col-6">
            <div class="p-3 rounded bg-dark border border-secondary border-opacity-25">
              <span class="text-muted d-block small">VENUE</span>
              <strong class="text-white">${t.location}</strong>
            </div>
          </div>
          <div class="col-6">
            <div class="p-3 rounded bg-dark border border-secondary border-opacity-25">
              <span class="text-muted d-block small">ENTRY FEE</span>
              <strong class="text-white">${t.entryFee}</strong>
            </div>
          </div>
          <div class="col-6">
            <div class="p-3 rounded bg-dark border border-secondary border-opacity-25">
              <span class="text-muted d-block small">PRIZE POOL</span>
              <strong class="text-warning">${t.prizePool}</strong>
            </div>
          </div>
        </div>

        <div class="d-flex gap-2">
          ${t.status === 'Open' ? `
            <a href="contact.html?tournamentId=${t.id}" class="btn btn-mtl-primary flex-grow-1 justify-content-center">
              Register Team <i class="bi bi-pencil-fill ms-1"></i>
            </a>
          ` : `
            <button class="btn btn-mtl-outline flex-grow-1 justify-content-center" disabled>Registrations Closed</button>
          `}
          <button onclick="downloadRulebookPDF()" class="btn btn-mtl-outline" title="Download Rulebook">
            <i class="bi bi-file-earmark-pdf"></i>
          </button>
        </div>
      </div>
    </div>
  `).join('');
}

function renderFixturesSchedule(filterStatus = 'ALL') {
  const container = document.getElementById('fixtures-container');
  if (!container) return;

  const fixtures = window.mtlStore.getFixtures();
  const tournaments = window.mtlStore.getTournaments();
  let filtered = fixtures;
  if (filterStatus !== 'ALL') {
    filtered = fixtures.filter(f => f.status.toUpperCase() === filterStatus.toUpperCase());
  }

  if (filtered.length === 0) {
    container.innerHTML = `<div class="text-center text-muted py-5">No fixtures found for selected filter.</div>`;
    return;
  }

  container.innerHTML = filtered.map(f => {
    const tour = tournaments.find(t => t.id === f.tournamentId);
    const tourName = tour ? tour.name : '';
    return `
    <div class="fixture-card">
      <div class="row align-items-center text-center text-md-start g-3">
        <div class="col-12 col-md-3">
          <span class="badge-mtl ${f.status === 'Finished' ? 'badge-closed' : f.status === 'Live' ? 'badge-open' : 'badge-soon'} mb-1">
            ${f.status}
          </span>
          ${tourName ? `<div class="text-success small fw-bold">${tourName}</div>` : ''}
          <div class="fw-bold text-white small">${f.roundName || f.format}</div>
          <div class="text-muted small"><i class="bi bi-calendar3 me-1"></i>${f.date} | ${f.time}</div>
        </div>
        
        <div class="col-12 col-md-6">
          <div class="d-flex align-items-center justify-content-center justify-content-md-around gap-3">
            <div class="team-badge-box">
              <div class="team-logo-sm">${f.team1.charAt(0)}</div>
              <span>${f.team1}</span>
            </div>
            
            <div class="score-badge">${f.status === 'Finished' || f.status === 'Live' ? `${f.score1} - ${f.score2}` : 'VS'}</div>
            
            <div class="team-badge-box">
              <span>${f.team2}</span>
              <div class="team-logo-sm">${f.team2.charAt(0)}</div>
            </div>
          </div>
        </div>

        <div class="col-12 col-md-3 text-center text-md-end">
          <div class="text-muted small"><i class="bi bi-geo-alt me-1"></i>${f.venue}</div>
        </div>
      </div>
    </div>
  `;
  }).join('');
}

function initFixtureFilters() {
  const filterBtns = document.querySelectorAll('.fixture-filter-btn');
  filterBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      filterBtns.forEach(b => b.classList.remove('active', 'btn-mtl-primary'));
      filterBtns.forEach(b => b.classList.add('btn-mtl-outline'));
      e.target.classList.remove('btn-mtl-outline');
      e.target.classList.add('active', 'btn-mtl-primary');
      
      const filter = e.target.getAttribute('data-filter');
      renderFixturesSchedule(filter);
    });
  });
}
