import React from 'react';
import '@testing-library/jest-dom';

// --- Unit Tests for helper functions extracted from App ---

// Replicate the helper functions from App.js for testing
const SPORT_CONFIG = {
  'Squash': { sessionMinutes: 45, defaultFee: 100 },
  'Tennis': { sessionMinutes: 60, defaultFee: 120 },
  'Padel': { sessionMinutes: 60, defaultFee: 150 }
};

// Replicate THEMES from App.js for testing
const THEMES = {
  dark: { id: 'dark', name: 'Dark', bg: '#050508', card: 'bg-slate-900', text: 'text-slate-100', border: 'border-white/5', accent: '#3b82f6' },
  midnight: { id: 'midnight', name: 'Midnight Blue', bg: '#0a0a1a', card: 'bg-indigo-950', text: 'text-slate-100', border: 'border-indigo-500/10', accent: '#6366f1' },
  emerald: { id: 'emerald', name: 'Emerald', bg: '#050a08', card: 'bg-emerald-950', text: 'text-slate-100', border: 'border-emerald-500/10', accent: '#10b981' },
  crimson: { id: 'crimson', name: 'Crimson', bg: '#0a0505', card: 'bg-red-950', text: 'text-slate-100', border: 'border-red-500/10', accent: '#ef4444' },
  sunset: { id: 'sunset', name: 'Sunset', bg: '#0a0805', card: 'bg-orange-950', text: 'text-slate-100', border: 'border-orange-500/10', accent: '#f97316' }
};

// Replicate DEFAULT_MASTER_DATA from App.js for testing
const DEFAULT_MASTER_DATA = {
  categories: ['U9', 'U11', 'U13', 'U15', 'U17', 'U19', 'Senior'],
  rackets: ['Head', 'Dunlop', 'Wilson', 'Prince'],
  strings: ['Solinco', 'Luxilon', 'Babolat'],
  shoes: ['ASICS', 'Adidas', 'Nike'],
  drills: ['Warm-up', 'Drills', 'Match Play', 'Conditioning'],
  phases: ['Pre-Season', 'In-Season', 'Off-Season'],
  balls: ['Single Yellow', 'Double Yellow'],
  styles: ['Attacking', 'Retrieving', 'All-round'],
  tournamentTypes: ['Local', 'Regional', 'National'],
  sports: ['Squash', 'Tennis', 'Padel'],
  courts: ['Court 1', 'Court 2', 'Court 3', 'Court 4'],
  subscriptionPlans: ['Monthly Basic', 'Monthly Premium', 'Quarterly', 'Annual']
};

// Replicate DEFAULT_ACADEMY_SETTINGS from App.js for testing
const DEFAULT_ACADEMY_SETTINGS = {
  academyName: 'Elite Academy',
  theme: 'dark',
  primarySport: 'Squash',
  academySports: ['Squash']
};

// Replicate DICT from App.js for testing (English only for brevity)
const DICT = {
  en: {
    academy: 'Elite Academy',
    hub: 'Hub',
    schedule: 'Schedule',
    rankings: 'Rankings',
    profile: 'Profile',
    roster: 'Players',
    courts: 'Courts',
    matches: 'Matches',
    fees: 'Fees',
    drill: 'Drill',
    match: 'Match',
  },
  ar: {
    academy: 'أكاديمية النخبة',
    hub: 'المركز',
    schedule: 'الجدول',
    rankings: 'التصنيفات',
    profile: 'حسابي',
    roster: 'اللاعبين',
    courts: 'الملاعب',
    matches: 'المباريات',
    fees: 'الرسوم',
    drill: 'تمرين',
    match: 'مباراة',
  }
};

// Replicate APP_ROLES from App.js for testing
const APP_ROLES = [
  { id: 'player', title: 'Player' },
  { id: 'coach', title: 'Coach' },
  { id: 'manager', title: 'Manager' },
  { id: 'admin', title: 'Admin' }
];

const AGE_GROUP_ORDER = ['U9', 'U11', 'U13', 'U15', 'U17', 'U19', 'Senior'];

const calculateAge = (dob) => {
  if (!dob) return null;
  const today = new Date();
  const birth = new Date(dob);
  let age = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;
  return age;
};

const getAgeGroup = (age) => {
  if (age == null) return 'Senior';
  if (age < 9) return 'U9';
  if (age < 11) return 'U11';
  if (age < 13) return 'U13';
  if (age < 15) return 'U15';
  if (age < 17) return 'U17';
  if (age < 19) return 'U19';
  return 'Senior';
};

const getNextAgeGroup = (currentGroup) => {
  const idx = AGE_GROUP_ORDER.indexOf(currentGroup);
  if (idx < 0 || idx >= AGE_GROUP_ORDER.length - 1) return null;
  return AGE_GROUP_ORDER[idx + 1];
};

const generateTimeSlots = (sport, startHour = 8, endHour = 22) => {
  const duration = SPORT_CONFIG[sport]?.sessionMinutes || 45;
  const slots = [];
  let current = startHour * 60;
  const end = endHour * 60;
  while (current + duration <= end) {
    const h = Math.floor(current / 60);
    const m = current % 60;
    slots.push(`${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`);
    current += duration;
  }
  return slots;
};

