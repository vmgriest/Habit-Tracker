import { createContext, type ReactNode, useContext, useState } from 'react';
import { type Habit, type HabitDetails, moveItem, parseHabits, toDayKey, toggleDay } from './habits';
import { type Note, parseNotes } from './notes';
import { usePersisted } from './usePersisted';
import { useToday } from './useToday';

const NO_HABITS: Habit[] = [];
const NO_NOTES: Note[] = [];

function parseSeenWeek(raw: string | null): string {
  const data: unknown = raw === null ? '' : JSON.parse(raw);
  return typeof data === 'string' ? data : '';
}

export function newId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function useAppDataState() {
  const today = useToday();
  const habitStore = usePersisted('habits.v1', NO_HABITS, parseHabits);
  const noteStore = usePersisted('notes.v1', NO_NOTES, parseNotes);
  /** The latest week whose finished summary was opened or dismissed. */
  const seenStore = usePersisted('seenSummaryWeek.v1', '', parseSeenWeek);
  /** The week open on the Summary tab. Null means this week. */
  const [summaryWeek, setSummaryWeek] = useState<string | null>(null);

  const setHabits = habitStore.setValue;
  const setNotes = noteStore.setValue;

  return {
    today,
    summaryWeek,
    setSummaryWeek,
    seenWeek: { ready: seenStore.status !== 'loading', value: seenStore.value, set: seenStore.setValue },
    habits: {
      ...habitStore,
      add: (details: HabitDetails) =>
        setHabits((all) => [
          ...all,
          { ...details, id: newId(), completed: [], createdOn: toDayKey(new Date()) },
        ]),
      update: (id: string, details: HabitDetails) =>
        setHabits((all) => all.map((h) => (h.id === id ? { ...h, ...details } : h))),
      remove: (id: string) => setHabits((all) => all.filter((h) => h.id !== id)),
      toggle: (id: string, day: string) =>
        setHabits((all) => all.map((h) => (h.id === id ? toggleDay(h, day) : h))),
      move: (from: number, to: number) => setHabits((all) => moveItem(all, from, to)),
    },
    notes: {
      ...noteStore,
      /** Adds the note, or updates it if the id exists. Newest first. */
      save: (id: string, text: string) =>
        setNotes((all) => [{ id, text, updatedAt: Date.now() }, ...all.filter((n) => n.id !== id)]),
      remove: (id: string) => setNotes((all) => all.filter((n) => n.id !== id)),
    },
  };
}

const AppDataContext = createContext<ReturnType<typeof useAppDataState> | null>(null);

export function AppDataProvider({ children }: { children: ReactNode }) {
  return <AppDataContext.Provider value={useAppDataState()}>{children}</AppDataContext.Provider>;
}

export function useAppData() {
  const data = useContext(AppDataContext);
  if (!data) throw new Error('useAppData must be used inside AppDataProvider');
  return data;
}
