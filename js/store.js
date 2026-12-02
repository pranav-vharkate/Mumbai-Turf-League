/* ==========================================================================
   MUMBAI TURF LEAGUE (MTL) - CENTRAL DATA STORE (store.js)
   LocalStorage persistent database with automated fixture generator & CRUD
   ========================================================================== */

const MTL_STORAGE_KEY = 'MTL_LEAGUE_DATABASE_V1';

const INITIAL_SEED_DATA = {
  tournaments: [
    {
      id: 't-1',
      name: 'MTL Premier League S3',
      dates: 'July 5 – Aug 10, 2026',
      location: 'Goregaon Turf Arena, Mumbai',
      maxTeams: 24,
      entryFee: '₹4,000',
      prizePool: '1st: ₹10,000 & Trophy | 2nd: ₹7,000 | 3rd: ₹4,500',
      status: 'Open', // Open, Ongoing, Completed
      format: 'Group Stage',
      description: 'The flagship summer championship featuring top turf teams across Mumbai.'
    },
    {
      id: 't-2',
      name: 'MTL Knockout Cup 2026',
      dates: 'April 14 – April 22, 2026',
      location: 'Andheri Sports Complex, Mumbai',
      maxTeams: 16,
      entryFee: '₹1,500',
      prizePool: '1st: ₹4,500 & Trophy | 2nd: ₹3,500 | 3rd: ₹2,500',
      status: 'Open',
      format: 'Knockout',
      description: 'High-intensity 5-a-side knockouts under floodlights.'
    },
    {
      id: 't-3',
      name: 'MTL Night Blitz 2025',
      dates: 'Sept 15 – Sept 20, 2025',
      location: 'Powai Turf Ground, Mumbai',
      maxTeams: 8,
      entryFee: '₹2,000',
      prizePool: '1st: ₹6,000 & Trophy | 2nd: ₹4,000',
      status: 'Completed',
      format: 'Knockout',
      description: 'Late night turf tournament champion showdown.'
    }
  ],
  teams: [
    {
      id: 'tm-1',
      tournamentId: 't-1',
      teamName: 'FC Bandra',
      captainName: 'Aadesh Sonawane',
      captainPhone: '+91 98765 43210',
      captainEmail: 'aadesh@bandrafc.com',
      instaHandle: '@bandra_fc_official',
      source: 'Instagram',
      status: 'Approved', // Pending, Approved
      submittedAt: '2026-02-10',
      players: [
        { name: 'Aadesh Sonawane', position: 'Forward', jersey: '10', isCaptain: true },
        { name: 'Rohan Sharma', position: 'Midfielder', jersey: '7', isCaptain: false },
        { name: 'Vikram Patel', position: 'Defender', jersey: '4', isCaptain: false },
        { name: 'Sameer Khan', position: 'Goalkeeper', jersey: '1', isCaptain: false },
        { name: 'Karan Malhotra', position: 'Forward', jersey: '9', isCaptain: false },
        { name: 'Sahil Gupta', position: 'Midfielder', jersey: '8', isCaptain: false }
      ]
    },
    {
      id: 'tm-2',
      tournamentId: 't-1',
      teamName: 'Powai United',
      captainName: 'Rahul Verma',
      captainPhone: '+91 98200 11223',
      captainEmail: 'rahul@powaiunited.com',
      instaHandle: '@powai_united',
      source: 'Friends / Word of Mouth',
      status: 'Approved',
      submittedAt: '2026-02-12',
      players: [
        { name: 'Rahul Verma', position: 'Midfielder', jersey: '8', isCaptain: true },
        { name: 'Aditya Singh', position: 'Forward', jersey: '11', isCaptain: false },
        { name: 'Varun Nair', position: 'Defender', jersey: '5', isCaptain: false },
        { name: 'Suraj Mehta', position: 'Goalkeeper', jersey: '1', isCaptain: false },
        { name: 'Anish Deshmukh', position: 'Defender', jersey: '3', isCaptain: false }
      ]
    },
    {
      id: 'tm-3',
      tournamentId: 't-1',
      teamName: 'Andheri Strikers',
      captainName: 'Ketan Josh',
      captainPhone: '+91 99300 44556',
      captainEmail: 'ketan@strikers.in',
      instaHandle: '@andheri_strikers',
      source: 'WhatsApp',
      status: 'Approved',
      submittedAt: '2026-02-14',
      players: [
        { name: 'Ketan Josh', position: 'Forward', jersey: '9', isCaptain: true },
        { name: 'Nikhil Rane', position: 'Midfielder', jersey: '6', isCaptain: false },
        { name: 'Pranav Joshi', position: 'Defender', jersey: '2', isCaptain: false },
        { name: 'Yash Roy', position: 'Goalkeeper', jersey: '12', isCaptain: false }
      ]
    },
    {
      id: 'tm-4',
      tournamentId: 't-1',
      teamName: 'Juhu Strikers',
      captainName: 'Tanmay More',
      captainPhone: '+91 98199 88776',
      captainEmail: 'tanmay@juhu.com',
      instaHandle: '@juhu_strikers_fc',
      source: 'Turf Banner',
      status: 'Approved',
      submittedAt: '2026-02-15',
      players: [
        { name: 'Tanmay More', position: 'Forward', jersey: '7', isCaptain: true },
        { name: 'Harsh Shah', position: 'Midfielder', jersey: '10', isCaptain: false },
        { name: 'Devendra Patil', position: 'Defender', jersey: '15', isCaptain: false },
        { name: 'Chetan Mane', position: 'Goalkeeper', jersey: '1', isCaptain: false }
      ]
    }
  ],
  fixtures: [
    {
      id: 'fix-1',
      tournamentId: 't-1',
      format: 'Knockout',
      roundName: 'Quarter-Final 1',
      team1: 'FC Bandra',
      team2: 'Powai United',
      score1: 3,
      score2: 2,
      date: '2026-04-14',
      time: '18:00',
      venue: 'Andheri Sports Complex - Turf 1',
      status: 'Finished' // Upcoming, Live, Finished
    },
    {
      id: 'fix-2',
      tournamentId: 't-1',
      format: 'Knockout',
      roundName: 'Quarter-Final 2',
      team1: 'Andheri Strikers',
      team2: 'Juhu Strikers',
      score1: 1,
      score2: 0,
      date: '2026-04-14',
      time: '19:15',
      venue: 'Andheri Sports Complex - Turf 2',
      status: 'Finished'
    },
    {
      id: 'fix-3',
      tournamentId: 't-1',
      format: 'Knockout',
      roundName: 'Semi-Final',
      team1: 'FC Bandra',
      team2: 'Andheri Strikers',
      score1: 0,
      score2: 0,
      date: '2026-04-20',
      time: '20:00',
      venue: 'Andheri Sports Complex - Main Turf',
      status: 'Upcoming'
    }
  ],
  gallery: [
    {
      id: 'g-1',
      title: 'MTL Season 2 Champions Celebration',
      category: 'Highlights',
      imageUrl: '../images/gallery/img1.png',
      videoUrl: '',
      tournamentId: 't-1'
    },
    {
      id: 'g-2',
      title: 'FC Bandra vs Powai United Final Action',
      category: 'Match Photos',
      imageUrl: '../images/gallery/mtl_kc_img1.png',
      videoUrl: '',
      tournamentId: 't-1'
    },
    {
      id: 'g-3',
      title: 'Golden Boot Winner Presentation',
      category: 'Awards',
      imageUrl: '../images/gallery/mtl_kc_img3.png',
      videoUrl: '',
      tournamentId: 't-1'
    },
    {
      id: 'g-4',
      title: 'Season 2 Goal of the Tournament',
      category: 'Videos',
      imageUrl: '../images/gallery/new_mtl_kc_img3.png',
      videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
      tournamentId: 't-1'
    }
  ],
  stats: {
    totalMatches: 72,
    totalGoals: 350,
    topScorer: { name: 'Aadesh Sonawane', team: 'FC Bandra', goals: 18 },
    bestGoalkeeper: { name: 'Sameer Khan', team: 'FC Bandra', cleanSheets: 6 },
    mvp: { name: 'Rahul Verma', team: 'Powai United' },
    fairPlay: 'Andheri Strikers'
  }
};