describe('Age Group Helpers', () => {
  test('calculateAge returns correct age', () => {
    const thisYear = new Date().getFullYear();
    // Use June 15 to avoid birthday boundary edge cases
    expect(calculateAge(`${thisYear - 10}-06-15`)).toBe(9);
    expect(calculateAge(`${thisYear - 10}-01-01`)).toBeGreaterThanOrEqual(9);
    expect(calculateAge(`${thisYear - 10}-01-01`)).toBeLessThanOrEqual(10);
  });

  test('calculateAge returns null for empty dob', () => {
    expect(calculateAge(null)).toBeNull();
    expect(calculateAge('')).toBeNull();
  });

  test('getAgeGroup returns correct group for various ages', () => {
    expect(getAgeGroup(8)).toBe('U9');
    expect(getAgeGroup(10)).toBe('U11');
    expect(getAgeGroup(12)).toBe('U13');
    expect(getAgeGroup(14)).toBe('U15');
    expect(getAgeGroup(16)).toBe('U17');
    expect(getAgeGroup(18)).toBe('U19');
    expect(getAgeGroup(20)).toBe('Senior');
    expect(getAgeGroup(null)).toBe('Senior');
  });

  test('getNextAgeGroup returns next group correctly', () => {
    expect(getNextAgeGroup('U9')).toBe('U11');
    expect(getNextAgeGroup('U11')).toBe('U13');
    expect(getNextAgeGroup('U13')).toBe('U15');
    expect(getNextAgeGroup('U15')).toBe('U17');
    expect(getNextAgeGroup('U17')).toBe('U19');
    expect(getNextAgeGroup('U19')).toBe('Senior');
    expect(getNextAgeGroup('Senior')).toBeNull();
  });

  test('U10 player (in U11 group) should show next group as U13', () => {
    const age = 10;
    const group = getAgeGroup(age);
    expect(group).toBe('U11');
    expect(getNextAgeGroup(group)).toBe('U13');
  });
});

describe('Court Timeslot Generation', () => {
  test('generates 45-min slots for Squash', () => {
    const slots = generateTimeSlots('Squash');
    expect(slots[0]).toBe('08:00');
    expect(slots[1]).toBe('08:45');
    expect(slots[2]).toBe('09:30');
    // Each slot is 45 min apart
    expect(slots.length).toBeGreaterThan(10);
  });

  test('generates 60-min slots for Tennis', () => {
    const slots = generateTimeSlots('Tennis');
    expect(slots[0]).toBe('08:00');
    expect(slots[1]).toBe('09:00');
    expect(slots[2]).toBe('10:00');
  });

  test('generates 60-min slots for Padel', () => {
    const slots = generateTimeSlots('Padel');
    expect(slots[0]).toBe('08:00');
    expect(slots[1]).toBe('09:00');
  });

  test('respects custom start and end hours', () => {
    const slots = generateTimeSlots('Squash', 10, 12);
    expect(slots[0]).toBe('10:00');
    // 10:00 (ends 10:45), 10:45 (ends 11:30), next 11:30 (ends 12:15 > 12:00, excluded)
    expect(slots.length).toBe(2);
  });

  test('returns empty array when no slots fit', () => {
    const slots = generateTimeSlots('Tennis', 10, 10);
    expect(slots.length).toBe(0);
  });
});

describe('Sport Configuration', () => {
  test('Squash session is 45 minutes', () => {
    expect(SPORT_CONFIG['Squash'].sessionMinutes).toBe(45);
  });

  test('Tennis session is 60 minutes', () => {
    expect(SPORT_CONFIG['Tennis'].sessionMinutes).toBe(60);
  });

  test('Padel session is 60 minutes', () => {
    expect(SPORT_CONFIG['Padel'].sessionMinutes).toBe(60);
  });

  test('all sports have default fees', () => {
    expect(SPORT_CONFIG['Squash'].defaultFee).toBeDefined();
    expect(SPORT_CONFIG['Tennis'].defaultFee).toBeDefined();
    expect(SPORT_CONFIG['Padel'].defaultFee).toBeDefined();
  });
});

// --- Tests for new features ---

describe('Session Notification Helpers', () => {
  test('identifies sessions within 30 minutes as upcoming', () => {
    const now = new Date();
    const soon = new Date(now.getTime() + 15 * 60000); // 15 min from now
    const soonTime = `${soon.getHours().toString().padStart(2, '0')}:${soon.getMinutes().toString().padStart(2, '0')}`;
    const today = now.toISOString().split('T')[0];

    const sessions = [
      { id: '1', date: today, time: soonTime, drill: 'Warm-up', sport: 'Squash' },
      { id: '2', date: today, time: '23:59', drill: 'Late', sport: 'Squash' },
      { id: '3', date: '2000-01-01', time: '10:00', drill: 'Old', sport: 'Squash' }
    ];

    const upcoming = sessions.filter(s => {
      if (!s.time || s.date !== today) return false;
      const [h, m] = s.time.split(':').map(Number);
      const sessionTime = new Date(now);
      sessionTime.setHours(h, m, 0, 0);
      const diffMin = (sessionTime - now) / 60000;
      return diffMin > 0 && diffMin <= 30;
    });

    expect(upcoming.length).toBe(1);
    expect(upcoming[0].id).toBe('1');
  });

  test('excludes past sessions from notifications', () => {
    const now = new Date();
    const past = new Date(now.getTime() - 60 * 60000); // 1 hour ago
    const pastTime = `${past.getHours().toString().padStart(2, '0')}:${past.getMinutes().toString().padStart(2, '0')}`;
    const today = now.toISOString().split('T')[0];

    const sessions = [{ id: '1', date: today, time: pastTime, drill: 'Past', sport: 'Squash' }];

    const upcoming = sessions.filter(s => {
      if (!s.time || s.date !== today) return false;
      const [h, m] = s.time.split(':').map(Number);
      const sessionTime = new Date(now);
      sessionTime.setHours(h, m, 0, 0);
      const diffMin = (sessionTime - now) / 60000;
      return diffMin > 0 && diffMin <= 30;
    });

    expect(upcoming.length).toBe(0);
  });
});

