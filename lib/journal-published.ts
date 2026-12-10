import entries from './generated/journal-published.json';
import type { JournalEntry } from './djys-journal';

/** Build output contains only eligible, validated published stories. */
const entriesForSite = entries as JournalEntry[];
export type { JournalEntry };
export const readPublishedJournal = () => entriesForSite;
export const findPublishedJournal = (slug: string) => entriesForSite.find((entry) => entry.slug === slug);
