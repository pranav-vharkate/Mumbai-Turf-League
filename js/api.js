/* MTL API client. Works seamlessly via http://127.0.0.1:8000 and local files. */
window.MTLApi = (() => {
  const isFile = typeof window !== 'undefined' && window.location && window.location.protocol === 'file:';
  const base = window.MTL_API_BASE || (isFile ? 'http://127.0.0.1:8000/api' : '/api');

  function cookie(name) {
    if (typeof document === 'undefined') return '';
    const item = document.cookie.split('; ').find(row => row.startsWith(`${name}=`));
    return item ? decodeURIComponent(item.split('=').slice(1).join('=')) : '';
  }

  async function get(path) {
    const url = `${base}${path}`;
    const response = await fetch(url);
    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      throw new Error(err.error || 'Failed to fetch data from MTL database.');
    }
    return response.json();
  }

  async function post(path, data) {
    const url = `${base}${path}`;
    const headers = { 'Content-Type': 'application/json' };
    const csrfToken = cookie('csrftoken');
    if (csrfToken) {
      headers['X-CSRFToken'] = csrfToken;
    }

    const response = await fetch(url, {
      method: 'POST',
      headers: headers,
      body: JSON.stringify(data)
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(result.error || 'The request could not be completed.');
    return result;
  }

  return {
    health: () => get('/health/'),
    getTournaments: () => get('/tournaments/'),
    getTeams: () => get('/teams/'),
    getFixtures: (tournamentId) => get(tournamentId ? `/fixtures/?tournament_id=${encodeURIComponent(tournamentId)}` : '/fixtures/'),
    getGallery: (category) => get(category ? `/gallery/?category=${encodeURIComponent(category)}` : '/gallery/'),
    getAnnouncements: () => get('/announcements/'),
    registerTeam: data => post('/registrations/', data),
    sendContactMessage: data => post('/contact-messages/', data),
    generateFixtures: (tournamentId, format) => post(`/tournaments/${tournamentId}/generate-fixtures/`, { format })
  };
})();