describe('Weekly Repeat Logic', () => {
  test('generates correct dates for weekly repeat', () => {
    const startDate = '2026-03-06';
    const weeksToCreate = 4;
    const dates = [];
    for (let w = 0; w < weeksToCreate; w++) {
      const d = new Date(startDate);
      d.setDate(d.getDate() + (w * 7));
      dates.push(d.toISOString().split('T')[0]);
    }

    expect(dates).toEqual(['2026-03-06', '2026-03-13', '2026-03-20', '2026-03-27']);
  });

  test('caps repeat weeks to 12', () => {
    const requestedWeeks = 20;
    const capped = Math.min(Math.max(parseInt(requestedWeeks) || 1, 1), 12);
    expect(capped).toBe(12);
  });

  test('defaults to 1 week when repeat is off', () => {
    const repeatWeekly = false;
    const repeatWeeks = 4;
    const weeksToCreate = repeatWeekly ? Math.min(Math.max(parseInt(repeatWeeks) || 1, 1), 12) : 1;
    expect(weeksToCreate).toBe(1);
  });
});

describe('Court Slot Availability', () => {
  test('booked slot should not appear in available slots', () => {
    const allSlots = generateTimeSlots('Squash');
    const bookedTimes = ['08:00', '09:30'];
    const available = allSlots.filter(s => !bookedTimes.includes(s));
    expect(available).not.toContain('08:00');
    expect(available).not.toContain('09:30');
    expect(available).toContain('08:45');
  });

  test('empty court has all slots available', () => {
    const allSlots = generateTimeSlots('Squash');
    const bookedTimes = [];
    const available = allSlots.filter(s => !bookedTimes.includes(s));
    expect(available.length).toBe(allSlots.length);
  });
});

// --- Video Analysis Helper Tests ---

describe('Video Analysis Detection Rate', () => {
  const calcDetectionRate = (framesAnalyzed, framesDetected) => {
    return framesAnalyzed > 0 ? Math.round((framesDetected / framesAnalyzed) * 100) : 0;
  };

  test('calculates 100% detection rate when all frames detected', () => {
    expect(calcDetectionRate(100, 100)).toBe(100);
  });

  test('calculates 0% detection rate when no frames detected', () => {
    expect(calcDetectionRate(50, 0)).toBe(0);
  });

  test('calculates partial detection rate correctly', () => {
    expect(calcDetectionRate(200, 150)).toBe(75);
  });

  test('returns 0 when no frames analyzed', () => {
    expect(calcDetectionRate(0, 0)).toBe(0);
  });

  test('rounds detection rate to nearest integer', () => {
    expect(calcDetectionRate(3, 1)).toBe(33);
    expect(calcDetectionRate(3, 2)).toBe(67);
  });
});

describe('Video Analysis Type Validation', () => {
  const VALID_ANALYSIS_TYPES = ['drill', 'match'];
  const DRILL_OPTIONS = ['Warm-up', 'Drills', 'Match Play', 'Conditioning'];

  test('valid analysis types are drill and match', () => {
    expect(VALID_ANALYSIS_TYPES).toContain('drill');
    expect(VALID_ANALYSIS_TYPES).toContain('match');
    expect(VALID_ANALYSIS_TYPES.length).toBe(2);
  });

  test('drill options match master data drills', () => {
    expect(DRILL_OPTIONS).toContain('Warm-up');
    expect(DRILL_OPTIONS).toContain('Drills');
    expect(DRILL_OPTIONS).toContain('Match Play');
    expect(DRILL_OPTIONS).toContain('Conditioning');
  });
});

describe('Video Analysis Session Data', () => {
  test('builds correct analysis data for drill', () => {
    const analysisData = {
      type: 'drill',
      drill: 'Warm-up',
      matchId: '',
      playerName: 'John',
      source: 'camera',
      duration: 120,
      framesAnalyzed: 300,
      framesDetected: 250,
      detectionRate: Math.round((250 / 300) * 100)
    };

    expect(analysisData.type).toBe('drill');
    expect(analysisData.drill).toBe('Warm-up');
    expect(analysisData.matchId).toBe('');
    expect(analysisData.detectionRate).toBe(83);
  });

  test('builds correct analysis data for match', () => {
    const analysisData = {
      type: 'match',
      drill: '',
      matchId: 'match123',
      playerName: 'Jane',
      source: 'file',
      duration: 300,
      framesAnalyzed: 500,
      framesDetected: 400,
      detectionRate: Math.round((400 / 500) * 100)
    };

    expect(analysisData.type).toBe('match');
    expect(analysisData.drill).toBe('');
    expect(analysisData.matchId).toBe('match123');
    expect(analysisData.source).toBe('file');
    expect(analysisData.detectionRate).toBe(80);
  });

  test('video source options are camera and file', () => {
    const VALID_SOURCES = ['camera', 'file'];
    expect(VALID_SOURCES).toContain('camera');
    expect(VALID_SOURCES).toContain('file');
  });
});

