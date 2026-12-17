import CircleUser from 'lucide-react-native/icons/circle-user';
import Library from 'lucide-react-native/icons/library';
import NotebookPen from 'lucide-react-native/icons/notebook-pen';
import Search from 'lucide-react-native/icons/search';

// One place for each tab's name and icon, so the tab bar and the page header always match.
export const TabInfo = {
  library: { label: 'Library', title: 'My Library', icon: Library },
  search: { label: 'Search', title: 'Search', icon: Search },
  notes: { label: 'Notes', title: 'Notes', icon: NotebookPen },
  profile: { label: 'Profile', title: 'Profile', icon: CircleUser },
} as const;

export type TabName = keyof typeof TabInfo;
