/* ==========================================================================
   MUMBAI TURF LEAGUE (MTL) — ADMIN PANEL JAVASCRIPT (admin.js)
   Fixed: Auth flow, tab switching, CRUD, Fixture Generator, Toast system
   ========================================================================== */

'use strict';

// ─── TOAST UTILITY (self-contained, no dependency on main.js) ───────────────
function adminToast(message, type = 'success') {
  let container = document.getElementById('mtl-toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'mtl-toast-container';
    document.body.appendChild(container);
  }

  const icons = { success: 'bi-check-circle-fill', danger: 'bi-x-circle-fill', info: 'bi-info-circle-fill', warning: 'bi-exclamation-triangle-fill' };
  const toast = document.createElement('div');
  toast.className = `mtl-toast ${type}`;
  toast.innerHTML = `<i class="bi ${icons[type] || icons.info}"></i><span>${message}</span>`;
  container.appendChild(toast);

  // Animate in
  requestAnimationFrame(() => {
    requestAnimationFrame(() => toast.classList.add('show'));
  });

  // Animate out & remove
  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 350);
  }, 3500);
}

// Also expose globally so main.js calls don't break
window.showMTLToast = adminToast;


// ─── BOOT: Run after DOM is ready ───────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  initAdminAuth();
});


// ─── AUTH ────────────────────────────────────────────────────────────────────
function initAdminAuth() {
  const overlay     = document.getElementById('admin-login-overlay');
  const mainContent = document.getElementById('admin-main-content');
  const loginForm   = document.getElementById('admin-login-form');
  const passwordInput = document.getElementById('admin-password-input');

  function showDashboard() {
    overlay.style.display = 'none';
    mainContent.style.display = 'block';
    bootDashboard(); // Render everything now that we're logged in
  }

  function showLogin() {
    overlay.style.display = 'flex';
    mainContent.style.display = 'none';
  }

  // Check session
  if (sessionStorage.getItem('MTL_ADMIN_AUTH') === 'true') {
    showDashboard();
  } else {
    showLogin();
  }

  // Login form submit (only attach once)
  if (loginForm && !loginForm.dataset.listenerAttached) {
    loginForm.dataset.listenerAttached = 'true';
    loginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const pass = passwordInput.value.trim();
      if (pass === 'admin123' || pass === 'admin') {
        sessionStorage.setItem('MTL_ADMIN_AUTH', 'true');
        adminToast('Welcome back, Admin!', 'success');
        showDashboard();
      } else {
        passwordInput.classList.add('border-danger');
        adminToast('Incorrect password. Try "admin123"', 'danger');
        setTimeout(() => passwordInput.classList.remove('border-danger'), 1500);
      }
    });
  }
}

// Logout — exposed globally so onclick="adminLogout()" works
window.adminLogout = function () {
  sessionStorage.removeItem('MTL_ADMIN_AUTH');
  document.getElementById('admin-main-content').style.display = 'none';
  document.getElementById('admin-login-overlay').style.display = 'flex';
  document.getElementById('admin-password-input').value = '';
  adminToast('Logged out successfully.', 'info');
};


// ─── BOOT DASHBOARD (called once after login) ────────────────────────────────
function bootDashboard() {
  initAdminTabs();
  renderMetrics();
  renderTournamentsTab();
  renderTeamsTab();
  renderFixturesTab();
  populateTournamentDropdown();
  initFormListeners();
}


// ─── TAB SWITCHING ───────────────────────────────────────────────────────────
function initAdminTabs() {
  const navItems = document.querySelectorAll('.admin-nav-item[data-tab]');
  const panes    = document.querySelectorAll('.admin-tab-pane');

  // Hide all, show first
  panes.forEach((p, i) => { p.style.display = i === 0 ? 'block' : 'none'; });

  navItems.forEach(item => {
    // Avoid duplicate listeners by cloning
    const fresh = item.cloneNode(true);
    item.parentNode.replaceChild(fresh, item);
    fresh.addEventListener('click', () => {
      document.querySelectorAll('.admin-nav-item[data-tab]').forEach(n => n.classList.remove('active'));
      fresh.classList.add('active');
      const target = fresh.getAttribute('data-tab');
      document.querySelectorAll('.admin-tab-pane').forEach(p => {
        p.style.display = p.id === `pane-${target}` ? 'block' : 'none';
      });
    });
  });
}