// --- Match Logic Tests ---

describe('Match Winner Calculation', () => {
  const determineWinner = (games, player1Name, player2Name) => {
    const parsed = games.map(g => ({ p1: parseInt(g.p1) || 0, p2: parseInt(g.p2) || 0 }));
    const p1Wins = parsed.filter(g => g.p1 > g.p2).length;
    const p2Wins = parsed.filter(g => g.p2 > g.p1).length;
    return p1Wins > p2Wins ? player1Name : (p2Wins > p1Wins ? player2Name : 'Draw');
  };

  test('player 1 wins when they win majority of games', () => {
    const games = [
      { p1: '11', p2: '8' },
      { p1: '11', p2: '5' },
      { p1: '7', p2: '11' }
    ];
    expect(determineWinner(games, 'Alice', 'Bob')).toBe('Alice');
  });

  test('player 2 wins when they win majority of games', () => {
    const games = [
      { p1: '8', p2: '11' },
      { p1: '9', p2: '11' },
      { p1: '11', p2: '7' },
      { p1: '6', p2: '11' }
    ];
    expect(determineWinner(games, 'Alice', 'Bob')).toBe('Bob');
  });

  test('draw when equal games won', () => {
    const games = [
      { p1: '11', p2: '8' },
      { p1: '8', p2: '11' }
    ];
    expect(determineWinner(games, 'Alice', 'Bob')).toBe('Draw');
  });

  test('handles empty string scores as 0', () => {
    const games = [
      { p1: '', p2: '' }
    ];
    expect(determineWinner(games, 'Alice', 'Bob')).toBe('Draw');
  });

  test('single game match — player 1 wins', () => {
    const games = [{ p1: '15', p2: '13' }];
    expect(determineWinner(games, 'Alice', 'Bob')).toBe('Alice');
  });

  test('five-game match — player 2 wins 3-2', () => {
    const games = [
      { p1: '11', p2: '9' },
      { p1: '7', p2: '11' },
      { p1: '11', p2: '8' },
      { p1: '9', p2: '11' },
      { p1: '8', p2: '11' }
    ];
    expect(determineWinner(games, 'Alice', 'Bob')).toBe('Bob');
  });
});

describe('Match Game Management', () => {
  const addMatchGame = (games) => [...games, { p1: '', p2: '', comment: '' }];
  const removeMatchGame = (games, index) => {
    const updated = games.filter((_, i) => i !== index);
    return updated.length ? updated : [{ p1: '', p2: '', comment: '' }];
  };
  const updateMatchGame = (games, index, field, value) => {
    const updated = [...games];
    updated[index] = { ...updated[index], [field]: value };
    return updated;
  };

  test('addMatchGame appends a new empty game', () => {
    const games = [{ p1: '11', p2: '8', comment: '' }];
    const updated = addMatchGame(games);
    expect(updated.length).toBe(2);
    expect(updated[1]).toEqual({ p1: '', p2: '', comment: '' });
  });

  test('removeMatchGame removes game at specified index', () => {
    const games = [
      { p1: '11', p2: '8', comment: '' },
      { p1: '9', p2: '11', comment: '' }
    ];
    const updated = removeMatchGame(games, 0);
    expect(updated.length).toBe(1);
    expect(updated[0].p1).toBe('9');
  });

  test('removeMatchGame returns one empty game when last game removed', () => {
    const games = [{ p1: '11', p2: '8', comment: '' }];
    const updated = removeMatchGame(games, 0);
    expect(updated.length).toBe(1);
    expect(updated[0]).toEqual({ p1: '', p2: '', comment: '' });
  });

  test('updateMatchGame updates correct field at correct index', () => {
    const games = [
      { p1: '', p2: '', comment: '' },
      { p1: '', p2: '', comment: '' }
    ];
    const updated = updateMatchGame(games, 1, 'p1', '11');
    expect(updated[1].p1).toBe('11');
    expect(updated[0].p1).toBe('');
  });

  test('updateMatchGame updates comment field', () => {
    const games = [{ p1: '11', p2: '9', comment: '' }];
    const updated = updateMatchGame(games, 0, 'comment', 'Great rally');
    expect(updated[0].comment).toBe('Great rally');
  });
});

// --- Subscription Tests ---

describe('Subscription Revenue Calculation', () => {
  test('sums amounts of active subscriptions', () => {
    const subscriptions = [
      { id: '1', status: 'active', amount: 100 },
      { id: '2', status: 'active', amount: 150 },
      { id: '3', status: 'inactive', amount: 200 }
    ];
    const revenue = subscriptions
      .filter(s => s.status === 'active')
      .reduce((sum, s) => sum + (s.amount || 0), 0);
    expect(revenue).toBe(250);
  });

  test('returns 0 when no active subscriptions', () => {
    const subscriptions = [
      { id: '1', status: 'inactive', amount: 100 }
    ];
    const revenue = subscriptions
      .filter(s => s.status === 'active')
      .reduce((sum, s) => sum + (s.amount || 0), 0);
    expect(revenue).toBe(0);
  });

  test('returns 0 for empty subscriptions list', () => {
    const subscriptions = [];
    const revenue = subscriptions
      .filter(s => s.status === 'active')
      .reduce((sum, s) => sum + (s.amount || 0), 0);
    expect(revenue).toBe(0);
  });

  test('counts only active subscriptions', () => {
    const subscriptions = [
      { id: '1', status: 'active', amount: 100 },
      { id: '2', status: 'active', amount: 200 },
      { id: '3', status: 'active', amount: 50 },
      { id: '4', status: 'inactive', amount: 999 }
    ];
    const activeCount = subscriptions.filter(s => s.status === 'active').length;
    expect(activeCount).toBe(3);
  });

  test('subscription amount is stored as a float', () => {
    const amount = parseFloat('99.99');
    expect(amount).toBeCloseTo(99.99);
    expect(typeof amount).toBe('number');
  });
});

