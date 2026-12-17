import Bookmark from 'lucide-react-native/icons/bookmark';
import BookOpen from 'lucide-react-native/icons/book-open';
import Inbox from 'lucide-react-native/icons/inbox';
import MapPin from 'lucide-react-native/icons/map-pin';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from './themed-text';
import { ThemedView } from './themed-view';

import { CardShadow, Fonts, Spacing, Tones } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { SampleBooks, isInInbox, type Note } from '@/lib/notes-store';

type NoteCardProps = {
  note: Note;
  onFile: (book: string) => void;
};

export function NoteCard({ note, onFile }: NoteCardProps) {
  const theme = useTheme();

  return (
    <ThemedView type="card" style={[styles.card, { borderColor: theme.border }]}>
      {note.kind === 'quote' && !isInInbox(note) ? <QuoteBody note={note} /> : <NoteBody note={note} />}
      {isInInbox(note) && <BookPicker suggestion={note.suggestedBook} onPick={onFile} />}
    </ThemedView>
  );
}

function QuoteBody({ note }: { note: Note }) {
  const theme = useTheme();
  const source = [note.book, note.page && `p.${note.page}`].filter(Boolean).join(' · ');

  return (
    <>
      <ThemedText style={[styles.quoteMark, { color: Tones[0].icon }]}>{'“'}</ThemedText>
      <ThemedText style={styles.quote}>{note.text}</ThemedText>
      <View style={styles.footer}>
        <ThemedText themeColor="textSecondary" style={styles.quoteSource}>
          {source}
        </ThemedText>
        <ThemedText type="small" style={{ color: theme.textSecondary }}>
          {note.when}
        </ThemedText>
      </View>
    </>
  );
}

const kinds = {
  note: { label: 'Reading note', icon: BookOpen, tone: Tones[1] },
  bookmark: { label: 'Bookmark', icon: Bookmark, tone: Tones[0] },
  quote: { label: 'Quote', icon: BookOpen, tone: Tones[1] },
  inbox: { label: 'Inbox', icon: Inbox, tone: Tones[1] },
  place: { label: 'Note', icon: MapPin, tone: Tones[0] },
} as const;

function NoteBody({ note }: { note: Note }) {
  const kind = isInInbox(note)
    ? kinds.inbox
    : !note.book && note.place
      ? kinds.place
      : kinds[note.kind];
  const Icon = kind.icon;
  const title = note.book ?? note.place?.name;
  const details = [note.page && `p.${note.page}`, note.book && note.place?.name].filter(Boolean);

  return (
    <>
      <View style={styles.footer}>
        <View style={styles.kind}>
          <Icon size={20} color={kind.tone.icon} strokeWidth={1.75} />
          <View style={[styles.badge, { backgroundColor: kind.tone.background }]}>
            <ThemedText style={[styles.badgeText, { color: kind.tone.icon }]}>{kind.label}</ThemedText>
          </View>
        </View>
        <ThemedText type="small" themeColor="textSecondary">
          {note.when}
        </ThemedText>
      </View>
      {title && (
        <ThemedText style={styles.title}>
          {title}
          {details.length > 0 && (
            <ThemedText themeColor="textSecondary" style={styles.titleDetail}>
              {` · ${details.join(' · ')}`}
            </ThemedText>
          )}
        </ThemedText>
      )}
      <ThemedText themeColor={title ? 'textSecondary' : 'text'} style={styles.body}>
        {note.text}
      </ThemedText>
    </>
  );
}

type BookPickerProps = {
  suggestion?: string;
  onPick: (book: string) => void;
};

function BookPicker({ suggestion, onPick }: BookPickerProps) {
  const [showAll, setShowAll] = useState(false);

  return (
    <View style={styles.picker}>
      <ThemedText type="smallBold">
        {suggestion && !showAll ? `Is this about ${suggestion}?` : 'Which book is this about?'}
      </ThemedText>
      <View style={styles.choices}>
        {showAll ? (
          SampleBooks.map((book) => <Choice key={book} label={book} onPress={() => onPick(book)} />)
        ) : (
          <>
            {suggestion && (
              <Choice primary label={`Yes, ${suggestion}`} onPress={() => onPick(suggestion)} />
            )}
            <Choice
              label={suggestion ? 'Another book' : 'Choose a book'}
              onPress={() => setShowAll(true)}
            />
          </>
        )}
      </View>
    </View>
  );
}

type ChoiceProps = {
  label: string;
  primary?: boolean;
  onPress: () => void;
};

function Choice({ label, primary, onPress }: ChoiceProps) {
  const theme = useTheme();

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.choice,
        primary
          ? { backgroundColor: theme.tint, borderColor: theme.tint }
          : { borderColor: theme.border },
        pressed && styles.pressed,
      ]}>
      <ThemedText type="smallBold" themeColor={primary ? 'background' : 'tint'}>
        {label}
      </ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: Spacing.three + Spacing.one,
    borderWidth: StyleSheet.hairlineWidth,
    padding: Spacing.three,
    gap: Spacing.two,
    boxShadow: CardShadow,
  },
  quoteMark: {
    fontFamily: Fonts.serif,
    fontSize: 44,
    lineHeight: 40,
    fontWeight: 700,
    marginBottom: -Spacing.two,
  },
  quote: {
    fontFamily: Fonts.serif,
    fontStyle: 'italic',
    fontSize: 20,
    lineHeight: 28,
    fontWeight: 400,
  },
  quoteSource: {
    flex: 1,
    fontFamily: Fonts.serif,
    fontStyle: 'italic',
    fontSize: 15,
    lineHeight: 20,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.two,
  },
  kind: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  badge: {
    borderRadius: Spacing.three,
    paddingVertical: Spacing.half,
    paddingHorizontal: Spacing.two + Spacing.half,
  },
  badgeText: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: 600,
  },
  title: {
    fontSize: 17,
    lineHeight: 23,
    fontWeight: 700,
  },
  titleDetail: {
    fontSize: 16,
    fontWeight: 500,
  },
  body: {
    fontSize: 15,
    lineHeight: 22,
  },
  picker: {
    gap: Spacing.two,
    marginTop: Spacing.one,
  },
  choices: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  choice: {
    borderWidth: 1,
    borderRadius: Spacing.five,
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.three,
  },
  pressed: {
    opacity: 0.7,
  },
});