// Helper: open a specific tab programmatically
window.openAdminTab = function (tabName) {
  const item = document.querySelector(`.admin-nav-item[data-tab="${tabName}"]`);
  if (item) item.click();
};


// ─── METRICS (Dashboard overview numbers) ────────────────────────────────────
function renderMetrics() {
  const db         = window.mtlStore.getData();
  const teams      = db.teams || [];
  const fixtures   = db.fixtures || [];
  const tournaments = db.tournaments || [];

  setEl('metric-total-tournaments', tournaments.length);
  setEl('metric-approved-teams',    teams.filter(t => t.status === 'Approved').length);
  setEl('metric-pending-teams',     teams.filter(t => t.status === 'Pending').length);
  setEl('metric-total-fixtures',    fixtures.length);
}

function setEl(id, value) {
  const el = document.getElementById(id);
  if (el) el.textContent = value;
}


// ─── TOURNAMENTS TAB ─────────────────────────────────────────────────────────
function renderTournamentsTab() {
  const tbody = document.getElementById('tbody-tournaments');
  if (!tbody) return;

  const tournaments = window.mtlStore.getTournaments();
  if (tournaments.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" class="text-center text-muted py-4">No tournaments yet. Add one above.</td></tr>`;
    return;
  }

  tbody.innerHTML = tournaments.map(t => {
    const statusCls = t.status === 'Open' ? 'badge-status-open' : t.status === 'Completed' ? 'badge-status-completed' : 'badge-status-pending';
    return `
      <tr>
        <td><strong class="text-white">${escHtml(t.name)}</strong></td>
        <td><span class="badge bg-secondary bg-opacity-50">${escHtml(t.format)}</span></td>
        <td class="text-muted">${escHtml(t.dates)}</td>
        <td class="text-muted">${escHtml(t.location)}</td>
        <td class="text-success fw-bold">${escHtml(t.entryFee)}</td>
        <td><span class="${statusCls}">${escHtml(t.status)}</span></td>
        <td>
          <div class="d-flex gap-1 flex-wrap">
            ${t.status !== 'Completed' ? `
              <button class="btn-admin-success" onclick="markTournamentCompleted('${t.id}')">
                <i class="bi bi-flag-fill"></i> Mark Finished
              </button>` : ''}
            <button class="btn-admin-danger" onclick="deleteTournament('${t.id}')">
              <i class="bi bi-trash"></i>
            </button>
          </div>
        </td>
      </tr>`;
  }).join('');

  // Refresh the fixture generator's tournament dropdown too
  populateTournamentDropdown();
}

// Mark a tournament as Completed
window.markTournamentCompleted = function (tournamentId) {
  window.mtlStore.updateTournament(tournamentId, { status: 'Completed' });
  adminToast('Tournament marked as Completed!', 'success');
  renderTournamentsTab();
  renderMetrics();
};

// Delete a tournament (cascades to its teams & fixtures)
window.deleteTournament = function (tournamentId) {
  if (!confirm('Delete this tournament? This will also delete all its registered teams and fixtures. This cannot be undone.')) return;
  window.mtlStore.deleteTournament(tournamentId);
  adminToast('Tournament deleted.', 'info');
  renderTournamentsTab();
  renderTeamsTab();
  renderFixturesTab();
  renderMetrics();
};


