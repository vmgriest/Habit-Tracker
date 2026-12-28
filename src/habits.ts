/** Pure habit logic: no React, no storage, so it is easy to test. */

export type Habit = {
  id: string;
  name: string;
  emoji: string;
  color: string;
  /** Local calendar days the habit was completed, as YYYY-MM-DD. */
  completed: string[];
  /** The day the habit was added, so earlier days don't count as missed. */
  createdOn: string;
};

export type HabitDetails = Pick<Habit, 'name' | 'emoji' | 'color'>;

/** Uses local time: a check-in at 11pm belongs to that day, whatever UTC says. */
export function toDayKey(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

export function fromDayKey(key: string): Date {
  const [year, month, day] = key.split('-').map(Number);
  // Noon keeps the date stable when clocks change.
  return new Date(year, month - 1, day, 12);
}

export function addDays(key: string, amount: number): string {
  const date = fromDayKey(key);
  date.setDate(date.getDate() + amount);
  return toDayKey(date);
}

/** The last `count` days, oldest first, ending with `today`. */
export function recentDays(today: string, count: number): string[] {
  return Array.from({ length: count }, (_, i) => addDays(today, i - count + 1));
}

export function toggleDay(habit: Habit, day: string): Habit {
  const completed = habit.completed.includes(day)
    ? habit.completed.filter((d) => d !== day)
    : [...habit.completed, day].sort();
  return { ...habit, completed };
}

/** An unfinished today does not break the streak until the day is over. */
export function currentStreak(completed: string[], today: string): number {
  const done = new Set(completed);
  let day = done.has(today) ? today : addDays(today, -1);
  let streak = 0;
  while (done.has(day)) {
    streak += 1;
    day = addDays(day, -1);
  }
  return streak;
}

export function bestStreak(completed: string[]): number {
  let best = 0;
  let run = 0;
  let previous: string | null = null;
  for (const day of [...new Set(completed)].sort()) {
    run = previous !== null && addDays(previous, 1) === day ? run + 1 : 1;
    best = Math.max(best, run);
    previous = day;
  }
  return best;
}

/** Returns a copy with the item at `from` moved to `to`. */
export function moveItem<T>(items: T[], from: number, to: number): T[] {
  const next = [...items];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

type StoredHabit = Omit<Habit, 'createdOn'> & { createdOn?: string };

/** Habits saved by the first version have no createdOn, but their id starts with a timestamp. */
function withCreatedOn(habit: StoredHabit): Habit {
  if (habit.createdOn) return { ...habit, createdOn: habit.createdOn };
  const time = parseInt(habit.id.split('-')[0], 36);
  const plausible = time > Date.UTC(2020, 0, 1) && time <= Date.now();
  return { ...habit, createdOn: toDayKey(plausible ? new Date(time) : new Date()) };
}

function isHabit(value: unknown): value is StoredHabit {
  if (typeof value !== 'object' || value === null) return false;
  const h = value as Record<string, unknown>;
  return (
    typeof h.id === 'string' &&
    typeof h.name === 'string' &&
    typeof h.emoji === 'string' &&
    typeof h.color === 'string' &&
    Array.isArray(h.completed) &&
    h.completed.every((d) => typeof d === 'string') &&
    (h.createdOn === undefined || typeof h.createdOn === 'string')
  );
}

/** Throws on unreadable data so the caller never overwrites it with an empty list. */
export function parseHabits(raw: string | null): Habit[] {
  if (raw === null) return [];
  const data: unknown = JSON.parse(raw);
  if (!Array.isArray(data) || !data.every(isHabit)) {
    throw new Error('Saved habits are not in the expected format');
  }
  return data.map(withCreatedOn);
}
