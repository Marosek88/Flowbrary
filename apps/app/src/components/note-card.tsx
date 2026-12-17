import Bookmark from 'lucide-react-native/icons/bookmark';
import NotebookPen from 'lucide-react-native/icons/notebook-pen';
import Quote from 'lucide-react-native/icons/quote';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from './themed-text';
import { ThemedView } from './themed-view';

import { Fonts, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { SampleBooks, isInInbox, type Note } from '@/lib/notes-store';

const kindIcons = { quote: Quote, note: NotebookPen, bookmark: Bookmark } as const;

type NoteCardProps = {
  note: Note;
  onFile: (book: string) => void;
};

export function NoteCard({ note, onFile }: NoteCardProps) {
  const theme = useTheme();
  const Icon = kindIcons[note.kind];
  const source =
    [note.book, note.page && `page ${note.page}`, note.place?.name].filter(Boolean).join(', ') ||
    'No book yet';

  return (
    <ThemedView type="backgroundElement" style={styles.card}>
      <ThemedText style={note.kind === 'quote' ? styles.quote : styles.text}>
        {note.kind === 'quote' ? `“${note.text}”` : note.text}
      </ThemedText>
      <View style={styles.meta}>
        <Icon size={16} color={theme.tint} strokeWidth={2} />
        <ThemedText type="smallBold" themeColor="tint" style={styles.source}>
          {source}
        </ThemedText>
        <ThemedText type="small" themeColor="textSecondary">
          {note.when}
        </ThemedText>
      </View>
      {isInInbox(note) && <BookPicker suggestion={note.suggestedBook} onPick={onFile} />}
    </ThemedView>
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
      <ThemedText type="small" themeColor="textSecondary">
        {suggestion && !showAll ? `Is this about ${suggestion}?` : 'Which book is this about?'}
      </ThemedText>
      <View style={styles.choices}>
        {showAll ? (
          SampleBooks.map((book) => (
            <Choice key={book} label={book} onPress={() => onPick(book)} />
          ))
        ) : (
          <>
            {suggestion && <Choice label={`Yes, ${suggestion}`} onPress={() => onPick(suggestion)} />}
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

function Choice({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => pressed && styles.pressed}>
      <ThemedView style={styles.choice}>
        <ThemedText type="smallBold" themeColor="tint">
          {label}
        </ThemedText>
      </ThemedView>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: Spacing.three,
    padding: Spacing.three,
    gap: Spacing.two,
  },
  text: {
    fontSize: 16,
    lineHeight: 23,
  },
  quote: {
    fontFamily: Fonts.serif,
    fontSize: 18,
    lineHeight: 26,
    fontWeight: 400,
  },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  source: {
    flex: 1,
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
    borderRadius: Spacing.five,
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.three,
  },
  pressed: {
    opacity: 0.7,
  },
});
