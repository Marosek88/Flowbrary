import Search from 'lucide-react-native/icons/search';
import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { TabScreen } from '@/components/tab-screen';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export default function SearchScreen() {
  const theme = useTheme();
  const [query, setQuery] = useState('');

  return (
    <TabScreen tab="search">
      <View style={styles.content}>
        <ThemedView type="backgroundElement" style={styles.searchBox}>
          <Search size={20} color={theme.textSecondary} strokeWidth={2} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            accessibilityLabel="Search your library"
            placeholder="Search by title or author"
            placeholderTextColor={theme.textSecondary}
            style={[styles.input, { color: theme.text }]}
          />
        </ThemedView>
        {query.trim().length > 0 && (
          <ThemedView type="backgroundElement" style={styles.resultBox}>
            <ThemedText type="small" themeColor="textSecondary">
              Once your library has books in it, searching &ldquo;{query.trim()}&rdquo; will show
              which room and container it is in.
            </ThemedText>
          </ThemedView>
        )}
      </View>
    </TabScreen>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: Spacing.three,
    paddingTop: Spacing.two,
    gap: Spacing.three,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    borderRadius: Spacing.five,
    paddingHorizontal: Spacing.three,
  },
  input: {
    flex: 1,
    // 16 or more, or iOS Safari zooms the page when the field gets focus.
    fontSize: 16,
    paddingVertical: Spacing.three - Spacing.one,
  },
  resultBox: {
    borderRadius: Spacing.three,
    padding: Spacing.three,
  },
});
