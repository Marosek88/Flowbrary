import { useState } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { NoteCard } from '@/components/note-card';
import { TabScreen } from '@/components/tab-screen';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Brand, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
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
  const theme = useTheme();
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
              <ThemedView
                type={isSelected ? 'tint' : 'card'}
                style={[styles.filter, { borderColor: isSelected ? theme.tint : theme.border }]}>
                <ThemedText type="smallBold" themeColor={isSelected ? 'background' : 'text'}>
                  {label}
                </ThemedText>
                {id === 'inbox' && inboxCount > 0 && (
                  <View style={styles.count} aria-label={`${inboxCount} to sort`}>
                    <ThemedText style={styles.countText}>{inboxCount}</ThemedText>
                  </View>
                )}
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
  // Neither grow nor shrink: with a long list below (All), the row was squeezed and cut its chips.
  filterRow: {
    flexGrow: 0,
    flexShrink: 0,
  },
  filters: {
    gap: Spacing.two - Spacing.half,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
  },
  filter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    borderWidth: 1,
    borderRadius: Spacing.five,
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.three - Spacing.one,
  },
  count: {
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    paddingHorizontal: Spacing.one,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Brand.magicStart,
  },
  countText: {
    color: '#ffffff',
    fontSize: 12,
    lineHeight: 16,
    fontWeight: 700,
  },
  list: {
    padding: Spacing.three,
    paddingTop: Spacing.two,
    paddingBottom: Spacing.five,
    gap: Spacing.three - Spacing.one,
  },
  empty: {
    paddingVertical: Spacing.five,
    textAlign: 'center',
  },
  pressed: {
    opacity: 0.7,
  },
});