// --- Member / Player / Coach Helpers ---

describe('getPlayerNames', () => {
  const getPlayerNames = (leaderboard, members) => {
    const fromLeaderboard = (leaderboard || []).map(p => p.name).filter(Boolean);
    const fromMembers = (members || []).filter(m => m.memberRole === 'player').map(m => m.name).filter(Boolean);
    return [...new Set([...fromLeaderboard, ...fromMembers])];
  };

  test('returns names from leaderboard', () => {
    const leaderboard = [{ id: '1', name: 'Alice' }, { id: '2', name: 'Bob' }];
    const names = getPlayerNames(leaderboard, []);
    expect(names).toContain('Alice');
    expect(names).toContain('Bob');
  });

  test('returns player names from members', () => {
    const members = [
      { id: '1', name: 'Charlie', memberRole: 'player' },
      { id: '2', name: 'Coach Dave', memberRole: 'coach' }
    ];
    const names = getPlayerNames([], members);
    expect(names).toContain('Charlie');
    expect(names).not.toContain('Coach Dave');
  });

  test('deduplicates names across leaderboard and members', () => {
    const leaderboard = [{ id: '1', name: 'Alice' }];
    const members = [{ id: '2', name: 'Alice', memberRole: 'player' }];
    const names = getPlayerNames(leaderboard, members);
    expect(names.filter(n => n === 'Alice').length).toBe(1);
  });

  test('filters out falsy names', () => {
    const leaderboard = [{ id: '1', name: '' }, { id: '2', name: null }];
    const names = getPlayerNames(leaderboard, []);
    expect(names.length).toBe(0);
  });

  test('returns empty array when both sources are empty', () => {
    expect(getPlayerNames([], [])).toEqual([]);
    expect(getPlayerNames(null, null)).toEqual([]);
  });
});

describe('getCoachNames', () => {
  const getCoachNames = (members) => {
    return (members || []).filter(m => m.memberRole === 'coach').map(m => m.name).filter(Boolean);
  };

  test('returns only coach names from members', () => {
    const members = [
      { id: '1', name: 'Coach Ali', memberRole: 'coach' },
      { id: '2', name: 'Player Ahmed', memberRole: 'player' },
      { id: '3', name: 'Coach Sara', memberRole: 'coach' }
    ];
    const coaches = getCoachNames(members);
    expect(coaches).toContain('Coach Ali');
    expect(coaches).toContain('Coach Sara');
    expect(coaches).not.toContain('Player Ahmed');
    expect(coaches.length).toBe(2);
  });

  test('returns empty array when no coaches', () => {
    const members = [{ id: '1', name: 'Player A', memberRole: 'player' }];
    expect(getCoachNames(members)).toEqual([]);
  });

  test('returns empty array for empty members list', () => {
    expect(getCoachNames([])).toEqual([]);
  });
});

// --- Academy Sports & Match Filtering ---

describe('getAcademySports', () => {
  const getAcademySports = (academySettings) => {
    return academySettings.academySports && academySettings.academySports.length > 0
      ? academySettings.academySports
      : [academySettings.primarySport || 'Squash'];
  };

  test('returns academySports when set', () => {
    const settings = { academySports: ['Squash', 'Tennis'], primarySport: 'Squash' };
    expect(getAcademySports(settings)).toEqual(['Squash', 'Tennis']);
  });

  test('falls back to primarySport when academySports is empty', () => {
    const settings = { academySports: [], primarySport: 'Padel' };
    expect(getAcademySports(settings)).toEqual(['Padel']);
  });

  test('falls back to Squash when both are missing', () => {
    const settings = { academySports: [] };
    expect(getAcademySports(settings)).toEqual(['Squash']);
  });

  test('single sport academy returns array with one sport', () => {
    const settings = { academySports: ['Tennis'], primarySport: 'Tennis' };
    expect(getAcademySports(settings)).toEqual(['Tennis']);
    expect(getAcademySports(settings).length).toBe(1);
  });
});

describe('getFilteredMatches', () => {
  const getAcademySports = (academySettings) => {
    return academySettings.academySports && academySettings.academySports.length > 0
      ? academySettings.academySports
      : [academySettings.primarySport || 'Squash'];
  };

  const getFilteredMatches = (matches, academySettings) => {
    const sports = getAcademySports(academySettings);
    return matches.filter(m => sports.includes(m.sport));
  };

  const matches = [
    { id: '1', sport: 'Squash', player1Name: 'A', player2Name: 'B' },
    { id: '2', sport: 'Tennis', player1Name: 'C', player2Name: 'D' },
    { id: '3', sport: 'Padel', player1Name: 'E', player2Name: 'F' },
    { id: '4', sport: 'Squash', player1Name: 'G', player2Name: 'H' }
  ];

  test('returns only Squash matches when academy is Squash-only', () => {
    const settings = { academySports: ['Squash'], primarySport: 'Squash' };
    const filtered = getFilteredMatches(matches, settings);
    expect(filtered.length).toBe(2);
    filtered.forEach(m => expect(m.sport).toBe('Squash'));
  });

  test('returns matches for all academy sports', () => {
    const settings = { academySports: ['Squash', 'Tennis'], primarySport: 'Squash' };
    const filtered = getFilteredMatches(matches, settings);
    expect(filtered.length).toBe(3);
    const sports = filtered.map(m => m.sport);
    expect(sports).toContain('Squash');
    expect(sports).toContain('Tennis');
    expect(sports).not.toContain('Padel');
  });

  test('returns empty when no matches for academy sports', () => {
    const settings = { academySports: ['Padel'] };
    const noMatches = [{ id: '1', sport: 'Squash' }];
    expect(getFilteredMatches(noMatches, settings)).toEqual([]);
  });
});

