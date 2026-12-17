import { router } from 'expo-router';
import { FlatList, StyleSheet } from 'react-native';

import { AddEntityRow } from '@/components/add-entity-row';
import { EntityRow } from '@/components/entity-row';
import { TabScreen } from '@/components/tab-screen';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { useLibrary } from '@/lib/library-store';
import { containerSummary, roomIcon } from '@/lib/place-icons';

export default function LibraryScreen() {
  const { rooms, addRoom, getContainersForRoom } = useLibrary();

  return (
    <TabScreen tab="library" subtitle="Books, right where you left them.">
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
        renderItem={({ item, index }) => (
          <EntityRow
            icon={roomIcon(item.name)}
            index={index}
            title={item.name}
            subtitle={containerSummary(getContainersForRoom(item.id))}
            onPress={() => router.push(`/library/room/${item.id}`)}
          />
        )}
        ListFooterComponent={
          <ThemedView style={styles.footer}>
            <AddEntityRow placeholder="e.g. Living Room" addLabel="Add room" onAdd={addRoom} />
          </ThemedView>
        }
      />
    </TabScreen>
  );
}

const styles = StyleSheet.create({
  listContent: {
    padding: Spacing.three,
    paddingTop: Spacing.two,
  },
  separator: {
    height: Spacing.three - Spacing.one,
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