// ─── TEAMS TAB ───────────────────────────────────────────────────────────────
function renderTeamsTab() {
  const tbody       = document.getElementById('tbody-teams');
  if (!tbody) return;

  const teams       = window.mtlStore.getTeams();
  const tournaments = window.mtlStore.getTournaments();

  if (teams.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" class="text-center text-muted py-4">No team registrations yet.</td></tr>`;
    return;
  }

  tbody.innerHTML = teams.map(t => {
    const tour = tournaments.find(x => x.id === t.tournamentId);
    const tourName = tour ? tour.name : '—';
    const statusCls = t.status === 'Approved' ? 'badge-status-approved' : 'badge-status-pending';
    const playerCount = Array.isArray(t.players) ? t.players.length : 0;

    return `
      <tr class="team-table-row" style="cursor:pointer;" onclick="if (!event.target.closest('button') && !event.target.closest('a')) viewTeamDetails('${t.id}');" title="Click to view team players and full information">
        <td>
          <div class="fw-bold text-white team-click-name" style="cursor:pointer; display:inline-flex; align-items:center; gap:6px;">
            <span>${escHtml(t.teamName)}</span>
            <i class="bi bi-eye text-success" title="Click to view team players & information" style="font-size:0.9rem;"></i>
          </div>
          <div class="text-muted small mt-1">
            <span class="badge bg-secondary bg-opacity-50 text-light me-1">${playerCount} player${playerCount !== 1 ? 's' : ''}</span>
            <span class="text-success text-decoration-underline" style="font-size:0.8rem;">View squad &amp; info</span>
          </div>
        </td>
        <td>
          <div class="text-light fw-medium">${escHtml(t.captainName)}</div>
          <div class="text-muted small">${escHtml(t.captainPhone)}</div>
          ${t.instaHandle ? `<div class="text-info small">${escHtml(t.instaHandle)}</div>` : ''}
        </td>
        <td class="text-muted small">${escHtml(tourName)}</td>
        <td class="text-muted small">${escHtml(t.source || '—')}</td>
        <td><span class="${statusCls}">${escHtml(t.status)}</span></td>
        <td onclick="event.stopPropagation();">
          <div class="d-flex gap-1 flex-wrap align-items-center">
            <button class="btn-admin-info" onclick="viewTeamDetails('${t.id}')" title="View team information and player roster">
              <i class="bi bi-eye"></i> View
            </button>
            <button class="btn-admin-warning" onclick="openEditTeamModal('${t.id}')" title="Edit team details">
              <i class="bi bi-pencil"></i> Edit
            </button>
            ${t.status === 'Pending' ? `
              <button class="btn-admin-success" onclick="approveTeam('${t.id}')" title="Approve team registration">
                <i class="bi bi-check2"></i> Approve
              </button>` : `
              <button class="btn-admin-warning" onclick="unapproveTeam('${t.id}')" title="Move back to pending">
                <i class="bi bi-arrow-counterclockwise"></i> Unapprove
              </button>`}
            <button class="btn-admin-danger" onclick="deleteTeam('${t.id}')" title="Delete team registration">
              <i class="bi bi-trash"></i>
            </button>
          </div>
        </td>
      </tr>`;
  }).join('');
}