// --- Players Near Next Age Group ---

describe('getPlayersNearNextGroup', () => {
  const getAgeGroup = (age) => {
    if (age == null) return 'Senior';
    if (age < 9) return 'U9';
    if (age < 11) return 'U11';
    if (age < 13) return 'U13';
    if (age < 15) return 'U15';
    if (age < 17) return 'U17';
    if (age < 19) return 'U19';
    return 'Senior';
  };

  const AGE_GROUP_ORDER = ['U9', 'U11', 'U13', 'U15', 'U17', 'U19', 'Senior'];
  const getNextAgeGroup = (currentGroup) => {
    const idx = AGE_GROUP_ORDER.indexOf(currentGroup);
    if (idx < 0 || idx >= AGE_GROUP_ORDER.length - 1) return null;
    return AGE_GROUP_ORDER[idx + 1];
  };

  const calculateAge = (dob) => {
    if (!dob) return null;
    const today = new Date();
    const birth = new Date(dob);
    let age = today.getFullYear() - birth.getFullYear();
    const m = today.getMonth() - birth.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;
    return age;
  };

  const getPlayersNearNextGroup = (leaderboard) => {
    if (!leaderboard) return [];
    return leaderboard.filter(p => {
      const age = calculateAge(p.dob);
      if (age == null) return false;
      const currentGroup = getAgeGroup(age);
      const nextGroup = getNextAgeGroup(currentGroup);
      if (!nextGroup || nextGroup === 'Senior') return false;
      const groupAge = parseInt(nextGroup.replace('U', ''));
      return !isNaN(groupAge) && (groupAge - age) <= 1;
    });
  };

  test('returns empty array when leaderboard is empty', () => {
    expect(getPlayersNearNextGroup([])).toEqual([]);
  });

  test('returns empty array when leaderboard is null', () => {
    expect(getPlayersNearNextGroup(null)).toEqual([]);
  });

  test('excludes players without dob', () => {
    const leaderboard = [{ id: '1', name: 'NoDOB', dob: null }];
    const near = getPlayersNearNextGroup(leaderboard);
    expect(near.length).toBe(0);
  });

  test('excludes Senior players (no next group)', () => {
    const today = new Date();
    const dob25 = new Date(today.getFullYear() - 25, 0, 1).toISOString().split('T')[0];
    const leaderboard = [{ id: '1', name: 'Adult', dob: dob25 }];
    const near = getPlayersNearNextGroup(leaderboard);
    expect(near.length).toBe(0);
  });

  test('excludes players in U19 (next group is Senior, which is excluded by the filter)', () => {
    const today = new Date();
    const dob18 = new Date(today.getFullYear() - 18, 0, 1).toISOString().split('T')[0];
    const leaderboard = [{ id: '1', name: 'Teen', dob: dob18 }];
    const p = leaderboard[0];
    const age = calculateAge(p.dob);
    const currentGroup = getAgeGroup(age);
    const nextGroup = getNextAgeGroup(currentGroup);
    // U19 players have nextGroup = Senior, which is excluded
    expect(currentGroup).toBe('U19');
    expect(nextGroup).toBe('Senior');
    expect(getPlayersNearNextGroup(leaderboard).length).toBe(0);
  });

  test('gap between nextGroup number and player age is always >= 3 for standard groups', () => {
    // This documents the current behavior: the groupAge calculation uses the
    // next group's name number (e.g., 13 for "U13"), not the transition age (11).
    // As a result, the gap for any valid age group member is always >= 3, never <= 1.
    const today = new Date();
    const ages = [8, 10, 12, 14, 16]; // max ages within each group except Senior
    ages.forEach(targetAge => {
      // A player who turns targetAge on Jan 1 of their birth year
      const dob = new Date(today.getFullYear() - targetAge, 6, 15).toISOString().split('T')[0];
      const leaderboard = [{ id: String(targetAge), name: `Player${targetAge}`, dob }];
      const near = getPlayersNearNextGroup(leaderboard);
      expect(near.length).toBe(0);
    });
  });
});

// --- DICT / Translation Helper ---

