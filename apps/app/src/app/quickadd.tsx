import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Brand, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type Mode = 'options' | 'camera' | 'note';

// Mirrors the Quick Add screen in the clickable prototype: Open Camera vs. Just a note, with a
// simulated high-confidence auto-file result for the note path. No real camera or Bedrock
// routing yet - that's a follow-up ticket once the backend design (2026-12-17 Confluence page)
// is built out.
export default function QuickAddScreen() {
  const theme = useTheme();
  const [mode, setMode] = useState<Mode>('options');
  const [noteText, setNoteText] = useState('');
  const [showResult, setShowResult] = useState(false);

  const reset = () => {
    setMode('options');
    setNoteText('');
    setShowResult(false);
  };

  const saveNote = () => {
    if (noteText.trim().length === 0) return;
    setShowResult(true);
  };

  const undoRouting = () => {
    setShowResult(false);
    setNoteText('');
  };

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <ThemedText type="title" style={styles.title}>
          Quick Add
        </ThemedText>

        {mode === 'options' && (
          <>
            <View style={styles.options}>
              <Pressable
                onPress={() => setMode('camera')}
                style={({ pressed }) => pressed && styles.pressed}>
                <View style={[styles.option, styles.optionPrimary]}>
                  <ThemedText style={styles.optionIcon}>📷</ThemedText>
                  <View style={styles.optionTextGroup}>
                    <ThemedText type="smallBold" style={styles.optionPrimaryText}>
                      Open Camera
                    </ThemedText>
                    <ThemedText type="small" style={styles.optionPrimaryHint}>
                      Scan a shelf or container
                    </ThemedText>
                  </View>
                </View>
              </Pressable>

              <Pressable
                onPress={() => setMode('note')}
                style={({ pressed }) => pressed && styles.pressed}>
                <ThemedView type="backgroundElement" style={styles.option}>
                  <ThemedText style={styles.optionIcon}>📝</ThemedText>
                  <View style={styles.optionTextGroup}>
                    <ThemedText type="smallBold">Just a note</ThemedText>
                    <ThemedText type="small" themeColor="textSecondary">
                      Type or talk - sorted out for you
                    </ThemedText>
                  </View>
                </ThemedView>
              </Pressable>
            </View>
            <ThemedText type="small" themeColor="textSecondary" style={styles.settingHint}>
              Default action: Camera. Change it any time in Me &rsaquo; Settings.
            </ThemedText>
          </>
        )}

        {mode === 'camera' && (
          <View style={styles.panel}>
            <View style={styles.cameraMock}>
              <ThemedText type="small" style={styles.cameraMockText}>
                Camera preview{'\n'}(not available in this build yet)
              </ThemedText>
            </View>
            <Pressable onPress={reset}>
              <ThemedText type="small" themeColor="textSecondary" style={styles.cancelText}>
                Cancel
              </ThemedText>
            </Pressable>
          </View>
        )}

        {mode === 'note' && (
          <View style={styles.panel}>
            <ThemedView type="backgroundElement" style={styles.noteBox}>
              <TextInput
                multiline
                value={noteText}
                onChangeText={setNoteText}
                placeholder="e.g. On page 55 there's a quote I want to go back to..."
                placeholderTextColor={theme.textSecondary}
                style={[styles.noteInput, { color: theme.text }]}
              />
              <View style={styles.noteTools}>
                <ThemedView type="backgroundSelected" style={styles.micButton}>
                  <ThemedText type="small" themeColor="textSecondary">
                    🎤 Hold to talk
                  </ThemedText>
                </ThemedView>
                <Pressable onPress={saveNote} style={({ pressed }) => pressed && styles.pressed}>
                  <View style={styles.saveButton}>
                    <ThemedText type="smallBold" style={styles.saveButtonText}>
                      Save note
                    </ThemedText>
                  </View>
                </Pressable>
              </View>
            </ThemedView>

            {showResult && (
              <ThemedView type="backgroundElement" style={styles.resultBox}>
                <ThemedText type="smallBold">
                  Saved to <ThemedText type="smallBold">Project Hail Mary</ThemedText>, page 55
                </ThemedText>
                <ThemedText type="small" themeColor="textSecondary">
                  Filed automatically - high confidence match from your library.
                </ThemedText>
                <Pressable onPress={undoRouting} hitSlop={Spacing.two}>
                  <ThemedText type="smallBold" themeColor="tint">
                    Undo - not that book
                  </ThemedText>
                </Pressable>
              </ThemedView>
            )}

            <Pressable onPress={reset}>
              <ThemedText type="small" themeColor="textSecondary" style={styles.cancelText}>
                Cancel
              </ThemedText>
            </Pressable>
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
  options: {
    gap: Spacing.two,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    borderRadius: Spacing.four,
    padding: Spacing.four,
  },
  optionPrimary: {
    backgroundColor: Brand.navy,
  },
  optionIcon: {
    fontSize: 28,
  },
  optionTextGroup: {
    gap: Spacing.half,
    flexShrink: 1,
  },
  optionPrimaryText: {
    color: '#ffffff',
  },
  optionPrimaryHint: {
    color: 'rgba(255,255,255,0.75)',
  },
  settingHint: {
    textAlign: 'center',
    marginTop: Spacing.three,
  },
  panel: {
    gap: Spacing.three,
    marginTop: Spacing.two,
  },
  cameraMock: {
    backgroundColor: '#1b1b1b',
    borderRadius: Spacing.four,
    height: 280,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.four,
  },
  cameraMockText: {
    color: '#aaaaaa',
    textAlign: 'center',
  },
  noteBox: {
    borderRadius: Spacing.three,
    padding: Spacing.three,
    gap: Spacing.two,
  },
  noteInput: {
    fontSize: 15,
    minHeight: 80,
    textAlignVertical: 'top',
  },
  noteTools: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  micButton: {
    borderRadius: Spacing.four,
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.three,
  },
  saveButton: {
    backgroundColor: Brand.navy,
    borderRadius: Spacing.four,
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.three,
  },
  saveButtonText: {
    color: '#ffffff',
  },
  resultBox: {
    borderRadius: Spacing.three,
    padding: Spacing.three,
    gap: Spacing.one,
  },
  cancelText: {
    alignSelf: 'center',
  },
  pressed: {
    opacity: 0.7,
  },
});
