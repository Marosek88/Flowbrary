import { router } from 'expo-router';
import { FlatList, StyleSheet } from 'react-native';

import { AddEntityRow } from '@/components/add-entity-row';
import { EntityRow } from '@/components/entity-row';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { useLibrary } from '@/lib/library-store';

export default function LibraryScreen() {
  const { rooms, addRoom } = useLibrary();

  return (
    <ThemedView style={styles.container}>
      <FlatList
        data={rooms}
        keyExtractor={(room) => room.id}
        contentContainerStyle={styles.listContent}
        ItemSeparatorComponent={() => <ThemedView style={styles.separator} />}
        ListEmptyComponent={
          <ThemedText type="small" themeColor="textSecondary" style={styles.emptyText}>
            No rooms yet. Add the first room in your home - living room, office, attic, wherever
            your books live.
          </ThemedText>
        }
        renderItem={({ item }) => (
          <EntityRow
            title={item.name}
            subtitle="Tap to see containers"
            onPress={() => router.push(`/library/room/${item.id}`)}
          />
        )}
        ListFooterComponent={
          <ThemedView style={styles.footer}>
            <AddEntityRow placeholder="e.g. Living Room" addLabel="Add room" onAdd={addRoom} />
          </ThemedView>
        }
      />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  listContent: {
    padding: Spacing.three,
  },
  separator: {
    height: Spacing.two,
  },
  footer: {
    marginTop: Spacing.two,
  },
  emptyText: {
    paddingVertical: Spacing.five,
    paddingHorizontal: Spacing.two,
    textAlign: 'center',
  },
});