class MTLStore {
  constructor() {
    this._counter = 0;
    this.initStore();
  }

  initStore() {
    let db = null;
    try {
      db = JSON.parse(localStorage.getItem(MTL_STORAGE_KEY));
    } catch (e) {
      db = null;
    }
    // If data is missing or corrupted, reset to seed
    if (!db || typeof db !== 'object') {
      localStorage.setItem(MTL_STORAGE_KEY, JSON.stringify(INITIAL_SEED_DATA));
      return;
    }
    // Repair missing arrays if partially corrupt
    let changed = false;
    ['tournaments', 'teams', 'fixtures', 'gallery', 'contactMessages'].forEach(key => {
      if (!Array.isArray(db[key])) { db[key] = INITIAL_SEED_DATA[key] || []; changed = true; }
    });
    if (!db.stats) { db.stats = INITIAL_SEED_DATA.stats; changed = true; }
    if (changed) localStorage.setItem(MTL_STORAGE_KEY, JSON.stringify(db));
  }

  getData() {
    try {
      const db = JSON.parse(localStorage.getItem(MTL_STORAGE_KEY));
      return db && typeof db === 'object' ? db : INITIAL_SEED_DATA;
    } catch (e) {
      console.error('MTLStore: corrupt data, resetting.', e);
      localStorage.setItem(MTL_STORAGE_KEY, JSON.stringify(INITIAL_SEED_DATA));
      return INITIAL_SEED_DATA;
    }
  }

