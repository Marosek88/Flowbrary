import { Stack, router, useLocalSearchParams } from 'expo-router';
import { FlatList, StyleSheet } from 'react-native';

import { AddEntityRow } from '@/components/add-entity-row';
import { EntityRow } from '@/components/entity-row';
import { HeaderTitle } from '@/components/header-title';
import { PlaceNotes } from '@/components/place-notes';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { MaxContentWidth, Spacing } from '@/constants/theme';
import { useLibrary } from '@/lib/library-store';
import { containerIcon, roomIcon } from '@/lib/place-icons';

export default function RoomScreen() {
  const { roomId } = useLocalSearchParams<{ roomId: string }>();
  const { getRoom, getContainersForRoom, addContainer } = useLibrary();

  const room = getRoom(roomId);
  const containers = getContainersForRoom(roomId);

  return (
    <ThemedView style={styles.container}>
      <Stack.Screen
        options={{
          title: room?.name ?? 'Room',
          headerTitle: () => <HeaderTitle icon={roomIcon(room?.name ?? '')} title={room?.name ?? 'Room'} />,
        }}
      />
      <FlatList
        data={containers}
        keyExtractor={(container) => container.id}
        contentContainerStyle={styles.listContent}
        ItemSeparatorComponent={() => <ThemedView style={styles.separator} />}
        ListEmptyComponent={
          <ThemedText type="small" themeColor="textSecondary" style={styles.emptyText}>
            No containers yet. A container is any shelf, box or bin - add the first one in{' '}
            {room?.name ?? 'this room'}.
          </ThemedText>
        }
        renderItem={({ item, index }) => (
          <EntityRow
            icon={containerIcon(item.name)}
            index={index}
            title={item.name}
            subtitle="No books yet"
            onPress={() => router.push(`/library/room/${roomId}/container/${item.id}`)}
          />
        )}
        ListFooterComponent={
          <ThemedView style={styles.footer}>
            <AddEntityRow
              placeholder="e.g. Main Shelf"
              addLabel="Add container"
              onAdd={(name) => addContainer(roomId, name)}
            />
            <PlaceNotes placeId={roomId} />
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
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
    padding: Spacing.three,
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
