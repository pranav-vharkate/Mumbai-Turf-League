/* ==========================================================================
   MUMBAI TURF LEAGUE (MTL) - TEAMS & PLAYERS SCRIPTS (teams.js)
   Display teams, player positions, squad rosters, search filter
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  renderTeamsGrid();
  initTeamSearch();
});

window.addEventListener('mtl-store-synced', () => {
  renderTeamsGrid();
});

function renderTeamsGrid(searchQuery = '') {
  const container = document.getElementById('teams-grid-container');
  if (!container) return;

  const teams = window.mtlStore.getTeams().filter(t => t.status === 'Approved');
  
  let filtered = teams;
  if (searchQuery.trim() !== '') {
    const q = searchQuery.toLowerCase();
    filtered = teams.filter(t => t.teamName.toLowerCase().includes(q) || t.captainName.toLowerCase().includes(q));
  }

  if (filtered.length === 0) {
    container.innerHTML = `<div class="col-12 text-center text-muted py-5">No teams found matching "${searchQuery}".</div>`;
    return;
  }

  container.innerHTML = filtered.map(t => {
    const playersCount = t.players ? t.players.length : 0;
    return `
      <div class="col-12 col-md-6 col-lg-4 mb-4">
        <div class="mtl-card">
          <div class="d-flex align-items-center gap-3 mb-3">
            <div class="team-logo-sm fs-4" style="width:50px; height:50px;">${t.teamName.charAt(0)}</div>
            <div>
              <h3 class="card-title mb-0">${t.teamName}</h3>
              <span class="text-success small"><i class="bi bi-patch-check-fill me-1"></i>Official MTL Squad</span>
            </div>
          </div>

          <div class="p-3 rounded bg-dark border border-secondary border-opacity-25 mb-3">
            <div class="d-flex justify-content-between mb-2">
              <span class="text-muted small">CAPTAIN:</span>
              <strong class="text-white">${t.captainName}</strong>
            </div>
            <div class="d-flex justify-content-between mb-2">
              <span class="text-muted small">INSTAGRAM:</span>
              <span class="text-info small">${t.instaHandle || 'N/A'}</span>
            </div>
            <div class="d-flex justify-content-between">
              <span class="text-muted small">SQUAD SIZE:</span>
              <span class="badge bg-secondary">${playersCount} Players</span>
            </div>
          </div>

          <button onclick="viewSquadModal('${t.id}')" class="btn btn-mtl-outline w-100 justify-content-center">
            <i class="bi bi-people-fill me-1"></i> View Full Squad
          </button>
        </div>
      </div>
    `;
  }).join('');
}

function initTeamSearch() {
  const input = document.getElementById('team-search-input');
  if (input) {
    input.addEventListener('input', (e) => {
      renderTeamsGrid(e.target.value);
    });
  }
}

window.viewSquadModal = function(teamId) {
  const team = window.mtlStore.getTeams().find(t => t.id === teamId);
  if (!team) return;

  const modalTitle = document.getElementById('squadModalTitle');
  const modalBody = document.getElementById('squadModalBody');

  if (modalTitle) modalTitle.textContent = `${team.teamName} - Squad Roster`;
  if (modalBody) {
    modalBody.innerHTML = `
      <div class="mb-3">
        <span class="text-muted">Captain:</span> <strong>${team.captainName}</strong> (${team.captainPhone || 'N/A'})
      </div>
      <div class="table-responsive">
        <table class="table table-dark table-hover align-middle">
          <thead>
            <tr>
              <th>#</th>
              <th>Player Name</th>
              <th>Position</th>
              <th>Role</th>
            </tr>
          </thead>
          <tbody>
            ${(team.players || []).map((p, idx) => `
              <tr>
                <td><span class="badge bg-secondary">#${p.jersey || (idx + 1)}</span></td>
                <td class="fw-bold">${p.name}</td>
                <td><span class="badge bg-success bg-opacity-25 text-success">${p.position}</span></td>
                <td>${p.isCaptain ? '<span class="badge bg-warning text-dark">Captain (C)</span>' : 'Player'}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;
  }

  const bsModal = new bootstrap.Modal(document.getElementById('squadModal'));
  bsModal.show();
};
