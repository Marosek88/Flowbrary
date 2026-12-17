import { StyleSheet, View } from 'react-native';

import { NoteCard } from './note-card';
import { ThemedText } from './themed-text';

import { Spacing } from '@/constants/theme';
import { useNotes } from '@/lib/notes-store';

// Notes attached to one room or container, shown on its page. Renders nothing if there are none.
export function PlaceNotes({ placeId }: { placeId: string }) {
  const { notes, fileNote } = useNotes();
  const placeNotes = notes.filter((note) => note.place?.id === placeId);

  if (placeNotes.length === 0) return null;

  return (
    <View style={styles.section}>
      <ThemedText type="smallBold" themeColor="textSecondary" accessibilityRole="header">
        Notes here
      </ThemedText>
      {placeNotes.map((note) => (
        <NoteCard key={note.id} note={note} onFile={(book) => fileNote(note.id, book)} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: Spacing.two,
    marginTop: Spacing.four,
  },
});
