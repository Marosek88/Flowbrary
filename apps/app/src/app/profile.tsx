import CircleUser from 'lucide-react-native/icons/circle-user';
import Download from 'lucide-react-native/icons/download';
import Info from 'lucide-react-native/icons/info';
import Settings from 'lucide-react-native/icons/settings';
import { ScrollView, StyleSheet, View } from 'react-native';

import { TabScreen } from '@/components/tab-screen';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

// Static placeholder rows. Real profile and settings data comes once there's a backend to hold it.
const rows = [
  { label: 'Account', value: 'Marek', icon: CircleUser },
  { label: 'Settings', value: 'Voice, camera and notifications', icon: Settings },
  { label: 'Export library', value: 'CSV / JSON', icon: Download },
  { label: 'About Flowbrary', value: 'v0.1 prototype', icon: Info },
];

export default function ProfileScreen() {
  const theme = useTheme();

  return (
    <TabScreen tab="profile">
      <ScrollView contentContainerStyle={styles.content}>
        {rows.map(({ label, value, icon: Icon }) => (
          <ThemedView type="backgroundElement" style={styles.row} key={label}>
            <Icon size={22} color={theme.tint} strokeWidth={1.75} />
            <View style={styles.text}>
              <ThemedText type="smallBold">{label}</ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                {value}
              </ThemedText>
            </View>
          </ThemedView>
        ))}
      </ScrollView>
    </TabScreen>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: Spacing.three,
    paddingTop: Spacing.two,
    paddingBottom: Spacing.five,
    gap: Spacing.two,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    borderRadius: Spacing.three,
    padding: Spacing.three,
  },
  text: {
    flex: 1,
    gap: Spacing.half,
  },
});