// View team details & player roster modal
window.viewTeamDetails = function (teamId) {
  const team = window.mtlStore.getTeams().find(t => t.id === teamId);
  if (!team) return;

  const tournaments = window.mtlStore.getTournaments();
  const tour = tournaments.find(x => x.id === team.tournamentId);

  const titleEl = document.getElementById('view-team-title');
  if (titleEl) titleEl.textContent = team.teamName;

  const logoEl = document.getElementById('view-team-logo');
  if (logoEl) logoEl.textContent = (team.teamName || 'T').charAt(0).toUpperCase();

  const statusBadge = document.getElementById('view-team-status-badge');
  if (statusBadge) {
    statusBadge.className = team.status === 'Approved' ? 'badge-status-approved' : 'badge-status-pending';
    statusBadge.textContent = team.status;
  }

  const tourBadge = document.getElementById('view-team-tournament-badge');
  if (tourBadge) {
    tourBadge.textContent = tour ? tour.name : 'Mumbai Turf League';
  }

  const tourEl = document.getElementById('view-team-tournament');
  if (tourEl) tourEl.textContent = tour ? `${tour.name} (${tour.format || 'Knockout'})` : 'General Tournament';

  const capEl = document.getElementById('view-team-captain');
  if (capEl) capEl.textContent = team.captainName || '—';

  const phoneEl = document.getElementById('view-team-phone');
  if (phoneEl) phoneEl.textContent = team.captainPhone ? `Phone: ${team.captainPhone}` : 'Phone: Not provided';

  const emailEl = document.getElementById('view-team-email');
  if (emailEl) emailEl.textContent = team.captainEmail ? `Email: ${team.captainEmail}` : 'Email: Not provided';

  const instaEl = document.getElementById('view-team-instagram');
  if (instaEl) instaEl.textContent = team.instaHandle || 'No Instagram handle';

  const sourceEl = document.getElementById('view-team-source');
  if (sourceEl) sourceEl.textContent = `Heard via: ${team.source || 'Direct Registration'}`;

  const dateEl = document.getElementById('view-team-date');
  if (dateEl) dateEl.textContent = team.submittedAt ? `Registered: ${team.submittedAt}` : 'Registered on portal';

  const players = Array.isArray(team.players) ? team.players : [];
  const squadCountEl = document.getElementById('view-team-squad-count');
  if (squadCountEl) squadCountEl.textContent = `${players.length} registered player${players.length !== 1 ? 's' : ''}`;

  const rosterCountEl = document.getElementById('view-team-roster-count');
  if (rosterCountEl) rosterCountEl.textContent = `${players.length} Player${players.length !== 1 ? 's' : ''}`;

  const tbody = document.getElementById('view-team-players-tbody');
  if (tbody) {
    if (players.length === 0) {
      tbody.innerHTML = `<tr><td colspan="4" class="text-center text-muted py-4"><i class="bi bi-people mb-2 d-block fs-3 opacity-50"></i>No players registered for this squad yet.</td></tr>`;
    } else {
      tbody.innerHTML = players.map((p, idx) => {
        const pos = (p.position || 'Forward').toLowerCase();
        let badgeStyle = 'background:rgba(255,255,255,0.1); color:#fff; border:1px solid rgba(255,255,255,0.2);';
        if (pos.includes('forward') || pos.includes('striker')) {
          badgeStyle = 'background:rgba(255,82,82,0.15); color:#FF5252; border:1px solid rgba(255,82,82,0.3);';
        } else if (pos.includes('midfield')) {
          badgeStyle = 'background:rgba(0,230,118,0.15); color:#00E676; border:1px solid rgba(0,230,118,0.3);';
        } else if (pos.includes('defen')) {
          badgeStyle = 'background:rgba(41,182,246,0.15); color:#29B6F6; border:1px solid rgba(41,182,246,0.3);';
        } else if (pos.includes('goal') || pos.includes('keeper') || pos.includes('gk')) {
          badgeStyle = 'background:rgba(255,215,0,0.15); color:#FFD700; border:1px solid rgba(255,215,0,0.3);';
        }

        const isCaptain = Boolean(p.isCaptain || (team.captainName && p.name && p.name.trim().toLowerCase() === team.captainName.trim().toLowerCase()));

        return `
          <tr>
            <td><span class="badge bg-secondary bg-opacity-50">#${escHtml(p.jersey || (idx + 1))}</span></td>
            <td class="fw-bold text-white">
              ${escHtml(p.name)}
              ${isCaptain ? '<span class="ms-1 text-warning" title="Team Captain">⭐</span>' : ''}
            </td>
            <td><span class="badge" style="${badgeStyle} font-weight:600; padding:5px 11px; border-radius:6px;">${escHtml(p.position || 'Player')}</span></td>
            <td>
              ${isCaptain ? '<span class="badge bg-warning text-dark fw-bold" style="padding:5px 11px; border-radius:6px;"><i class="bi bi-star-fill me-1"></i>Captain (C)</span>' : '<span class="text-muted small">Squad Member</span>'}
            </td>
          </tr>`;
      }).join('');
    }
  }

  // Quick action buttons in modal
  const actionsLeft = document.getElementById('view-team-actions-left');
  if (actionsLeft) {
    actionsLeft.innerHTML = `
      <button class="btn-admin-warning" onclick="bootstrap.Modal.getInstance(document.getElementById('modal-view-team'))?.hide(); openEditTeamModal('${team.id}');">
        <i class="bi bi-pencil"></i> Edit Details
      </button>
      ${team.status === 'Pending' ? `
        <button class="btn-admin-success" onclick="bootstrap.Modal.getInstance(document.getElementById('modal-view-team'))?.hide(); approveTeam('${team.id}');">
          <i class="bi bi-check2"></i> Approve Team
        </button>` : `
        <button class="btn-admin-warning" onclick="bootstrap.Modal.getInstance(document.getElementById('modal-view-team'))?.hide(); unapproveTeam('${team.id}');">
          <i class="bi bi-arrow-counterclockwise"></i> Unapprove Team
        </button>`}
    `;
  }

  const modalEl = document.getElementById('modal-view-team');
  const modal = bootstrap.Modal.getOrCreateInstance(modalEl);
  modal.show();
};

// Approve team
window.approveTeam = function (teamId) {
  window.mtlStore.approveTeam(teamId);
  adminToast('Team approved successfully!', 'success');
  renderTeamsTab();
  renderMetrics();
};

// Unapprove a team (send it back to Pending)
window.unapproveTeam = function (teamId) {
  window.mtlStore.unapproveTeam(teamId);
  adminToast('Team moved back to Pending.', 'info');
  renderTeamsTab();
  renderMetrics();
};

// Delete team
window.deleteTeam = function (teamId) {
  if (!confirm('Delete this team registration? This cannot be undone.')) return;
  window.mtlStore.deleteTeam(teamId);
  adminToast('Team registration deleted.', 'info');
  renderTeamsTab();
  renderMetrics();
};

