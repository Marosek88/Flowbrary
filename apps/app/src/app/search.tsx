import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export default function SearchScreen() {
  const theme = useTheme();
  const [query, setQuery] = useState('');

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <ThemedText type="title" style={styles.title}>
          Search
        </ThemedText>
        <ThemedView type="backgroundElement" style={styles.searchBox}>
          <ThemedText>🔍</ThemedText>
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search by title or author"
            placeholderTextColor={theme.textSecondary}
            style={[styles.input, { color: theme.text }]}
          />
        </ThemedView>
        {query.trim().length > 0 && (
          <View style={styles.resultWrapper}>
            <ThemedView type="backgroundElement" style={styles.resultBox}>
              <ThemedText type="small" themeColor="textSecondary">
                Once your library has books in it, searching &ldquo;{query.trim()}&rdquo; will show
                which room and container it is in.
              </ThemedText>
            </ThemedView>
          </View>
        )}
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
    padding: Spacing.three,
  },
  title: {
    fontSize: 22,
    marginBottom: Spacing.three,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    borderRadius: Spacing.five,
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.three,
  },
  input: {
    flex: 1,
    fontSize: 15,
  },
  resultWrapper: {
    marginTop: Spacing.three,
  },
  resultBox: {
    borderRadius: Spacing.three,
    padding: Spacing.three,
  },
});
