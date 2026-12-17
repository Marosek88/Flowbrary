import { router } from 'expo-router';
import ArrowUp from 'lucide-react-native/icons/arrow-up';
import Camera from 'lucide-react-native/icons/camera';
import MapPin from 'lucide-react-native/icons/map-pin';
import Mic from 'lucide-react-native/icons/mic';
import Sparkles from 'lucide-react-native/icons/sparkles';
import X from 'lucide-react-native/icons/x';
import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ThemedText } from './themed-text';
import { ThemedView } from './themed-view';

import { Brand, Spacing } from '@/constants/theme';
import { useOpenPlace } from '@/hooks/use-open-place';
import { useTheme } from '@/hooks/use-theme';
import { useNotes } from '@/lib/notes-store';
import { simulateAction, type ActionResult } from '@/lib/simulated-actions';

const placeExamples = ['Needs dusting', 'Cookbooks go here', 'Lent Dune to Anna'] as const;

const examples = [
  'Lent Dune to Anna',
  'Stopped at page 80 in The Hobbit',
  'Do I own Frankenstein?',
] as const;

type Outcome = ActionResult & { noteId?: string };

type ActionPanelProps = {
  onClose: () => void;
};

// Opened by the magic button, over whatever page you are on: one box for anything, plus the
// camera. If a room or container is open, what you add is attached to it unless you detach it. Answers are simulated (src/lib/simulated-actions.ts); camera and voice are not built.
export function ActionPanel({ onClose }: ActionPanelProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { addNote, removeNote } = useNotes();
  const openPlace = useOpenPlace();
  const [detached, setDetached] = useState(false);
  const place = detached ? undefined : openPlace;
  const [text, setText] = useState('');
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const [unavailable, setUnavailable] = useState<'camera' | 'voice' | null>(null);

  const canSend = text.trim().length > 0;

  const send = () => {
    if (!canSend) return;
    const result = simulateAction(text, place);
    const saved = result.note ? addNote(result.note) : undefined;
    setOutcome({ ...result, noteId: saved?.id });
    setUnavailable(null);
    setText('');
  };

  const undo = () => {
    if (outcome?.noteId) removeNote(outcome.noteId);
    setOutcome(null);
  };

  const openNotes = () => {
    onClose();
    router.navigate('/notes');
  };

  const showUnavailable = (feature: 'camera' | 'voice') => {
    setOutcome(null);
    setUnavailable(feature);
  };

  return (
    <Modal transparent visible animationType="fade" onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.overlay}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close panel"
          onPress={onClose}
          style={styles.backdrop}
        />
        <ThemedView style={[styles.sheet, { paddingBottom: insets.bottom + Spacing.three }]}>
          <View style={styles.header}>
            <Sparkles size={22} color={Brand.magicStart} strokeWidth={2} />
            <ThemedText accessibilityRole="header" style={styles.title}>
              What would you like to do?
            </ThemedText>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close"
              hitSlop={Spacing.two}
              onPress={onClose}>
              <X size={22} color={theme.textSecondary} />
            </Pressable>
          </View>

          {place && (
            <ThemedView type="backgroundElement" style={styles.place}>
              <MapPin size={16} color={theme.tint} strokeWidth={2} />
              <ThemedText type="smallBold" themeColor="tint" numberOfLines={1} style={styles.placeName}>
                {place.name}
              </ThemedText>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Don't attach to ${place.name}`}
                hitSlop={Spacing.three}
                onPress={() => setDetached(true)}>
                <X size={16} color={theme.textSecondary} strokeWidth={2} />
              </Pressable>
            </ThemedView>
          )}

          <ThemedView type="backgroundElement" style={styles.inputBox}>
            <TextInput
              autoFocus
              multiline
              value={text}
              onChangeText={setText}
              accessibilityLabel="Your request"
              placeholder={
                place ? `Say something about ${place.name}...` : 'Add a note, save a quote, find a book...'
              }
              placeholderTextColor={theme.textSecondary}
              style={[styles.input, { color: theme.text }]}
            />
            <View style={styles.tools}>
              <View style={styles.toolGroup}>
                <ToolButton label="Scan with camera" onPress={() => showUnavailable('camera')}>
                  <Camera size={22} color={theme.tint} strokeWidth={1.75} />
                </ToolButton>
                <ToolButton label="Talk" onPress={() => showUnavailable('voice')}>
                  <Mic size={22} color={theme.tint} strokeWidth={1.75} />
                </ToolButton>
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Send"
                disabled={!canSend}
                onPress={send}
                style={({ pressed }) => [
                  styles.send,
                  !canSend && styles.sendDisabled,
                  pressed && styles.pressed,
                ]}>
                <ArrowUp size={22} color="#ffffff" strokeWidth={2.25} />
              </Pressable>
            </View>
          </ThemedView>

          {outcome && (
            <View
              accessibilityLiveRegion="polite"
              style={[styles.outcome, { borderColor: Brand.magicEnd }]}>
              <ThemedText type="smallBold">{outcome.title}</ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                {outcome.detail}
              </ThemedText>
              {outcome.noteId && (
                <View style={styles.outcomeActions}>
                  <TextButton label="Open Notes" onPress={openNotes} />
                  <TextButton label="Undo" onPress={undo} />
                </View>
              )}
            </View>
          )}

          {unavailable && (
            <ThemedText type="small" themeColor="textSecondary" accessibilityLiveRegion="polite">
              {unavailable === 'camera'
                ? 'Scanning a shelf or a barcode will start here. The camera is not built yet.'
                : 'Talking instead of typing will start here. Voice is not built yet.'}
            </ThemedText>
          )}

          {!outcome && !unavailable && (
            <View style={styles.examples}>
              {(place ? placeExamples : examples).map((example) => (
                <Pressable
                  key={example}
                  accessibilityRole="button"
                  onPress={() => setText(example)}
                  style={({ pressed }) => pressed && styles.pressed}>
                  <View style={[styles.example, { borderColor: theme.backgroundSelected }]}>
                    <ThemedText type="small">{example}</ThemedText>
                  </View>
                </Pressable>
              ))}
            </View>
          )}

          <ThemedText themeColor="textSecondary" style={styles.footnote}>
            Prototype: answers are simulated with sample books.
          </ThemedText>
        </ThemedView>
      </KeyboardAvoidingView>
    </Modal>
  );
}

