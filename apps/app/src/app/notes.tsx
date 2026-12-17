import { useState } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { NoteCard } from '@/components/note-card';
import { TabScreen } from '@/components/tab-screen';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { isInInbox, useNotes, type Note } from '@/lib/notes-store';

type Filter = 'all' | 'quotes' | 'notes' | 'inbox';

const filters: { id: Filter; label: string; matches: (note: Note) => boolean; empty: string }[] = [
  {
    id: 'all',
    label: 'All',
    matches: () => true,
    empty: 'No notes yet. Tap the sparkle button to add the first one.',
  },
  {
    id: 'quotes',
    label: 'Quotes',
    matches: (note) => !isInInbox(note) && note.kind === 'quote',
    empty: 'No quotes yet. Tap the sparkle button to save one.',
  },
  {
    id: 'notes',
    label: 'Reading notes',
    matches: (note) => !isInInbox(note) && note.kind !== 'quote',
    empty: 'No reading notes yet. Tap the sparkle button to add one.',
  },
  {
    id: 'inbox',
    label: 'Inbox',
    matches: isInInbox,
    empty: 'All sorted. Notes without a clear book or place land here.',
  },
];

export default function NotesScreen() {
  const { notes, fileNote } = useNotes();
  const [selected, setSelected] = useState<Filter>('all');

  const active = filters.find((filter) => filter.id === selected) ?? filters[0];
  const visible = notes.filter(active.matches);
  const inboxCount = notes.filter(isInInbox).length;

  return (
    <TabScreen tab="notes">
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filterRow}
        contentContainerStyle={styles.filters}>
        {filters.map(({ id, label }) => {
          const isSelected = id === selected;
          return (
            <Pressable
              key={id}
              accessibilityRole="button"
              aria-pressed={isSelected}
              onPress={() => setSelected(id)}
              style={({ pressed }) => pressed && styles.pressed}>
              <ThemedView type={isSelected ? 'tint' : 'backgroundElement'} style={styles.filter}>
                <ThemedText type="smallBold" themeColor={isSelected ? 'background' : 'textSecondary'}>
                  {id === 'inbox' && inboxCount > 0 ? `${label} (${inboxCount})` : label}
                </ThemedText>
              </ThemedView>
            </Pressable>
          );
        })}
      </ScrollView>
      <FlatList
        data={visible}
        keyExtractor={(note) => note.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <NoteCard note={item} onFile={(book) => fileNote(item.id, book)} />
        )}
        ListEmptyComponent={
          <ThemedText type="small" themeColor="textSecondary" style={styles.empty}>
            {active.empty}
          </ThemedText>
        }
      />
    </TabScreen>
  );
}

const styles = StyleSheet.create({
  filterRow: {
    flexGrow: 0,
  },
  filters: {
    gap: Spacing.two,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
  },
  filter: {
    borderRadius: Spacing.five,
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.three - Spacing.half,
  },
  list: {
    padding: Spacing.three,
    paddingTop: Spacing.two,
    paddingBottom: Spacing.five,
    gap: Spacing.two,
  },
  empty: {
    paddingVertical: Spacing.five,
    textAlign: 'center',
  },
  pressed: {
    opacity: 0.7,
  },
});
