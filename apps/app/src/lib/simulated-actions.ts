import { SampleBooks, type Note } from './notes-store';

// Stand-in for the planned Bedrock routing: a few keyword rules over the sample books, enough to
// show how the action panel answers. Nothing here is AI and nothing leaves the device.

export type ActionResult = {
  title: string;
  detail: string;
  /** Set when the action should save a note. No `book` or `place` means it goes to the inbox. */
  note?: Omit<Note, 'id' | 'when'>;
};

// `place` is the room or container the user has open, if any.
export function simulateAction(input: string, place?: Note['place']): ActionResult {
  const text = input.trim();
  const lower = text.toLowerCase();
  const book = SampleBooks.find((title) => lower.includes(title.toLowerCase()));
  const pageMatch = lower.match(/\bpage (\d{1,4})\b/);
  const page = pageMatch ? Number(pageMatch[1]) : undefined;

  if (/\b(do i (already )?(own|have)|where('s| is))\b/.test(lower)) {
    return book
      ? { title: `Yes, you own ${book}`, detail: 'Living Room, Main Shelf' }
      : { title: 'Not in your library', detail: 'No book you own matches that.' };
  }

  if (/\blent\b/.test(lower)) {
    const person = text.match(/\bto (\p{Lu}[\p{L}'-]*)/u)?.[1];
    return book
      ? { title: `${book} is lent out`, detail: person ? `With ${person} since today` : 'Since today' }
      : { title: 'Which book did you lend?', detail: 'Try again with the title.' };
  }

  const kind = /\bstopped\b/.test(lower) ? 'bookmark' : /\bquote\b/.test(lower) ? 'quote' : 'note';
  const saved = { kind, text, book, page, place } as const;
  if (!book && place) {
    return { title: `Saved to ${place.name}`, detail: 'It is on this page and in Notes.', note: saved };
  }
  return book
    ? {
        title: `Saved to ${book}${page ? `, page ${page}` : ''}`,
        detail: 'Find it any time in Notes.',
        note: saved,
      }
    : {
        title: 'Saved to your inbox',
        detail: "I'm not sure which book this is about. You can pick one in Notes.",
        note: saved,
      };
}