type ToolButtonProps = {
  label: string;
  onPress: () => void;
  children: React.ReactNode;
};

function ToolButton({ label, onPress, children }: ToolButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [styles.tool, pressed && styles.pressed]}>
      {children}
    </Pressable>
  );
}

function TextButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      hitSlop={Spacing.two}
      onPress={onPress}
      style={({ pressed }) => pressed && styles.pressed}>
      <ThemedText type="smallBold" themeColor="tint">
        {label}
      </ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  backdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(11, 30, 60, 0.4)',
  },
  sheet: {
    width: '100%',
    maxWidth: 560,
    borderTopLeftRadius: Spacing.four,
    borderTopRightRadius: Spacing.four,
    padding: Spacing.three,
    paddingTop: Spacing.four,
    gap: Spacing.three,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  title: {
    flex: 1,
    fontSize: 18,
    lineHeight: 24,
    fontWeight: 700,
  },
  place: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    maxWidth: '100%',
    gap: Spacing.two,
    borderRadius: Spacing.five,
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.three,
  },
  placeName: {
    flexShrink: 1,
  },
  inputBox: {
    borderRadius: Spacing.three,
    padding: Spacing.two,
    gap: Spacing.one,
  },
  input: {
    // 16 or more, or iOS Safari zooms the page when the field gets focus.
    fontSize: 16,
    lineHeight: 22,
    minHeight: 66,
    padding: Spacing.two,
    textAlignVertical: 'top',
  },
  tools: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  toolGroup: {
    flexDirection: 'row',
  },
  tool: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  send: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Brand.navy,
  },
  sendDisabled: {
    opacity: 0.35,
  },
  outcome: {
    borderLeftWidth: 3,
    paddingLeft: Spacing.three,
    gap: Spacing.half,
  },
  outcomeActions: {
    flexDirection: 'row',
    gap: Spacing.four,
    marginTop: Spacing.one,
  },
  examples: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  example: {
    borderWidth: 1,
    borderRadius: Spacing.five,
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.three,
  },
  footnote: {
    fontSize: 12,
    lineHeight: 16,
  },
  pressed: {
    opacity: 0.7,
  },
});
