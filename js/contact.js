/* ==========================================================================
   MUMBAI TURF LEAGUE (MTL) - REGISTRATION & CONTACT SCRIPTS (contact.js)
   Team & Player Registration forms, dynamic player list builder, Leaflet map
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  initTournamentDropdown();
  initDynamicPlayerInputs();
  initTeamRegistrationForm();
  initContactForm();
  initLeafletMap();
});

function initTournamentDropdown() {
  const select = document.getElementById('reg-tournament-select');
  if (!select) return;

  const urlParams = new URLSearchParams(window.location.search);
  const preSelectedId = urlParams.get('tournamentId');

  function populate(tournaments) {
    const openTournaments = tournaments.filter(t => t.status === 'Open');
    select.innerHTML = '<option value="">Select Tournament...</option>' +
      openTournaments.map(t => `<option value="${t.id}" ${t.id === preSelectedId ? 'selected' : ''}>${t.name} (${t.dates || t.startDate || ''})</option>`).join('');
  }

  populate(window.mtlStore.getTournaments());

  if (window.MTLApi) {
    window.MTLApi.getTournaments().then(data => {
      if (data && data.results && data.results.length) {
        populate(data.results);
      }
    }).catch(err => console.warn('Could not fetch tournaments from API:', err));
  }
}

function initDynamicPlayerInputs() {
  const container = document.getElementById('dynamic-players-container');
  const addBtn = document.getElementById('btn-add-player-row');
  if (!container || !addBtn) return;

  let playerCount = 1;

  const createPlayerRow = (index) => {
    const row = document.createElement('div');
    row.className = 'row g-2 mb-2 align-items-center player-input-row';
    row.innerHTML = `
      <div class="col-12 col-md-5">
        <input type="text" class="form-control form-control-mtl player-name-input" placeholder="Player ${index} Full Name" required />
      </div>
      <div class="col-6 col-md-4">
        <select class="form-select form-select-mtl player-pos-select">
          <option value="Forward">Forward</option>
          <option value="Midfielder">Midfielder</option>
          <option value="Defender">Defender</option>
          <option value="Goalkeeper">Goalkeeper</option>
        </select>
      </div>
      <div class="col-4 col-md-2">
        <input type="number" class="form-control form-control-mtl player-jersey-input" placeholder="Jersey #" min="1" max="99" value="${index}" />
      </div>
      <div class="col-2 col-md-1 text-end">
        ${index > 1 ? '<button type="button" class="btn btn-outline-danger btn-sm btn-remove-player"><i class="bi bi-trash"></i></button>' : ''}
      </div>
    `;
    return row;
  };

  // Add initial 5 rows (standard 5-a-side)
  for (let i = 1; i <= 5; i++) {
    container.appendChild(createPlayerRow(i));
    playerCount++;
  }

  addBtn.addEventListener('click', () => {
    if (container.children.length >= 10) {
      window.showMTLToast('Maximum 10 players allowed per team roster.', 'warning');
      return;
    }
    container.appendChild(createPlayerRow(playerCount++));
  });

  container.addEventListener('click', (e) => {
    if (e.target.closest('.btn-remove-player')) {
      e.target.closest('.player-input-row').remove();
    }
  });
}

function initTeamRegistrationForm() {
  const form = document.getElementById('team-registration-form');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const tournamentId = document.getElementById('reg-tournament-select').value;
    const teamName = document.getElementById('reg-team-name').value.trim();
    const captainName = document.getElementById('reg-captain-name').value.trim();
    const captainPhone = document.getElementById('reg-captain-phone').value.trim();
    const captainEmail = document.getElementById('reg-captain-email').value.trim();
    const instaHandle = document.getElementById('reg-insta-handle').value.trim();
    const source = document.getElementById('reg-source-select').value;

    if (!tournamentId || !teamName || !captainName || !captainPhone) {
      window.showMTLToast('Please fill in all required fields.', 'danger');
      return;
    }

    // Collect player list
    const playerRows = document.querySelectorAll('.player-input-row');
    const players = [];
    playerRows.forEach((row, idx) => {
      const name = row.querySelector('.player-name-input').value.trim();
      const pos = row.querySelector('.player-pos-select').value;
      const jersey = row.querySelector('.player-jersey-input').value;
      if (name) {
        players.push({
          name,
          position: pos,
          jersey: jersey || (idx + 1),
          isCaptain: idx === 0
        });
      }
    });

    try {
      if (window.MTLApi) {
        await window.MTLApi.registerTeam({
          tournamentId, teamName, captainName, captainPhone, captainEmail, instaHandle, source, players
        });
      }
      window.mtlStore.registerTeam({
        tournamentId, teamName, captainName, captainPhone, captainEmail, instaHandle, source, players
      });
    } catch (error) {
      window.showMTLToast(error.message || 'Registration could not be submitted.', 'danger');
      return;
    }

    // Show simulated confirmation modal & toast
    const confirmModalBody = document.getElementById('confirmModalBody');
    if (confirmModalBody) {
      confirmModalBody.innerHTML = `
        <div class="text-center py-3">
          <i class="bi bi-check-circle-fill text-success display-1 mb-3"></i>
          <h4 class="text-white">Registration Submitted Successfully!</h4>
          <p class="text-muted">Thank you, <strong>${captainName}</strong>. Your team <strong>"${teamName}"</strong> has been registered in the database.</p>
          <div class="p-3 bg-dark rounded border border-secondary border-opacity-25 text-start small">
            <div><strong>Confirmation Sent To:</strong> ${captainEmail || captainPhone}</div>
            <div><strong>Database Status:</strong> Recorded in MySQL database for Admin Approval</div>
            <div><strong>WhatsApp Hotline:</strong> +91 98765 43210</div>
          </div>
        </div>
      `;
      const modal = new bootstrap.Modal(document.getElementById('confirmModal'));
      modal.show();
    }

    window.showMTLToast(`Registration submitted for "${teamName}" and saved to database!`, 'success');
    form.reset();
  });
}

function initContactForm() {
  const form = document.getElementById('contact-us-form');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = document.getElementById('contact-name').value.trim();
    const email = document.getElementById('contact-email').value.trim();
    const message = document.getElementById('contact-message').value.trim();

    try {
      if (window.MTLApi) {
        await window.MTLApi.sendContactMessage({
          name,
          email,
          message
        });
      }
      window.mtlStore.sendContactMessage({
        name,
        email,
        message
      });
      window.showMTLToast(`Thank you ${name}, your message has been saved to the database!`, 'success');
      form.reset();
    } catch (error) {
      window.showMTLToast(error.message || 'Message could not be sent.', 'danger');
    }
  });
}

function initLeafletMap() {
  const mapEl = document.getElementById('mtl-map-container');
  if (!mapEl || typeof L === 'undefined') return;

  // Center map on Mumbai turf coordinates
  const map = L.map('mtl-map-container').setView([19.1197, 72.8464], 11);

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap contributors'
  }).addTo(map);

  const turfs = [
    { name: 'Andheri Sports Complex Turf', lat: 19.1352, lng: 72.8360 },
    { name: 'Goregaon Turf Arena', lat: 19.1663, lng: 72.8526 },
    { name: 'Powai Turf Ground', lat: 19.1197, lng: 72.9051 }
  ];

  turfs.forEach(t => {
    L.marker([t.lat, t.lng]).addTo(map)
      .bindPopup(`<b>${t.name}</b><br>Official MTL Match Venue`);
  });
}
