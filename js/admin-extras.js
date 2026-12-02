/* MTL ADMIN EXTRAS: Players, Stats, Gallery, Announcements, Tournament/Fixture edit, Dashboard */
(function () {
  const S = () => window.mtlStore, esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const db = () => S().getData(), save = d => S().saveData(d);
  const tOpts = () => S().getTournaments().map(t => [t.id, t.name]);
  const tName = id => (S().getTournaments().find(t => t.id === id) || {}).name || '—';
  const teamOpts = () => (db().teams || []).map(t => [t.id, t.teamName]);
  const playerOpts = () => allPlayers().map(p => [p.name, p.name + ' (' + p.teamName + ')']);
  const allPlayers = () => (db().teams || []).flatMap(t => (t.players || []).map((p, i) => ({ ...p, _i: i, teamId: t.id, teamName: t.teamName, tournamentId: t.tournamentId })));
  const toast = (m, t) => window.adminToast && adminToast(m, t);

  // ---------- generic modal form ----------
  function ensureModal() {
    if (document.getElementById('x-modal')) return;
    document.body.insertAdjacentHTML('beforeend', `<div class="modal fade admin-modal" id="x-modal" tabindex="-1"><div class="modal-dialog modal-dialog-centered modal-dialog-scrollable"><div class="modal-content"><div class="modal-header"><h5 class="modal-title" id="x-title"></h5><button class="btn-close btn-close-white" data-bs-dismiss="modal"></button></div><form id="x-form"><div class="modal-body" id="x-body"></div><div class="modal-footer"><button type="button" class="btn-admin-warning" data-bs-dismiss="modal">Cancel</button><button class="btn-admin-primary">Save</button></div></form></div></div></div>`);
  }
  function openForm(title, fields, vals, onSave) {
    ensureModal(); vals = vals || {};
    document.getElementById('x-title').textContent = title;
    document.getElementById('x-body').innerHTML = fields.map(f => {
      const v = vals[f.n] ?? f.d ?? '', id = 'xf-' + f.n, cls = 'form-control form-control-dark';
      let el;
      if (f.t === 'select') el = `<select id="${id}" class="${cls}" ${f.req === false ? '' : 'required'}>${f.req === false ? '<option value="">— none —</option>' : ''}${(typeof f.o === 'function' ? f.o() : f.o).map(o => { const [ov, ol] = Array.isArray(o) ? o : [o, o]; return `<option value="${esc(ov)}" ${ov == v ? 'selected' : ''}>${esc(ol)}</option>`; }).join('')}</select>`;
      else if (f.t === 'textarea') el = `<textarea id="${id}" rows="3" class="${cls}">${esc(v)}</textarea>`;
      else if (f.t === 'file') el = `<input type="file" id="${id}" accept="image/*" class="${cls}">${v ? `<img src="${esc(v)}" style="height:60px;margin-top:8px;border-radius:6px">` : ''}`;
      else el = `<input type="${f.t || 'text'}" id="${id}" value="${esc(v)}" class="${cls}" ${f.req === false ? '' : 'required'}>`;
      return `<div class="mb-3"><label class="form-label text-white small fw-bold">${f.l}</label>${el}</div>`;
    }).join('');
    const modal = bootstrap.Modal.getOrCreateInstance(document.getElementById('x-modal'));
    document.getElementById('x-form').onsubmit = async e => {
      e.preventDefault(); const out = {};
      for (const f of fields) {
        const el = document.getElementById('xf-' + f.n);
        out[f.n] = f.t === 'file' ? (el.files[0] ? await shrink(el.files[0]) : vals[f.n] || '') : el.value.trim();
      }
      onSave(out); modal.hide();
    };
    modal.show();
  }
  function shrink(file) { // resize image to keep localStorage small
    return new Promise(res => { const r = new FileReader(); r.onload = () => { const im = new Image(); im.onload = () => { const k = Math.min(1, 700 / im.width), c = document.createElement('canvas'); c.width = im.width * k; c.height = im.height * k; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); res(c.toDataURL('image/jpeg', .75)); }; im.src = r.result; }; r.readAsDataURL(file); });
  }

  // ---------- generic CRUD pane ----------
  function crud(c) {
    const nav = document.createElement('div'); nav.className = 'admin-nav-item'; nav.dataset.tab = c.tab;
    nav.innerHTML = `<i class="bi ${c.icon}"></i> ${c.title}`;
    document.querySelector('.admin-nav-divider').before(nav);
    const pane = document.createElement('div'); pane.id = 'pane-' + c.tab; pane.className = 'admin-tab-pane'; pane.style.display = 'none';
    pane.innerHTML = `<div class="admin-section-card"><div class="card-header-bar"><h2><i class="bi ${c.icon} me-2 text-warning"></i>${c.title}</h2><button class="btn-admin-primary" id="add-${c.tab}"><i class="bi bi-plus-lg"></i> Add</button></div><div class="table-responsive"><table class="table admin-table"><thead><tr>${c.cols.map(x => `<th>${x[0]}</th>`).join('')}<th>Actions</th></tr></thead><tbody id="tb-${c.tab}"></tbody></table></div></div>`;
    document.querySelector('.admin-content-area').appendChild(pane);
    const render = c.render = () => {
      const rows = c.items();
      document.getElementById('tb-' + c.tab).innerHTML = rows.length ? rows.map((r, i) => `<tr>${c.cols.map(x => `<td>${x[1](r)}</td>`).join('')}<td class="text-nowrap">${(c.extra ? c.extra(r, i) : '')}<button class="btn-admin-warning" data-a="e" data-i="${i}"><i class="bi bi-pencil"></i> Edit</button> <button class="btn-admin-danger" data-a="d" data-i="${i}"><i class="bi bi-trash"></i></button></td></tr>`).join('') : `<tr><td colspan="${c.cols.length + 1}" class="text-center text-muted py-4">Nothing here yet. Click Add.</td></tr>`;
      renderDash();
    };
    pane.querySelector('#add-' + c.tab).onclick = () => openForm('Add — ' + c.title, c.fields, null, v => { c.save(v, null); toast('Saved!'); render(); });
    pane.addEventListener('click', e => {
      const b = e.target.closest('button[data-a]'); if (!b) return; const r = c.items()[b.dataset.i];
      if (b.dataset.a === 'd') { if (confirm('Delete this item?')) { c.remove(r); toast('Deleted.', 'info'); render(); } }
      else if (b.dataset.a === 'e') openForm('Edit — ' + c.title, c.fields, c.vals ? c.vals(r) : r, v => { c.save(v, r); toast('Updated!'); render(); });
      else if (b.dataset.a === 'p') { c.toggle(r); render(); }
    });
    return c;
  }
  const list = k => db()[k] || [];
  const put = (k, fn) => { const d = db(); d[k] = d[k] || []; fn(d[k], d); save(d); };

  // ---------- modules ----------
  let players, gallery, news, stats;
  function build() {
    players = crud({ tab: 'players', icon: 'bi-person-badge', title: 'Players',
      fields: [{ n: 'teamId', l: 'Team', t: 'select', o: teamOpts }, { n: 'name', l: 'Player Name' }, { n: 'position', l: 'Position', t: 'select', o: ['Forward', 'Midfielder', 'Defender', 'Goalkeeper'] }, { n: 'jersey', l: 'Jersey No.', t: 'number' }],
      cols: [['Player', p => `<b>${esc(p.name)}</b>${p.isCaptain ? ' ⭐' : ''}`], ['Team', p => esc(p.teamName)], ['Tournament', p => esc(tName(p.tournamentId))], ['Position', p => esc(p.position)], ['Jersey', p => '#' + esc(p.jersey)]],
      items: allPlayers,
      save(v, old) { const d = db(); if (old) { const t = d.teams.find(t => t.id === old.teamId); t.players.splice(old._i, 1); }
        const t = d.teams.find(t => t.id === v.teamId); t.players = t.players || []; t.players.push({ name: v.name, position: v.position, jersey: v.jersey, isCaptain: old ? old.isCaptain : false }); save(d); },
      remove(p) { const d = db(); d.teams.find(t => t.id === p.teamId).players.splice(p._i, 1); save(d); } });

    gallery = crud({ tab: 'gallery', icon: 'bi-images', title: 'Gallery',
      fields: [{ n: 'title', l: 'Photo Title' }, { n: 'tournamentId', l: 'Tournament', t: 'select', o: tOpts }, { n: 'category', l: 'Category', t: 'select', o: ['Highlights', 'Match Photos', 'Awards'] }, { n: 'caption', l: 'Caption', t: 'textarea', req: false }, { n: 'imageUrl', l: 'Upload Image', t: 'file', req: false }],
      cols: [['Photo', g => `<img src="${esc((g.imageUrl || '').replace(/^\.\.\//, g.imageUrl.startsWith('data:') ? '' : '../'))}" style="height:44px;border-radius:6px">`], ['Title', g => esc(g.title)], ['Tournament', g => esc(tName(g.tournamentId))], ['Category', g => esc(g.category)]],
      items: () => list('gallery'),
      save(v, old) { if (old) put('gallery', a => Object.assign(a.find(x => x.id === old.id), v)); else put('gallery', a => a.unshift({ id: 'g-' + Date.now(), ...v, imageUrl: v.imageUrl || '../images/gallery/img1.png' })); },
      remove(g) { put('gallery', a => a.splice(a.findIndex(x => x.id === g.id), 1)); } });

    news = crud({ tab: 'announcements', icon: 'bi-megaphone', title: 'Announcements',
      fields: [{ n: 'title', l: 'Title' }, { n: 'description', l: 'Description', t: 'textarea' }, { n: 'date', l: 'Date', t: 'date' }, { n: 'status', l: 'Status', t: 'select', o: ['Published', 'Draft'] }],
      cols: [['Title', a => `<b>${esc(a.title)}</b>`], ['Date', a => esc(a.date)], ['Status', a => `<span class="badge ${a.status === 'Published' ? 'bg-success' : 'bg-secondary'}">${a.status}</span>`]],
      items: () => list('announcements'),
      extra: a => `<button class="btn-admin-primary" data-a="p" data-i="${list('announcements').indexOf(a)}">${a.status === 'Published' ? 'Unpublish' : 'Publish'}</button> `,
      toggle(a) { put('announcements', l => { const x = l.find(y => y.id === a.id); x.status = x.status === 'Published' ? 'Draft' : 'Published'; }); },
      save(v, old) { if (old) put('announcements', a => Object.assign(a.find(x => x.id === old.id), v)); else put('announcements', a => a.unshift({ id: 'a-' + Date.now(), ...v })); },
      remove(a) { put('announcements', l => l.splice(l.findIndex(x => x.id === a.id), 1)); } });

    const P = { t: 'select', o: playerOpts, req: false };
    stats = crud({ tab: 'tstats', icon: 'bi-bar-chart-line', title: 'Tournament Stats',
      fields: [{ n: 'tournamentId', l: 'Tournament', t: 'select', o: tOpts }, { n: 'winner', l: 'Winner (Team)', t: 'select', o: teamOpts().length ? () => teamOpts().map(x => x[1]) : [], req: false }, { n: 'runnerUp', l: 'Runner-up (Team)', t: 'select', o: () => teamOpts().map(x => x[1]), req: false },
        { ...P, n: 'bestPlayer', l: 'Best Player' }, { ...P, n: 'bestGoalkeeper', l: 'Best Goalkeeper' }, { ...P, n: 'topScorer', l: 'Top Scorer' }, { n: 'goals', l: 'Top Scorer Goals', t: 'number', req: false }, { ...P, n: 'bestDefender', l: 'Best Defender' }, { ...P, n: 'mvp', l: 'Tournament MVP' }],
      cols: [['Tournament', s => esc(tName(s.tournamentId))], ['Winner', s => esc(s.winner || '—')], ['Runner-up', s => esc(s.runnerUp || '—')], ['Top Scorer', s => esc(s.topScorer || '—')], ['MVP', s => esc(s.mvp || '—')]],
      items: () => list('tournamentStats'),
      save(v, old) { put('tournamentStats', a => { const i = a.findIndex(x => x.tournamentId === v.tournamentId); if (old) Object.assign(a.find(x => x.id === old.id), v); else if (i > -1) Object.assign(a[i], v); else a.unshift({ id: 's-' + Date.now(), ...v }); }); },
      remove(s) { put('tournamentStats', l => l.splice(l.findIndex(x => x.id === s.id), 1)); } });
  }

  // ---------- edit buttons for existing Tournaments / Fixtures tables ----------
  const tF = [{ n: 'name', l: 'Name' }, { n: 'format', l: 'Format', t: 'select', o: ['Knockout', 'Group Stage'] }, { n: 'startDate', l: 'Start Date', t: 'date' }, { n: 'endDate', l: 'End Date', t: 'date' }, { n: 'location', l: 'Venue' }, { n: 'entryFee', l: 'Entry Fee', t: 'number' }, { n: 'maxTeams', l: 'Max Teams', t: 'number' }, { n: 'prizePool', l: 'Prize', t: 'textarea', req: false }, { n: 'description', l: 'Description', t: 'textarea', req: false }, { n: 'status', l: 'Status', t: 'select', o: ['Open', 'Ongoing', 'Completed'] }];
  const fF = [{ n: 'roundName', l: 'Round' }, { n: 'team1', l: 'Team 1' }, { n: 'team2', l: 'Team 2' }, { n: 'date', l: 'Date', t: 'date' }, { n: 'time', l: 'Time', t: 'time' }, { n: 'venue', l: 'Ground / Turf' }];
  function addEdit(tbodyId, delFn, fields, getAll, update, done) {
    document.querySelectorAll('#' + tbodyId + ' button[onclick^="' + delFn + '"]').forEach(b => {
      if (b.previousElementSibling && b.previousElementSibling.classList.contains('btn-admin-warning')) return;
      const id = b.getAttribute('onclick').match(/'([^']+)'/)[1];
      const e = document.createElement('button'); e.className = 'btn-admin-warning'; e.innerHTML = '<i class="bi bi-pencil"></i> Edit'; e.style.marginRight = '4px';
      e.onclick = () => openForm('Edit', fields, getAll().find(x => x.id === id), v => { update(id, v); toast('Updated!'); done(); });
      b.before(e);
    });
  }
  function wrap(name, after) { const o = window[name]; if (!o) return; window[name] = function () { o.apply(this, arguments); after(); }; }

  // ---------- dashboard ----------
  function renderDash() {
    const pane = document.getElementById('pane-dashboard'); if (!pane) return;
    let box = document.getElementById('x-dash');
    if (!box) { box = document.createElement('div'); box.id = 'x-dash'; pane.appendChild(box); }
    const card = (n, l, ic) => `<div class="col-6 col-lg-3"><div class="admin-section-card text-center p-3"><i class="bi ${ic} text-success fs-3"></i><div class="metric-value text-white">${n}</div><div class="text-muted small">${l}</div></div></div>`;
    const recent = list('announcements').slice(0, 4).map(a => `<li class="text-white small mb-1">${esc(a.title)} <span class="text-muted">— ${esc(a.date)} (${a.status})</span></li>`).join('') || '<li class="text-muted small">No announcements</li>';
    const rt = S().getTournaments().slice(0, 4).map(t => `<li class="text-white small mb-1">${esc(t.name)} <span class="text-muted">— ${t.status}</span></li>`).join('');
    box.innerHTML = `<div class="row g-3 mt-2">${card(allPlayers().length, 'Players', 'bi-person-badge')}${card(list('gallery').length, 'Gallery Photos', 'bi-images')}${card(list('announcements').length, 'Announcements', 'bi-megaphone')}${card(list('tournamentStats').length, 'Stat Records', 'bi-bar-chart-line')}</div>
      <div class="row g-3 mt-1"><div class="col-md-6"><div class="admin-section-card p-3"><h6 class="text-white">Recent Tournaments</h6><ul class="list-unstyled mb-0">${rt}</ul></div></div><div class="col-md-6"><div class="admin-section-card p-3"><h6 class="text-white">Recent Announcements</h6><ul class="list-unstyled mb-0">${recent}</ul></div></div></div>`;
  }

  // ---------- hook into admin.js boot ----------
  const boot = window.bootDashboard;
  window.bootDashboard = function () {
    if (!document.getElementById('pane-players')) build();
    boot();
    [players, gallery, news, stats].forEach(c => c.render());
    addEdit('tbody-tournaments', 'deleteTournament', tF, () => S().getTournaments(), (id, v) => S().updateTournament(id, v), () => { renderTournamentsTab(); renderMetrics(); });
    addEdit('tbody-fixtures', 'deleteFixtureRow', fF, () => db().fixtures, (id, v) => { const d = db(); Object.assign(d.fixtures.find(x => x.id === id), v); save(d); }, renderFixturesTab);
  };
  wrap('renderTournamentsTab', () => addEdit('tbody-tournaments', 'deleteTournament', tF, () => S().getTournaments(), (id, v) => S().updateTournament(id, v), () => { renderTournamentsTab(); renderMetrics(); }));
  wrap('renderFixturesTab', () => addEdit('tbody-fixtures', 'deleteFixtureRow', fF, () => db().fixtures, (id, v) => { const d = db(); Object.assign(d.fixtures.find(x => x.id === id), v); save(d); }, renderFixturesTab));
})();
