import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';

// In-memory sample notes for the prototype (FLO-13), reset on every app open. Quotes come from
// public domain books; everything else is made up.

export type NoteKind = 'quote' | 'note' | 'bookmark';

export type Note = {
  id: string;
  kind: NoteKind;
  text: string;
  book?: string;
  /** The room or container that was open when the note was added. */
  place?: { id: string; name: string };
  /** The best guess for an inbox note, offered but never filed without asking. */
  suggestedBook?: string;
  page?: number;
  when: string;
};

export const SampleBooks = [
  'Dune',
  'Frankenstein',
  'Pride and Prejudice',
  'Project Hail Mary',
  'The Hobbit',
  'The Left Hand of Darkness',
] as const;

const sampleNotes: Note[] = [
  {
    id: 'sample-3',
    kind: 'quote',
    text: 'Beware; for I am fearless, and therefore powerful.',
    book: 'Frankenstein',
    page: 172,
    when: 'Today',
  },
  {
    id: 'sample-4',
    kind: 'note',
    text: 'Gender as something a whole society could live without - strange at first, then it stops feeling alien. Want to reread the chapter on kemmer.',
    book: 'The Left Hand of Darkness',
    page: 55,
    when: 'Yesterday',
  },
  {
    id: 'sample-7',
    kind: 'bookmark',
    text: 'Stopped at page 80, right after the trolls.',
    book: 'The Hobbit',
    page: 80,
    when: 'Yesterday',
  },
  {
    id: 'sample-1',
    kind: 'note',
    text: 'Page 112, the part about fear - come back to this one.',
    suggestedBook: 'Dune',
    page: 112,
    when: 'Today',
  },
  {
    id: 'sample-2',
    kind: 'note',
    text: 'Anna says the film leaves out the best chapter.',
    when: 'Yesterday',
  },
  {
    id: 'sample-5',
    kind: 'quote',
    text: 'I declare after all there is no enjoyment like reading!',
    book: 'Pride and Prejudice',
    page: 54,
    when: '12 Dec',
  },
];

/** In the inbox: attached to neither a book nor a place, so the user still has to sort it. */
export function isInInbox(note: Note) {
  return !note.book && !note.place;
}

type NotesContextValue = {
  notes: Note[];
  addNote: (note: Omit<Note, 'id' | 'when'>) => Note;
  removeNote: (id: string) => void;
  fileNote: (id: string, book: string) => void;
};

const NotesContext = createContext<NotesContextValue | null>(null);

let nextId = 1;

export function NotesProvider({ children }: { children: ReactNode }) {
  const [notes, setNotes] = useState<Note[]>(sampleNotes);

  const addNote = useCallback((input: Omit<Note, 'id' | 'when'>) => {
    const note: Note = { ...input, id: `note-${nextId}`, when: 'Just now' };
    nextId += 1;
    setNotes((prev) => [note, ...prev]);
    return note;
  }, []);

  const removeNote = useCallback((id: string) => {
    setNotes((prev) => prev.filter((note) => note.id !== id));
  }, []);

  const fileNote = useCallback((id: string, book: string) => {
    setNotes((prev) =>
      prev.map((note) => (note.id === id ? { ...note, book, suggestedBook: undefined } : note)),
    );
  }, []);

  const value = useMemo(
    () => ({ notes, addNote, removeNote, fileNote }),
    [notes, addNote, removeNote, fileNote],
  );

  return <NotesContext.Provider value={value}>{children}</NotesContext.Provider>;
}

export function useNotes() {
  const context = useContext(NotesContext);
  if (!context) {
    throw new Error('useNotes must be used within a NotesProvider');
  }
  return context;
}
