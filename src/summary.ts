import { addDays, fromDayKey, type Habit } from './habits.ts';

export type HabitWeek = {
  habit: Habit;
  /** Days completed, out of the days the habit existed that week. */
  done: number;
  possible: number;
  /** What to try next week, or null when the habit went well. */
  tip: string | null;
};

export type WeekSummary = {
  start: string;
  end: string;
  finished: boolean;
  rows: HabitWeek[];
  done: number;
  possible: number;
  percent: number;
  wins: HabitWeek[];
  workOn: HabitWeek[];
};

const GOING_WELL = 0.8;
const MAX_FOCUS = 2;

/** The Monday of the week containing `day`. Weeks run Monday to Sunday. */
export function weekStart(day: string): string {
  return addDays(day, -((fromDayKey(day).getDay() + 6) % 7));
}

/** Filling in days from before the habit was added moves its start back. */
export function habitStart(habit: Habit): string {
  return habit.completed.reduce((min, day) => (day < min ? day : min), habit.createdOn);
}

function countDone(habit: Habit, days: string[]): number {
  return days.filter((day) => habit.completed.includes(day)).length;
}

function activeDays(habit: Habit, start: string, today: string): string[] {
  const from = habitStart(habit);
  return Array.from({ length: 7 }, (_, i) => addDays(start, i)).filter(
    (day) => day >= from && day <= today,
  );
}

function tipFor(habit: Habit, days: string[], previousDays: string[]): string | null {
  const done = countDone(habit, days);
  if (done / days.length >= GOING_WELL) return null;
  if (done === 0) return 'Try a tiny version next week. Even two minutes counts.';

  const isWeekend = (day: string) => [0, 6].includes(fromDayKey(day).getDay());
  const missed = days.filter((day) => !habit.completed.includes(day));
  if (missed.length > 1 && missed.every(isWeekend)) {
    return 'You only missed the weekend. Pick a set time for Saturday and Sunday.';
  }
  const before = countDone(habit, previousDays);
  if (previousDays.length === 7 && days.length === 7 && before - done >= 2) {
    return `Down from ${before} days the week before. Think about what got in the way.`;
  }
  if (done / days.length < 0.5) {
    return 'Do it right after something you already do every day, like breakfast.';
  }
  return 'You were close. Aim for one more day next week.';
}

export function summarizeWeek(habits: Habit[], start: string, today: string): WeekSummary {
  const rows: HabitWeek[] = [];
  for (const habit of habits) {
    const days = activeDays(habit, start, today);
    if (days.length === 0) continue;
    rows.push({
      habit,
      done: countDone(habit, days),
      possible: days.length,
      tip: tipFor(habit, days, activeDays(habit, addDays(start, -7), today)),
    });
  }
  const rate = (row: HabitWeek) => row.done / row.possible;
  const done = rows.reduce((sum, row) => sum + row.done, 0);
  const possible = rows.reduce((sum, row) => sum + row.possible, 0);
  const end = addDays(start, 6);
  return {
    start,
    end,
    finished: today > end,
    rows,
    done,
    possible,
    percent: possible ? Math.round((done / possible) * 100) : 0,
    wins: rows.filter((row) => row.tip === null),
    workOn: rows
      .filter((row) => row.tip !== null)
      .sort((a, b) => rate(a) - rate(b))
      .slice(0, MAX_FOCUS),
  };
}

export function headline(percent: number): string {
  if (percent >= 90) return 'Outstanding week!';
  if (percent >= 70) return 'Strong week';
  if (percent >= 40) return 'Good progress';
  return 'A fresh start awaits';
}
