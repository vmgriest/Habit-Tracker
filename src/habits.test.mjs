import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  addDays, bestStreak, currentStreak, moveItem, parseHabits, recentDays, toDayKey, toggleDay,
} from './habits.ts';

const habit = { id: '1', name: 'Read', emoji: '📚', color: '#000', completed: [], createdOn: '2026-01-01' };

test('day keys use the local date, even late at night', () => {
  assert.equal(toDayKey(new Date(2026, 0, 5, 23, 59)), '2026-01-05');
  assert.equal(toDayKey(new Date(2026, 0, 5, 0, 1)), '2026-01-05');
});

test('addDays crosses months, years, leap days and clock changes', () => {
  assert.equal(addDays('2026-12-31', 1), '2027-01-01');
  assert.equal(addDays('2028-02-28', 1), '2028-02-29');
  let day = '2026-01-01';
  for (let i = 0; i < 365; i += 1) day = addDays(day, 1);
  assert.equal(day, '2027-01-01');
});

test('recentDays ends with today', () => {
  assert.deepEqual(recentDays('2026-03-01', 3), ['2026-02-27', '2026-02-28', '2026-03-01']);
});

test('toggleDay adds, removes, and does not mutate', () => {
  const on = toggleDay(habit, '2026-01-02');
  assert.deepEqual(on.completed, ['2026-01-02']);
  assert.deepEqual(toggleDay(on, '2026-01-02').completed, []);
  assert.deepEqual(habit.completed, []);
});

test('current streak survives an unfinished today but not a missed yesterday', () => {
  const done = ['2026-01-01', '2026-01-02', '2026-01-03'];
  assert.equal(currentStreak(done, '2026-01-03'), 3);
  assert.equal(currentStreak(done, '2026-01-04'), 3);
  assert.equal(currentStreak(done, '2026-01-05'), 0);
  assert.equal(currentStreak([], '2026-01-05'), 0);
});

test('best streak finds the longest run', () => {
  assert.equal(bestStreak([]), 0);
  assert.equal(bestStreak(['2026-01-09', '2026-01-01', '2026-01-02', '2026-01-03']), 3);
});

test('parseHabits accepts good data and rejects damaged data', () => {
  assert.deepEqual(parseHabits(null), []);
  assert.deepEqual(parseHabits(JSON.stringify([habit])), [habit]);
  assert.throws(() => parseHabits('{nope'));
  assert.throws(() => parseHabits('[{"id":1}]'));
});

test('habits saved before createdOn existed get it from their id', () => {
  const { createdOn, ...old } = habit;
  const id = `${new Date(2026, 1, 3, 9).getTime().toString(36)}-abc123`;
  assert.equal(parseHabits(JSON.stringify([{ ...old, id }]))[0].createdOn, '2026-02-03');
});

test('moveItem reorders without mutating', () => {
  const items = ['a', 'b', 'c'];
  assert.deepEqual(moveItem(items, 0, 2), ['b', 'c', 'a']);
  assert.deepEqual(moveItem(items, 2, 0), ['c', 'a', 'b']);
  assert.deepEqual(items, ['a', 'b', 'c']);
});
