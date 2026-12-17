import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { ThemedText } from './themed-text';
import { ThemedView } from './themed-view';

import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type AddEntityRowProps = {
  placeholder: string;
  addLabel: string;
  onAdd: (name: string) => void;
};

export function AddEntityRow({ placeholder, addLabel, onAdd }: AddEntityRowProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState('');
  const theme = useTheme();

  if (!isEditing) {
    return (
      <Pressable
        onPress={() => setIsEditing(true)}
        style={({ pressed }) => [styles.addButtonWrapper, pressed && styles.pressed]}>
        <ThemedView type="backgroundElement" style={styles.addButton}>
          <ThemedText type="smallBold" themeColor="tint">
            + {addLabel}
          </ThemedText>
        </ThemedView>
      </Pressable>
    );
  }

  const commit = () => {
    const trimmed = name.trim();
    if (trimmed.length > 0) {
      onAdd(trimmed);
    }
    setName('');
    setIsEditing(false);
  };

  const cancel = () => {
    setName('');
    setIsEditing(false);
  };

  return (
    <ThemedView type="backgroundElement" style={styles.editRow}>
      <TextInput
        autoFocus
        value={name}
        onChangeText={setName}
        placeholder={placeholder}
        placeholderTextColor={theme.textSecondary}
        style={[styles.input, { color: theme.text }]}
        onSubmitEditing={commit}
        returnKeyType="done"
      />
      <View style={styles.editActions}>
        <Pressable onPress={cancel} hitSlop={Spacing.two}>
          <ThemedText type="small" themeColor="textSecondary">
            Cancel
          </ThemedText>
        </Pressable>
        <Pressable onPress={commit} hitSlop={Spacing.two}>
          <ThemedText type="smallBold" themeColor="tint">
            Add
          </ThemedText>
        </Pressable>
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  pressed: {
    opacity: 0.7,
  },
  addButtonWrapper: {
    alignSelf: 'stretch',
  },
  addButton: {
    borderRadius: Spacing.three,
    paddingVertical: Spacing.three,
    alignItems: 'center',
  },
  editRow: {
    borderRadius: Spacing.three,
    padding: Spacing.three,
    gap: Spacing.two,
  },
  input: {
    fontSize: 16,
    paddingVertical: Spacing.two,
  },
  editActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: Spacing.four,
  },
});
