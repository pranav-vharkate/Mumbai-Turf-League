/* ==========================================================================
   MUMBAI TURF LEAGUE (MTL) - STATS & AWARDS SCRIPTS (stats.js)
   Renders aggregate stats, Golden Boot, Golden Glove, MVP, Fair Play awards
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  renderStatsOverview();
});

function renderStatsOverview() {
  const stats = window.mtlStore.getStats();

  const totalMatchesEl = document.getElementById('stat-total-matches');
  const totalGoalsEl = document.getElementById('stat-total-goals');
  
  if (totalMatchesEl) totalMatchesEl.textContent = stats.totalMatches || 72;
  if (totalGoalsEl) totalGoalsEl.textContent = stats.totalGoals || 350;

  const bootPlayer = document.getElementById('award-boot-player');
  const bootTeam = document.getElementById('award-boot-team');
  const bootGoals = document.getElementById('award-boot-goals');

  if (bootPlayer) bootPlayer.textContent = stats.topScorer?.name || 'Aadesh Sonawane';
  if (bootTeam) bootTeam.textContent = stats.topScorer?.team || 'FC Bandra';
  if (bootGoals) bootGoals.textContent = `${stats.topScorer?.goals || 18} Goals`;

  const glovePlayer = document.getElementById('award-glove-player');
  const gloveTeam = document.getElementById('award-glove-team');

  if (glovePlayer) glovePlayer.textContent = stats.bestGoalkeeper?.name || 'Sameer Khan';
  if (gloveTeam) gloveTeam.textContent = stats.bestGoalkeeper?.team || 'FC Bandra';

  const mvpPlayer = document.getElementById('award-mvp-player');
  const mvpTeam = document.getElementById('award-mvp-team');

  if (mvpPlayer) mvpPlayer.textContent = stats.mvp?.name || 'Rahul Verma';
  if (mvpTeam) mvpTeam.textContent = stats.mvp?.team || 'Powai United';
}

/* Admin-managed tournament stats (from Admin > Tournament Stats) */
document.addEventListener('DOMContentLoaded', () => {
  const list = (window.mtlStore.getData().tournamentStats || []);
  if (!list.length) return;
  const s = list[0], set = (id, v) => { const e = document.getElementById(id); if (e && v) e.textContent = v; };
  set('award-boot-player', s.topScorer); if (s.goals) set('award-boot-goals', s.goals + ' Goals');
  set('award-glove-player', s.bestGoalkeeper); set('award-mvp-player', s.mvp);
  const t = (window.mtlStore.getTournaments().find(x => x.id === s.tournamentId) || {}).name || '';
  const anchor = document.getElementById('award-boot-player'); const sec = anchor && anchor.closest('section');
  if (sec) sec.insertAdjacentHTML('beforebegin', `<section class="section-pad"><div class="container"><div class="mtl-card text-center"><h3 class="text-white">🏆 ${t}</h3><p class="text-success fs-5 mb-1">Winner: ${s.winner || '—'}</p><p class="text-muted mb-1">Runner-up: ${s.runnerUp || '—'}</p><p class="text-muted mb-0">Best Player: ${s.bestPlayer || '—'} · Best Defender: ${s.bestDefender || '—'}</p></div></div></section>`);
});