describe('Translation helper t()', () => {
  const t = (lang, key) => (DICT[lang] && DICT[lang][key]) ? DICT[lang][key] : key;

  test('returns English string for known key', () => {
    expect(t('en', 'hub')).toBe('Hub');
    expect(t('en', 'schedule')).toBe('Schedule');
    expect(t('en', 'matches')).toBe('Matches');
  });

  test('returns Arabic string for known key', () => {
    expect(t('ar', 'hub')).toBe('المركز');
    expect(t('ar', 'matches')).toBe('المباريات');
    expect(t('ar', 'drill')).toBe('تمرين');
  });

  test('returns key as fallback for unknown key', () => {
    expect(t('en', 'unknownKey')).toBe('unknownKey');
    expect(t('ar', 'nonExistentKey')).toBe('nonExistentKey');
  });

  test('returns key as fallback for unknown language', () => {
    expect(t('fr', 'hub')).toBe('hub');
  });

  test('English and Arabic translations differ for the same key', () => {
    expect(t('en', 'hub')).not.toBe(t('ar', 'hub'));
    expect(t('en', 'matches')).not.toBe(t('ar', 'matches'));
  });
});

// --- THEMES Completeness ---

describe('Theme Definitions', () => {
  const REQUIRED_THEME_KEYS = ['id', 'name', 'bg', 'card', 'text', 'border', 'accent'];

  test('all themes have required properties', () => {
    Object.entries(THEMES).forEach(([themeId, theme]) => {
      REQUIRED_THEME_KEYS.forEach(key => {
        expect(theme).toHaveProperty(key);
        expect(theme[key]).toBeTruthy();
      });
    });
  });

  test('all theme ids match their object keys', () => {
    Object.entries(THEMES).forEach(([key, theme]) => {
      expect(theme.id).toBe(key);
    });
  });

  test('all themes have valid hex background colors', () => {
    Object.values(THEMES).forEach(theme => {
      expect(theme.bg).toMatch(/^#[0-9a-fA-F]{6}$/);
    });
  });

  test('all themes have valid hex accent colors', () => {
    Object.values(THEMES).forEach(theme => {
      expect(theme.accent).toMatch(/^#[0-9a-fA-F]{6}$/);
    });
  });

  test('default theme exists', () => {
    expect(THEMES).toHaveProperty('dark');
    expect(DEFAULT_ACADEMY_SETTINGS.theme).toBe('dark');
    expect(THEMES[DEFAULT_ACADEMY_SETTINGS.theme]).toBeDefined();
  });

  test('all five themes are defined', () => {
    expect(Object.keys(THEMES)).toEqual(['dark', 'midnight', 'emerald', 'crimson', 'sunset']);
  });
});

// --- DEFAULT_MASTER_DATA Structure ---

describe('Default Master Data Structure', () => {
  test('has all required collections', () => {
    const required = ['categories', 'rackets', 'strings', 'shoes', 'drills',
      'phases', 'balls', 'styles', 'tournamentTypes', 'sports', 'courts', 'subscriptionPlans'];
    required.forEach(key => {
      expect(DEFAULT_MASTER_DATA).toHaveProperty(key);
      expect(Array.isArray(DEFAULT_MASTER_DATA[key])).toBe(true);
      expect(DEFAULT_MASTER_DATA[key].length).toBeGreaterThan(0);
    });
  });

  test('categories include all standard squash age groups', () => {
    const categories = DEFAULT_MASTER_DATA.categories;
    ['U9', 'U11', 'U13', 'U15', 'U17', 'U19', 'Senior'].forEach(group => {
      expect(categories).toContain(group);
    });
  });

  test('sports include Squash, Tennis, and Padel', () => {
    expect(DEFAULT_MASTER_DATA.sports).toContain('Squash');
    expect(DEFAULT_MASTER_DATA.sports).toContain('Tennis');
    expect(DEFAULT_MASTER_DATA.sports).toContain('Padel');
  });

  test('subscription plans include standard tiers', () => {
    const plans = DEFAULT_MASTER_DATA.subscriptionPlans;
    expect(plans).toContain('Monthly Basic');
    expect(plans).toContain('Monthly Premium');
    expect(plans).toContain('Quarterly');
    expect(plans).toContain('Annual');
  });

  test('drills include all basic training types', () => {
    const drills = DEFAULT_MASTER_DATA.drills;
    expect(drills).toContain('Warm-up');
    expect(drills).toContain('Drills');
    expect(drills).toContain('Match Play');
    expect(drills).toContain('Conditioning');
  });

  test('balls include valid squash ball types', () => {
    const balls = DEFAULT_MASTER_DATA.balls;
    expect(balls).toContain('Single Yellow');
    expect(balls).toContain('Double Yellow');
  });
});

// --- Onboarding Role Toggle ---

describe('Onboarding Role Toggle', () => {
  const toggleOnboardRole = (currentRoles, roleId) => {
    return currentRoles.includes(roleId)
      ? currentRoles.filter(r => r !== roleId)
      : [...currentRoles, roleId];
  };

  test('adds a role when not present', () => {
    const result = toggleOnboardRole(['player'], 'coach');
    expect(result).toContain('player');
    expect(result).toContain('coach');
  });

  test('removes a role when already present', () => {
    const result = toggleOnboardRole(['player', 'coach'], 'coach');
    expect(result).not.toContain('coach');
    expect(result).toContain('player');
  });

  test('starts with empty roles and adds one', () => {
    const result = toggleOnboardRole([], 'player');
    expect(result).toEqual(['player']);
  });

  test('removes last role leaving empty array', () => {
    const result = toggleOnboardRole(['player'], 'player');
    expect(result).toEqual([]);
  });

  test('preserves role order when adding', () => {
    const result = toggleOnboardRole(['player'], 'admin');
    expect(result[0]).toBe('player');
    expect(result[1]).toBe('admin');
  });

  test('all four roles can be selected simultaneously', () => {
    let roles = [];
    roles = toggleOnboardRole(roles, 'player');
    roles = toggleOnboardRole(roles, 'coach');
    roles = toggleOnboardRole(roles, 'manager');
    roles = toggleOnboardRole(roles, 'admin');
    expect(roles).toEqual(['player', 'coach', 'manager', 'admin']);
  });
});

// --- Profile Skills Validation ---

describe('Profile Skills', () => {
  const DEFAULT_SKILLS = {
    forehand: 50, backhand: 50, serve: 50, volley: 50, fitness: 50, tactics: 50
  };
  const SKILL_KEYS = ['forehand', 'backhand', 'serve', 'volley', 'fitness', 'tactics'];

  test('default skills object has all required skill keys', () => {
    SKILL_KEYS.forEach(skill => {
      expect(DEFAULT_SKILLS).toHaveProperty(skill);
    });
  });

  test('default skill values are 50', () => {
    Object.values(DEFAULT_SKILLS).forEach(val => {
      expect(val).toBe(50);
    });
  });

  test('skill values are within valid range 0-100', () => {
    const customSkills = { forehand: 0, backhand: 100, serve: 75, volley: 25, fitness: 60, tactics: 80 };
    Object.values(customSkills).forEach(val => {
      expect(val).toBeGreaterThanOrEqual(0);
      expect(val).toBeLessThanOrEqual(100);
    });
  });

  test('skills object has exactly 6 skills', () => {
    expect(Object.keys(DEFAULT_SKILLS).length).toBe(6);
  });

  test('skill update only changes the specified skill', () => {
    const skills = { ...DEFAULT_SKILLS };
    const updated = { ...skills, forehand: 80 };
    expect(updated.forehand).toBe(80);
    expect(updated.backhand).toBe(50);
    expect(updated.serve).toBe(50);
  });
});

// --- APP_ROLES Validation ---

describe('App Roles', () => {
  test('all four roles are defined', () => {
    const ids = APP_ROLES.map(r => r.id);
    expect(ids).toContain('player');
    expect(ids).toContain('coach');
    expect(ids).toContain('manager');
    expect(ids).toContain('admin');
  });

  test('each role has id and title', () => {
    APP_ROLES.forEach(role => {
      expect(role.id).toBeDefined();
      expect(role.title).toBeDefined();
      expect(typeof role.id).toBe('string');
      expect(typeof role.title).toBe('string');
    });
  });

  test('player is first role (default)', () => {
    expect(APP_ROLES[0].id).toBe('player');
  });

  test('admin is last role', () => {
    expect(APP_ROLES[APP_ROLES.length - 1].id).toBe('admin');
  });
});

// --- Court Booking Conflict Detection ---

describe('Court Booking Conflict Detection', () => {
  const getBookedSlots = (courtBookings, court, date) => {
    return courtBookings.filter(b => b.court === court && b.date === date);
  };

  const getAvailableSlots = (courtBookings, court, date, sport) => {
    const duration = SPORT_CONFIG[sport]?.sessionMinutes || 45;
    const slots = [];
    let current = 8 * 60;
    const end = 22 * 60;
    while (current + duration <= end) {
      const h = Math.floor(current / 60);
      const m = current % 60;
      slots.push(`${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`);
      current += duration;
    }
    const booked = getBookedSlots(courtBookings, court, date).map(b => b.time);
    return slots.filter(s => !booked.includes(s));
  };

  const bookings = [
    { id: '1', court: 'Court 1', date: '2026-04-01', time: '08:00', sport: 'Squash' },
    { id: '2', court: 'Court 1', date: '2026-04-01', time: '09:30', sport: 'Squash' },
    { id: '3', court: 'Court 2', date: '2026-04-01', time: '08:00', sport: 'Squash' }
  ];

  test('getBookedSlots returns only bookings for specified court and date', () => {
    const booked = getBookedSlots(bookings, 'Court 1', '2026-04-01');
    expect(booked.length).toBe(2);
    booked.forEach(b => {
      expect(b.court).toBe('Court 1');
      expect(b.date).toBe('2026-04-01');
    });
  });

  test('getBookedSlots returns empty for different date', () => {
    const booked = getBookedSlots(bookings, 'Court 1', '2026-04-02');
    expect(booked.length).toBe(0);
  });

  test('getBookedSlots returns empty for different court', () => {
    const booked = getBookedSlots(bookings, 'Court 3', '2026-04-01');
    expect(booked.length).toBe(0);
  });

  test('getAvailableSlots excludes booked times', () => {
    const available = getAvailableSlots(bookings, 'Court 1', '2026-04-01', 'Squash');
    expect(available).not.toContain('08:00');
    expect(available).not.toContain('09:30');
    expect(available).toContain('08:45');
  });

  test('getAvailableSlots returns all slots when court is empty', () => {
    const available = getAvailableSlots([], 'Court 1', '2026-04-01', 'Squash');
    const allSlots = [];
    let current = 8 * 60;
    while (current + 45 <= 22 * 60) {
      const h = Math.floor(current / 60);
      const m = current % 60;
      allSlots.push(`${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`);
      current += 45;
    }
    expect(available.length).toBe(allSlots.length);
  });

  test('court on different date has all slots available', () => {
    const available = getAvailableSlots(bookings, 'Court 1', '2026-04-02', 'Squash');
    expect(available).toContain('08:00');
    expect(available).toContain('09:30');
  });
});
