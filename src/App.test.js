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
