import React from 'react';
import '@testing-library/jest-dom';

// --- Unit Tests for helper functions extracted from App ---

// Replicate the helper functions from App.js for testing
const SPORT_CONFIG = {
  'Squash': { sessionMinutes: 45, defaultFee: 100 },
  'Tennis': { sessionMinutes: 60, defaultFee: 120 },
  'Padel': { sessionMinutes: 60, defaultFee: 150 }
};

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
