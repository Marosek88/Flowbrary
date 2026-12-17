import Archive from 'lucide-react-native/icons/archive';
import BedDouble from 'lucide-react-native/icons/bed-double';
import CookingPot from 'lucide-react-native/icons/cooking-pot';
import DoorOpen from 'lucide-react-native/icons/door-open';
import LampDesk from 'lucide-react-native/icons/lamp-desk';
import LibraryBig from 'lucide-react-native/icons/library-big';
import Package from 'lucide-react-native/icons/package';
import Sofa from 'lucide-react-native/icons/sofa';

import type { Container } from './library-store';

// Icons picked from the name the user typed; anything unrecognized gets the generic one.
const roomIcons = [
  { match: /living|lounge|sitting/i, icon: Sofa },
  { match: /office|study|desk|work/i, icon: LampDesk },
  { match: /attic|basement|garage|storage|cellar/i, icon: Archive },
  { match: /bed/i, icon: BedDouble },
  { match: /kitchen/i, icon: CookingPot },
];

export function roomIcon(name: string) {
  return roomIcons.find(({ match }) => match.test(name))?.icon ?? DoorOpen;
}

const isBox = (name: string) => /\b(box|bin|crate|carton)/i.test(name);

export function containerIcon(name: string) {
  return isBox(name) ? Package : LibraryBig;
}

const plural = (count: number, one: string, many: string) =>
  `${count} ${count === 1 ? one : many}`;

/** "3 shelves", "4 boxes", "2 shelves · 1 box". Books are not counted until they exist. */
export function containerSummary(containers: Container[]) {
  if (containers.length === 0) return 'No shelves or boxes yet';
  const boxes = containers.filter((container) => isBox(container.name)).length;
  const shelves = containers.length - boxes;
  return [
    shelves > 0 && plural(shelves, 'shelf', 'shelves'),
    boxes > 0 && plural(boxes, 'box', 'boxes'),
  ]
    .filter(Boolean)
    .join(' · ');
}