  // Reset store to seed data (useful for dev/debug)
  resetToSeedData() {
    localStorage.setItem(MTL_STORAGE_KEY, JSON.stringify(INITIAL_SEED_DATA));
  }

  // Unique ID generator (never collides even in tight loops)
  _uid(prefix) {
    return `${prefix}-${Date.now()}-${++this._counter}`;
  }

  saveData(data) {
    localStorage.setItem(MTL_STORAGE_KEY, JSON.stringify(data));
  }

  // --- TOURNAMENTS CRUD ---
  getTournaments() {
    return this.getData().tournaments || [];
  }

  addTournament(tData) {
    const db = this.getData();
    const newTournament = {
      id: 't-' + Date.now(),
      status: 'Open',
      ...tData
    };
    db.tournaments.unshift(newTournament);
    this.saveData(db);
    return newTournament;
  }

  updateTournament(tournamentId, updatedFields) {
    const db = this.getData();
    const index = db.tournaments.findIndex(t => t.id === tournamentId);
    if (index !== -1) {
      db.tournaments[index] = { ...db.tournaments[index], ...updatedFields };
      this.saveData(db);
      return db.tournaments[index];
    }
    return null;
  }

  deleteTournament(tournamentId) {
    const db = this.getData();
    db.tournaments = db.tournaments.filter(t => t.id !== tournamentId);
    // Cascade: also remove teams & fixtures that belong to this tournament
    db.teams = db.teams.filter(t => t.tournamentId !== tournamentId);
    db.fixtures = db.fixtures.filter(f => f.tournamentId !== tournamentId);
    this.saveData(db);
  }

  // --- TEAMS REGISTRATION & MANAGEMENT ---
  getTeams() {
    return this.getData().teams || [];
  }

  registerTeam(teamData) {
    const db = this.getData();
    const newTeam = {
      id: 'tm-' + Date.now(),
      status: 'Pending',
      submittedAt: new Date().toISOString().split('T')[0],
      ...teamData
    };
    db.teams.unshift(newTeam);
    this.saveData(db);
    return newTeam;
  }