// Open edit team modal
window.openEditTeamModal = function (teamId) {
  const team = window.mtlStore.getTeams().find(t => t.id === teamId);
  if (!team) return;

  document.getElementById('edit-team-id').value        = team.id;
  document.getElementById('edit-team-name').value      = team.teamName;
  document.getElementById('edit-captain-name').value   = team.captainName;
  document.getElementById('edit-captain-phone').value  = team.captainPhone  || '';
  document.getElementById('edit-captain-email').value  = team.captainEmail  || '';
  document.getElementById('edit-insta-handle').value   = team.instaHandle   || '';

  const modal = new bootstrap.Modal(document.getElementById('modal-edit-team'));
  modal.show();
};


// ─── FIXTURES TAB ────────────────────────────────────────────────────────────
function renderFixturesTab() {
  const tbody = document.getElementById('tbody-fixtures');
  if (!tbody) return;

  const fixtures = window.mtlStore.getFixtures();
  if (fixtures.length === 0) {
    tbody.innerHTML = `<tr><td colspan="5" class="text-center text-muted py-4">No fixtures yet. Use the generator above to create them.</td></tr>`;
    return;
  }

  tbody.innerHTML = fixtures.map(f => {
    const statusOpts = ['Upcoming', 'Live', 'Finished'].map(s =>
      `<option value="${s}" ${f.status === s ? 'selected' : ''}>${s}</option>`
    ).join('');

    return `
      <tr>
        <td class="text-nowrap">
          <div class="text-success small fw-bold">${escHtml(f.roundName || f.format)}</div>
          <div class="text-muted" style="font-size:0.78rem">${escHtml(f.date)} | ${escHtml(f.time)}</div>
        </td>
        <td>
          <div class="fw-bold text-white">${escHtml(f.team1)}</div>
          <div class="text-muted small" style="font-size:0.75rem;">vs</div>
          <div class="fw-bold text-white">${escHtml(f.team2)}</div>
        </td>
        <td class="text-nowrap">
          <div class="d-flex align-items-center gap-1">
            <input type="number" id="s1-${f.id}" value="${f.score1}" min="0" max="99" class="score-input-sm form-control-dark" />
            <span class="text-muted mx-1 fw-bold">—</span>
            <input type="number" id="s2-${f.id}" value="${f.score2}" min="0" max="99" class="score-input-sm form-control-dark" />
          </div>
        </td>
        <td>
          <select id="st-${f.id}" class="form-control-dark" style="min-width:115px; border-radius:8px; padding:6px 10px; font-size:0.85rem;">
            ${statusOpts}
          </select>
        </td>
        <td class="text-nowrap">
          <div class="d-flex gap-1 align-items-center flex-nowrap">
            <button class="btn-admin-success" onclick="saveFixtureScore('${f.id}')" title="Save match score & status">
              <i class="bi bi-floppy"></i> Save
            </button>
            <button class="btn-admin-danger" onclick="deleteFixtureRow('${f.id}')" title="Delete match">
              <i class="bi bi-trash"></i>
            </button>
          </div>
        </td>
      </tr>`;
  }).join('');
}

// Save fixture score
window.saveFixtureScore = function (fixtureId) {
  const s1 = parseInt(document.getElementById(`s1-${fixtureId}`).value) || 0;
  const s2 = parseInt(document.getElementById(`s2-${fixtureId}`).value) || 0;
  const st = document.getElementById(`st-${fixtureId}`).value;
  window.mtlStore.updateFixtureScore(fixtureId, s1, s2, st);
  adminToast('Score updated! Public fixtures page is now refreshed.', 'success');
};


// Delete a fixture/match
window.deleteFixtureRow = function (fixtureId) {
  if (!confirm('Delete this match? This cannot be undone.')) return;
  window.mtlStore.deleteFixture(fixtureId);
  adminToast('Fixture deleted.', 'info');
  renderFixturesTab();
  renderMetrics();
};


// ─── AUTOMATED FIXTURE GENERATOR ─────────────────────────────────────────────
window.generateFixturesNow = function () {
  const tournamentId = document.getElementById('gen-tournament-select').value;
  const format       = document.getElementById('gen-format-select').value;

  if (!tournamentId) {
    adminToast('Please select a tournament first.', 'danger');
    return;
  }

  try {
    const generated = window.mtlStore.generateFixtures(tournamentId, format);
    adminToast(`✅ Generated ${generated.length} ${format} fixtures successfully!`, 'success');
    renderFixturesTab();
    renderMetrics();
    // Switch to fixtures tab so admin can see results
    openAdminTab('fixtures');
  } catch (err) {
    adminToast(err.message, 'danger');
  }
};


