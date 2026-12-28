import assert from 'node:assert/strict';
import { test } from 'node:test';
import { addDays } from './habits.ts';
import { summarizeWeek, weekStart } from './summary.ts';

const MONDAY = '2026-12-21';
const NEXT_MONDAY = '2026-12-28';
const days = (...offsets) => offsets.map((n) => addDays(MONDAY, n));
const habit = (name, completed, createdOn = '2026-12-01') => ({
  id: name, name, emoji: '', color: '', completed, createdOn,
});
const only = (h, today = NEXT_MONDAY) => summarizeWeek([h], MONDAY, today).rows[0];

test('weeks start on Monday', () => {
  assert.equal(weekStart('2026-12-21'), MONDAY);
  assert.equal(weekStart('2026-12-27'), MONDAY);
  assert.equal(weekStart('2026-12-28'), NEXT_MONDAY);
});

test('totals, wins and focus habits, weakest first', () => {
  const s = summarizeWeek(
    [habit('ok', days(0, 1, 2, 3)), habit('great', days(0, 1, 2, 3, 4, 5, 6)), habit('none', [])],
    MONDAY, NEXT_MONDAY,
  );
  assert.deepEqual([s.done, s.possible, s.percent, s.finished], [11, 21, 52, true]);
  assert.deepEqual(s.wins.map((r) => r.habit.name), ['great']);
  assert.deepEqual(s.workOn.map((r) => r.habit.name), ['none', 'ok']);
});

test('days before a habit existed are not counted as missed', () => {
  assert.equal(only(habit('new', [], addDays(MONDAY, 5))).possible, 2);
  assert.equal(only(habit('backfilled', days(3), addDays(MONDAY, 5))).possible, 4);
  assert.equal(summarizeWeek([habit('later', [], NEXT_MONDAY)], MONDAY, NEXT_MONDAY).rows.length, 0);
});

test('a week in progress only counts days so far', () => {
  const s = summarizeWeek([habit('a', days(0))], MONDAY, addDays(MONDAY, 2));
  assert.deepEqual([s.possible, s.finished], [3, false]);
  assert.equal(summarizeWeek([habit('a', [])], MONDAY, addDays(MONDAY, 6)).finished, false);
});

test('tips match the pattern', () => {
  assert.match(only(habit('a', [])).tip, /tiny version/);
  assert.match(only(habit('a', days(0, 1, 2, 3, 4))).tip, /weekend/);
  assert.match(only(habit('a', days(-7, -6, -5, -4, -3, 0, 2, 4))).tip, /Down from 5/);
  assert.match(only(habit('a', days(0, 2))).tip, /right after/);
  assert.match(only(habit('a', days(0, 2, 4, 6))).tip, /one more day/);
  assert.equal(only(habit('a', days(0, 1, 2, 3, 4, 5))).tip, null);
});
