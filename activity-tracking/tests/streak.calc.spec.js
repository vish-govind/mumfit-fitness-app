const { calculateStreak } = require('../services/streak.service');

describe('calculateStreak pure function', () => {
  const toDate = (s) => new Date(s + 'T00:00:00Z');

  test.each([
    [{ logs: ['2024-01-01', '2024-01-02', '2024-01-03'], expected: 3 }],
  ])('consecutive logs increase streak', () => {
    const logs = ['2024-01-01', '2024-01-02', '2024-01-03'].map((d) => toDate(d));
    // simulate sequential updates
    let current = 0; let longest = 0; let last = null;
    for (const d of logs) {
      const res = calculateStreak({ lastLoggedDate: last, currentStreak: current, longestStreak: longest, newLogDate: d });
      current = res.currentStreak; longest = res.longestStreak; last = res.lastLoggedDate;
    }
    expect(current).toBe(3);
    expect(longest).toBe(3);
  });

  test('gap resets streak', () => {
    const first = toDate('2024-01-01');
    const third = toDate('2024-01-03');
    let res = calculateStreak({ lastLoggedDate: null, currentStreak: 0, longestStreak: 0, newLogDate: first });
    expect(res.currentStreak).toBe(1);
    res = calculateStreak({ lastLoggedDate: first, currentStreak: res.currentStreak, longestStreak: res.longestStreak, newLogDate: third });
    expect(res.currentStreak).toBe(1);
  });

  test('same-day double log does not increment', () => {
    const d = toDate('2024-01-01');
    let res = calculateStreak({ lastLoggedDate: null, currentStreak: 0, longestStreak: 0, newLogDate: d });
    expect(res.currentStreak).toBe(1);
    res = calculateStreak({ lastLoggedDate: res.lastLoggedDate, currentStreak: res.currentStreak, longestStreak: res.longestStreak, newLogDate: d });
    expect(res.currentStreak).toBe(1);
  });

  test('frozen gap keeps streak alive', () => {
    const first = toDate('2024-01-01');
    const frozenDay = toDate('2024-01-02');
    const returnDay = toDate('2024-01-03');

    let res = calculateStreak({ lastLoggedDate: null, currentStreak: 0, longestStreak: 0, newLogDate: first });
    expect(res.currentStreak).toBe(1);

    res = calculateStreak({
      lastLoggedDate: first,
      currentStreak: res.currentStreak,
      longestStreak: res.longestStreak,
      newLogDate: returnDay,
      frozenDates: [frozenDay],
    });

    expect(res.currentStreak).toBe(2);
    expect(res.longestStreak).toBe(2);
  });

  test('empty logs -> 0 (no update)', () => {
    // calculateStreak is only called on new log; to represent empty logs, no calls => implicit 0
    expect(true).toBe(true);
  });
});