  // --- CONTACT MESSAGES ---
  sendContactMessage(msgData) {
    const db = this.getData();
    if (!Array.isArray(db.contactMessages)) db.contactMessages = [];
    const newMessage = {
      id: 'msg-' + Date.now(),
      isResolved: false,
      createdAt: new Date().toISOString(),
      ...msgData
    };
    db.contactMessages.unshift(newMessage);
    this.saveData(db);
    return newMessage;
  }

  updateTeam(teamId, updatedFields) {
    const db = this.getData();
    const index = db.teams.findIndex(t => t.id === teamId);
    if (index !== -1) {
      db.teams[index] = { ...db.teams[index], ...updatedFields };
      this.saveData(db);
      return db.teams[index];
    }
    return null;
  }

  approveTeam(teamId) {
    return this.updateTeam(teamId, { status: 'Approved' });
  }

  unapproveTeam(teamId) {
    return this.updateTeam(teamId, { status: 'Pending' });
  }

  deleteTeam(teamId) {
    const db = this.getData();
    db.teams = db.teams.filter(t => t.id !== teamId);
    this.saveData(db);
  }

  // --- AUTOMATED FIXTURE GENERATOR ---
  generateFixtures(tournamentId, format = 'Knockout') {
    const db = this.getData();
    // Only include teams that explicitly belong to this tournament and are Approved
    const approvedTeams = db.teams
      .filter(t => t.tournamentId === tournamentId && t.status === 'Approved')
      .map(t => t.teamName);

    // Fallback: also check all approved teams if specific tournament has none
    const fallbackTeams = approvedTeams.length < 2
      ? db.teams.filter(t => t.status === 'Approved').map(t => t.teamName)
      : approvedTeams;

    const teamsToUse = fallbackTeams;

    if (teamsToUse.length < 2) {
      throw new Error(`Need at least 2 Approved teams. Only ${teamsToUse.length} found. Approve teams in the Registered Teams tab first.`);
    }

    // Shuffle teams randomly (Fisher-Yates)
    const shuffled = [...teamsToUse];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    const newFixtures = [];
    const today = new Date();

    // Get venue from tournament
    const tournament = db.tournaments.find(t => t.id === tournamentId);
    const venue = tournament ? tournament.location : 'MTL Turf Arena';

    if (format === 'Knockout') {
      let matchNum = 1;
      for (let i = 0; i < shuffled.length; i += 2) {
        if (shuffled[i + 1]) {
          const matchDate = new Date(today);
          matchDate.setDate(today.getDate() + matchNum);

          newFixtures.push({
            id: this._uid('fix'),
            tournamentId: tournamentId,
            format: 'Knockout',
            roundName: `Round 1 — Match ${matchNum}`,
            team1: shuffled[i],
            team2: shuffled[i + 1],
            score1: 0,
            score2: 0,
            date: matchDate.toISOString().split('T')[0],
            time: '18:30',
            venue,
            status: 'Upcoming'
          });
          matchNum++;
        }
      }
    } else {
      // Group Stage: divide into groups of 4 (or 2 if small)
      const groupSize = shuffled.length <= 4 ? 2 : 4;
      const groups = [];
      const labels = 'ABCDEFGH';
      for (let i = 0; i < shuffled.length; i += groupSize) {
        groups.push(shuffled.slice(i, i + groupSize));
      }

      groups.forEach((group, gi) => {
        const label = labels[gi] || String(gi + 1);
        for (let i = 0; i < group.length; i++) {
          for (let j = i + 1; j < group.length; j++) {
            const matchDate = new Date(today);
            matchDate.setDate(today.getDate() + newFixtures.length + 1);
            newFixtures.push({
              id: this._uid('fix'),
              tournamentId,
              format: 'Group Stage',
              roundName: `Group ${label}`,
              team1: group[i],
              team2: group[j],
              score1: 0,
              score2: 0,
              date: matchDate.toISOString().split('T')[0],
              time: '19:00',
              venue,
              status: 'Upcoming'
            });
          }
        }
      });
    }

    // Replace or append fixtures for this tournament
    db.fixtures = db.fixtures.filter(f => f.tournamentId !== tournamentId);
    db.fixtures.push(...newFixtures);
    this.saveData(db);
    return newFixtures;
  }

