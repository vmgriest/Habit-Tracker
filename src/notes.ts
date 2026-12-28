export type Note = {
  id: string;
  text: string;
  /** Milliseconds since 1970. */
  updatedAt: number;
};

function isNote(value: unknown): value is Note {
  if (typeof value !== 'object' || value === null) return false;
  const n = value as Record<string, unknown>;
  return typeof n.id === 'string' && typeof n.text === 'string' && typeof n.updatedAt === 'number';
}

/** Throws on unreadable data so the caller never overwrites it with an empty list. */
export function parseNotes(raw: string | null): Note[] {
  if (raw === null) return [];
  const data: unknown = JSON.parse(raw);
  if (!Array.isArray(data) || !data.every(isNote)) {
    throw new Error('Saved notes are not in the expected format');
  }
  return data;
}
