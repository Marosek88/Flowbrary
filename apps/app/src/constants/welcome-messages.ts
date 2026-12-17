// Shown on the welcome splash (the Home tab) - one picked at random each time the screen mounts.
// Mix of sincere and quirky, all book-lover / librarian flavored, per the 2026-12-17 design chat.
export const WelcomeMessages = [
  'Welcome back to the stacks.',
  'Every book you own, finally findable.',
  'Hello, fellow hoarder of books.',
  'Your shelves called. They missed you.',
  'Ready to remember where you put that book?',
  'A library is just a wish list you already fulfilled.',
  'Come in - the shelves are judgment-free.',
  "Somewhere in here is the book you've been looking for.",
  'Welcome, keeper of too many books (no such thing).',
  'Your personal librarian is on duty.',
  "Let's go find out what's actually on that shelf.",
  "Books unite. Boxes, not so much. Let's fix that.",
  'Home is where the books are.',
  'Another day, another pile to catalog.',
  'You, but with a photographic memory for your shelves.',
  "Welcome back - your to-be-shelved pile is still there.",
  'Good to see you. The books missed you too.',
  'One room, one shelf, one box at a time.',
  "Let's turn that chaos into a card catalog.",
  'Your library awaits - no overdue fines here.',
] as const;

export function pickWelcomeMessage(): string {
  return WelcomeMessages[Math.floor(Math.random() * WelcomeMessages.length)];
}