// ─── TOURNAMENT DROPDOWN POPULATION ──────────────────────────────────────────
function populateTournamentDropdown() {
  const tournaments = window.mtlStore.getTournaments();
  const opts = '<option value="">— Select Tournament —</option>' +
    tournaments.map(t => `<option value="${t.id}">${escHtml(t.name)} (${escHtml(t.format)})</option>`).join('');

  const sel = document.getElementById('gen-tournament-select');
  if (sel) sel.innerHTML = opts;

  const manualSel = document.getElementById('manual-fixture-tournament');
  if (manualSel) manualSel.innerHTML = opts;
}

// Manually add a single fixture (e.g. a Final) — complements the auto generator
window.addFixtureManually = function () {
  const tournamentId = document.getElementById('manual-fixture-tournament').value;
  const roundName = document.getElementById('manual-fixture-round').value.trim();
  const team1 = document.getElementById('manual-fixture-team1').value.trim();
  const team2 = document.getElementById('manual-fixture-team2').value.trim();
  const date = document.getElementById('manual-fixture-date').value || new Date().toISOString().split('T')[0];
  const time = document.getElementById('manual-fixture-time').value || '20:00';

  if (!tournamentId || !roundName || !team1 || !team2) {
    adminToast('Please fill Tournament, Round Name, Team 1 and Team 2.', 'danger');
    return;
  }

  window.mtlStore.addFixture({ tournamentId, roundName, team1, team2, date, time });
  adminToast(`Fixture "${roundName}" added! Set its score/status below.`, 'success');

  document.getElementById('manual-fixture-round').value = '';
  document.getElementById('manual-fixture-team1').value = '';
  document.getElementById('manual-fixture-team2').value = '';

  renderFixturesTab();
  renderMetrics();
};


// ─── FORM LISTENERS (Add Tournament, Edit Team) ──────────────────────────────
function initFormListeners() {
  // Add Tournament
  const addTourneyForm = document.getElementById('form-add-tournament');
  if (addTourneyForm && !addTourneyForm.dataset.bound) {
    addTourneyForm.dataset.bound = 'true';
    addTourneyForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(addTourneyForm);
      const name = fd.get('t-name')?.trim();
      if (!name) { adminToast('Tournament name is required.', 'danger'); return; }

      window.mtlStore.addTournament({
        name:      name,
        format:    fd.get('t-format'),
        dates:     fd.get('t-dates')?.trim(),
        location:  fd.get('t-location')?.trim(),
        entryFee:  fd.get('t-fee')?.trim(),
        prizePool: fd.get('t-prize')?.trim(),
        maxTeams:  parseInt(fd.get('t-max')) || 16,
        description: fd.get('t-desc')?.trim() || '',
        status:    'Open',
      });

      adminToast(`Tournament "${name}" created & published!`, 'success');
      addTourneyForm.reset();
      bootstrap.Modal.getInstance(document.getElementById('modal-add-tournament'))?.hide();
      renderTournamentsTab();
      renderMetrics();
    });
  }

  // Edit Team
  const editTeamForm = document.getElementById('form-edit-team');
  if (editTeamForm && !editTeamForm.dataset.bound) {
    editTeamForm.dataset.bound = 'true';
    editTeamForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const id = document.getElementById('edit-team-id').value;
      const teamName = document.getElementById('edit-team-name').value.trim();
      if (!teamName) { adminToast('Team name cannot be empty.', 'danger'); return; }

      window.mtlStore.updateTeam(id, {
        teamName,
        captainName:  document.getElementById('edit-captain-name').value.trim(),
        captainPhone: document.getElementById('edit-captain-phone').value.trim(),
        captainEmail: document.getElementById('edit-captain-email').value.trim(),
        instaHandle:  document.getElementById('edit-insta-handle').value.trim(),
      });

      adminToast(`Team "${teamName}" updated successfully!`, 'success');
      bootstrap.Modal.getInstance(document.getElementById('modal-edit-team'))?.hide();
      renderTeamsTab();
    });
  }
}


// ─── UTILITY ─────────────────────────────────────────────────────────────────
function escHtml(str) {
  if (str == null) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
