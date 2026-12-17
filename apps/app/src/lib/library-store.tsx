import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';

// In-memory mock store for the library navigation shell (FLO-8). No persistence yet - this
// gets swapped for real data once the backend exists. Starts with sample rooms (FLO-11). Location model: library > room >
// container > book. "Container" is the general term for a shelf, box or bin.

export type Room = {
  id: string;
  name: string;
};

export type Container = {
  id: string;
  roomId: string;
  name: string;
};

type LibraryState = {
  rooms: Room[];
  containers: Container[];
};

type LibraryContextValue = {
  rooms: Room[];
  getRoom: (roomId: string) => Room | undefined;
  addRoom: (name: string) => Room;
  getContainersForRoom: (roomId: string) => Container[];
  getContainer: (containerId: string) => Container | undefined;
  addContainer: (roomId: string, name: string) => Container;
};

const LibraryContext = createContext<LibraryContextValue | null>(null);

const sampleRooms: Room[] = [
  { id: 'room-living', name: 'Living Room' },
  { id: 'room-office', name: 'Office' },
  { id: 'room-attic', name: 'Attic' },
];

const sampleContainers: Container[] = [
  { id: 'container-main', roomId: 'room-living', name: 'Main Shelf' },
  { id: 'container-window', roomId: 'room-living', name: 'Window Shelf' },
  { id: 'container-tv', roomId: 'room-living', name: 'Shelf by the TV' },
  { id: 'container-desk', roomId: 'room-office', name: 'Desk Shelf' },
  { id: 'container-tall', roomId: 'room-office', name: 'Tall Bookcase' },
  ...[1, 2, 3, 4].map((n) => ({ id: `container-box-${n}`, roomId: 'room-attic', name: `Box ${n}` })),
];

let nextId = 1;
function generateId(prefix: string) {
  const id = `${prefix}-${nextId}`;
  nextId += 1;
  return id;
}

export function LibraryProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<LibraryState>({
    rooms: sampleRooms,
    containers: sampleContainers,
  });

  const addRoom = useCallback((name: string) => {
    const room: Room = { id: generateId('room'), name };
    setState((prev) => ({ ...prev, rooms: [...prev.rooms, room] }));
    return room;
  }, []);

  const addContainer = useCallback((roomId: string, name: string) => {
    const container: Container = { id: generateId('container'), roomId, name };
    setState((prev) => ({ ...prev, containers: [...prev.containers, container] }));
    return container;
  }, []);

  const getRoom = useCallback(
    (roomId: string) => state.rooms.find((room) => room.id === roomId),
    [state.rooms],
  );

  const getContainer = useCallback(
    (containerId: string) => state.containers.find((container) => container.id === containerId),
    [state.containers],
  );

  const getContainersForRoom = useCallback(
    (roomId: string) => state.containers.filter((container) => container.roomId === roomId),
    [state.containers],
  );

  const value = useMemo<LibraryContextValue>(
    () => ({
      rooms: state.rooms,
      getRoom,
      addRoom,
      getContainersForRoom,
      getContainer,
      addContainer,
    }),
    [state.rooms, getRoom, addRoom, getContainersForRoom, getContainer, addContainer],
  );

  return <LibraryContext.Provider value={value}>{children}</LibraryContext.Provider>;
}

export function useLibrary() {
  const context = useContext(LibraryContext);
  if (!context) {
    throw new Error('useLibrary must be used within a LibraryProvider');
  }
  return context;
}