  // --- MANUAL FIXTURE ADD (e.g. adding a Final after the generator's Round 1) ---
  addFixture(data) {
    const db = this.getData();
    const tournament = db.tournaments.find(t => t.id === data.tournamentId);
    const newFixture = {
      id: this._uid('fix'),
      tournamentId: data.tournamentId,
      format: tournament ? tournament.format : 'Knockout',
      roundName: data.roundName,
      team1: data.team1,
      team2: data.team2,
      score1: 0,
      score2: 0,
      date: data.date,
      time: data.time,
      venue: tournament ? tournament.location : 'MTL Turf Arena',
      status: 'Upcoming'
    };
    db.fixtures.push(newFixture);
    this.saveData(db);
    return newFixture;
  }

  updateFixtureScore(fixtureId, score1, score2, status) {
    const db = this.getData();
    const fix = db.fixtures.find(f => f.id === fixtureId);
    if (fix) {
      fix.score1 = parseInt(score1) || 0;
      fix.score2 = parseInt(score2) || 0;
      fix.status = status;
      this.saveData(db);
    }
  }

  getFixtures() {
    return this.getData().fixtures || [];
  }

  deleteFixture(fixtureId) {
    const db = this.getData();
    db.fixtures = db.fixtures.filter(f => f.id !== fixtureId);
    this.saveData(db);
  }

  getGallery() {
    return this.getData().gallery || [];
  }

  addGalleryItem(item) {
    const db = this.getData();
    const newItem = { id: 'g-' + Date.now(), ...item };
    db.gallery.unshift(newItem);
    this.saveData(db);
    return newItem;
  }

  getStats() {
    return this.getData().stats || {};
  }

  async syncWithApi() {
    if (!window.MTLApi) return;
    try {
      const [tRes, tmRes, fixRes, galRes] = await Promise.all([
        window.MTLApi.getTournaments().catch(() => null),
        window.MTLApi.getTeams().catch(() => null),
        window.MTLApi.getFixtures().catch(() => null),
        window.MTLApi.getGallery().catch(() => null),
      ]);
      const db = this.getData();
      let changed = false;
      if (tRes && Array.isArray(tRes.results) && tRes.results.length) {
        db.tournaments = tRes.results;
        changed = true;
      }
      if (tmRes && Array.isArray(tmRes.results) && tmRes.results.length) {
        db.teams = tmRes.results.map(t => ({
          id: t.id,
          tournamentId: t.tournamentId,
          teamName: t.teamName,
          captainName: t.captainName,
          captainPhone: t.captainPhone || '',
          captainEmail: t.captainEmail || '',
          instaHandle: t.instaHandle || '',
          status: 'Approved',
          players: t.players || []
        }));
        changed = true;
      }
      if (fixRes && Array.isArray(fixRes.results) && fixRes.results.length) {
        db.fixtures = fixRes.results;
        changed = true;
      }
      if (galRes && Array.isArray(galRes.results) && galRes.results.length) {
        db.gallery = galRes.results;
        changed = true;
      }
      if (changed) {
        this.saveData(db);
        window.dispatchEvent(new CustomEvent('mtl-store-synced', { detail: db }));
      }
    } catch (e) {
      console.warn('API sync notice:', e);
    }
  }
}

// Global instance
window.mtlStore = new MTLStore();
if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => window.mtlStore.syncWithApi());
  } else {
    window.mtlStore.syncWithApi();
  }
}
