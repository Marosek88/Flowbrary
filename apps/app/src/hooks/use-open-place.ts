import { usePathname } from 'expo-router';

import { useLibrary } from '@/lib/library-store';

export type Place = {
  id: string;
  name: string;
};

// What the user is looking at right now: the open container, else the open room, else nothing.
// The action panel attaches what you say to it. Books join in once they have their own page.
export function useOpenPlace(): Place | undefined {
  const { getRoom, getContainer } = useLibrary();
  const match = usePathname().match(/^\/library\/room\/([^/]+)(?:\/container\/([^/]+))?/);
  if (!match) return undefined;

  const [, roomId, containerId] = match;
  const place = containerId ? getContainer(containerId) : getRoom(roomId);
  return place && { id: place.id, name: place.name };
}
