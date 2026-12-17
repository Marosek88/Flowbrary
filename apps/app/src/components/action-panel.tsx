import { router } from 'expo-router';
import Camera from 'lucide-react-native/icons/camera';
import CircleCheck from 'lucide-react-native/icons/circle-check';
import MapPin from 'lucide-react-native/icons/map-pin';
import Mic from 'lucide-react-native/icons/mic';
import NotebookPen from 'lucide-react-native/icons/notebook-pen';
import Send from 'lucide-react-native/icons/send';
import Sparkles from 'lucide-react-native/icons/sparkles';
import X from 'lucide-react-native/icons/x';
import { useEffect, useState, type ReactNode } from 'react';
import {
  BackHandler,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { GradientFill } from './gradient-fill';
import { ThemedText } from './themed-text';
import { ThemedView } from './themed-view';

import { Brand, Spacing, Tones } from '@/constants/theme';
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
  /** False while it slides away; it is unmounted once that ends. */
  open: boolean;
  onClose: () => void;
  /** Called when the closing animation has finished. */
  onClosed: () => void;
};

// Opening eases out (fast, then settling), closing eases in (gently, then away), a bit quicker.
const openTiming = { duration: 320, easing: Easing.out(Easing.cubic) };
const closeTiming = { duration: 240, easing: Easing.in(Easing.cubic) };

// Opened by the magic button, over whatever page you are on but not the tab bar, so the bar stays
// usable and the magic button closes it again. It doesn't focus the text box: you may want the
// camera, the mic or an example instead, and on a phone the keyboard would cover them.
// one box for anything, plus the
// camera. If a room or container is open, what you add is attached to it unless you detach it.
// Answers are simulated (src/lib/simulated-actions.ts); camera and voice are not built.
export function ActionPanel({ open, onClose, onClosed }: ActionPanelProps) {
  const theme = useTheme();
  const { addNote, removeNote } = useNotes();
  const openPlace = useOpenPlace();
  const [detached, setDetached] = useState(false);
  const place = detached ? undefined : openPlace;
  const [text, setText] = useState('');
  const [focused, setFocused] = useState(false);
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const [unavailable, setUnavailable] = useState<'camera' | 'voice' | null>(null);

  // 0 = hidden below the bar with the page bright, 1 = in place with the page dimmed. One value
  // drives both so the slide and the dim always move together, and reversing mid-way is smooth.
  const progress = useSharedValue(0);
  // Until the sheet is measured, push it far enough down to be hidden behind the bar.
  const sheetHeight = useSharedValue(1000);

  useEffect(() => {
    progress.set(
      open
        ? withTiming(1, openTiming)
        : withTiming(0, closeTiming, (finished) => {
            if (finished) scheduleOnRN(onClosed);
          }),
    );
  }, [open, onClosed, progress]);

  const backdropStyle = useAnimatedStyle(() => ({ opacity: progress.get() }));
  const sheetStyle = useAnimatedStyle(() => ({
    transform: [
      {
        translateY: interpolate(progress.get(), [0, 1], [sheetHeight.get(), 0]),
      },
    ],
  }));

  // What the system's Modal did for us: Escape on web and the back button on Android close it.
  useEffect(() => {
    if (!open) return;
    if (Platform.OS === 'web') {
      const onKey = (event: KeyboardEvent) => event.key === 'Escape' && onClose();
      document.addEventListener('keydown', onKey);
      return () => document.removeEventListener('keydown', onKey);
    }
    const back = BackHandler.addEventListener('hardwareBackPress', () => {
      onClose();
      return true;
    });
    return () => back.remove();
  }, [open, onClose]);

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
    // While it closes, taps go through to the page.
    <View style={styles.layer} pointerEvents={open ? 'auto' : 'none'}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.overlay}>
        <Animated.View style={[styles.backdrop, backdropStyle]}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close panel"
            onPress={onClose}
            style={styles.fill}
          />
        </Animated.View>
        <Animated.View
          style={[styles.sheetFrame, sheetStyle]}
          onLayout={(event) => {
            sheetHeight.set(event.nativeEvent.layout.height);
          }}>
          <ThemedView style={styles.sheet}>
            <View style={[styles.handle, { backgroundColor: theme.border }]} />

            <View style={styles.header}>
              <Sparkles size={26} color={Brand.magicStart} strokeWidth={1.75} />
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
              <View style={[styles.place, { backgroundColor: theme.tintSoft }]}>
                <MapPin size={16} color={theme.tint} strokeWidth={2.25} />
                <ThemedText
                  type="smallBold"
                  themeColor="tint"
                  numberOfLines={1}
                  style={styles.shrink}>
                  {place.name}
                </ThemedText>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Don't attach to ${place.name}`}
                  hitSlop={Spacing.three}
                  onPress={() => setDetached(true)}>
                  <X size={16} color={theme.tint} strokeWidth={2.25} />
                </Pressable>
              </View>
            )}

            <ThemedView
              type="card"
              style={[styles.inputBox, focused && { borderColor: Brand.magicEnd }]}>
              <TextInput
                multiline
                value={text}
                onChangeText={setText}
                onFocus={() => setFocused(true)}
                onBlur={() => setFocused(false)}
                accessibilityLabel="Your request"
                placeholder={
                  place
                    ? `Say something about ${place.name}...`
                    : 'Add a note, save a quote, find a book...'
                }
                placeholderTextColor={theme.textSecondary}
                style={[styles.input, { color: theme.text }]}
              />
              <View style={styles.tools}>
                <View style={styles.toolGroup}>
                  <ToolButton label="Scan with camera" onPress={() => showUnavailable('camera')}>
                    <Camera size={20} color={theme.text} strokeWidth={1.75} />
                  </ToolButton>
                  <ToolButton label="Talk" onPress={() => showUnavailable('voice')}>
                    <Mic size={20} color={theme.text} strokeWidth={1.75} />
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
                  <GradientFill id="send-button" radius={14} />
                  <View>
                    <Send size={20} color="#ffffff" strokeWidth={2} />
                  </View>
                </Pressable>
              </View>
            </ThemedView>

            {unavailable && (
              <ThemedText type="small" themeColor="textSecondary" accessibilityLiveRegion="polite">
                {unavailable === 'camera'
                  ? 'Scanning a shelf or a barcode will start here. The camera is not built yet.'
                  : 'Talking instead of typing will start here. Voice is not built yet.'}
              </ThemedText>
            )}

            {!unavailable && (
              <View style={styles.examples}>
                <ThemedText type="smallBold" themeColor="textSecondary">
                  Examples
                </ThemedText>
                <View style={styles.exampleList}>
                  {(place ? placeExamples : examples).map((example) => (
                    <Pressable
                      key={example}
                      accessibilityRole="button"
                      onPress={() => setText(example)}
                      style={({ pressed }) => [
                        styles.example,
                        { backgroundColor: Tones[1].background },
                        pressed && styles.pressed,
                      ]}>
                      <Sparkles size={16} color={Tones[1].icon} strokeWidth={1.75} />
                      <ThemedText type="small">{example}</ThemedText>
                    </Pressable>
                  ))}
                </View>
              </View>
            )}

            {outcome && (
              <View
                accessibilityLiveRegion="polite"
                style={[styles.outcome, { backgroundColor: Tones[0].background }]}>
                <View style={styles.outcomeTitle}>
                  <CircleCheck size={22} color="#ffffff" fill={Tones[0].icon} strokeWidth={2} />
                  <ThemedText style={styles.outcomeText}>{outcome.title}</ThemedText>
                </View>
                <ThemedText type="small" themeColor="textSecondary">
                  {outcome.detail}
                </ThemedText>
                {outcome.noteId && (
                  <View style={styles.outcomeActions}>
                    <Pressable
                      accessibilityRole="button"
                      onPress={openNotes}
                      style={({ pressed }) => [
                        styles.openNotes,
                        {
                          borderColor: theme.border,
                          backgroundColor: theme.card,
                        },
                        pressed && styles.pressed,
                      ]}>
                      <NotebookPen size={18} color={theme.tint} strokeWidth={1.75} />
                      <ThemedText type="smallBold" themeColor="tint">
                        Open Notes
                      </ThemedText>
                    </Pressable>
                    <Pressable
                      accessibilityRole="button"
                      hitSlop={Spacing.two}
                      onPress={undo}
                      style={({ pressed }) => pressed && styles.pressed}>
                      <ThemedText type="smallBold" themeColor="tint">
                        Undo
                      </ThemedText>
                    </Pressable>
                  </View>
                )}
              </View>
            )}

            <ThemedText themeColor="textSecondary" style={styles.footnote}>
              Prototype: answers are simulated with sample books.
            </ThemedText>
          </ThemedView>
        </Animated.View>
      </KeyboardAvoidingView>
    </View>
  );
}

type ToolButtonProps = {
  label: string;
  onPress: () => void;
  children: ReactNode;
};

function ToolButton({ label, onPress, children }: ToolButtonProps) {
  const theme = useTheme();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [
        styles.tool,
        { borderColor: theme.border },
        pressed && styles.pressed,
      ]}>
      {children}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  layer: {
    ...StyleSheet.absoluteFill,
    // The page ends at the tab bar, so the sheet below this edge is hidden: it slides out from
    // behind the bar.
    overflow: 'hidden',
  },
  fill: {
    flex: 1,
  },
  sheetFrame: {
    width: '100%',
    maxWidth: 560,
  },
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  backdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(11, 30, 60, 0.45)',
  },
  sheet: {
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: Spacing.four,
    paddingTop: Spacing.two,
    // Clears the magic button, which rises out of the bar into the bottom of the sheet.
    paddingBottom: Spacing.three + 30,
    gap: Spacing.three,
  },
  handle: {
    alignSelf: 'center',
    width: 40,
    height: 5,
    borderRadius: 3,
    marginBottom: Spacing.one,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two + Spacing.half,
  },
  title: {
    flex: 1,
    fontSize: 20,
    lineHeight: 26,
    fontWeight: 700,
  },
  place: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    maxWidth: '100%',
    gap: Spacing.two,
    borderRadius: Spacing.three,
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.three,
  },
  shrink: {
    flexShrink: 1,
  },
  inputBox: {
    borderWidth: 1.5,
    borderColor: '#8FD9DA',
    borderRadius: Spacing.three + Spacing.one,
    padding: Spacing.two + Spacing.half,
    gap: Spacing.two,
  },
  input: {
    // 16 or more, or iOS Safari zooms the page when the field gets focus.
    fontSize: 17,
    lineHeight: 24,
    minHeight: 56,
    padding: Spacing.one,
    textAlignVertical: 'top',
    // The box around it shows focus instead of the browser's own outline.
    outlineWidth: 0,
  },
  tools: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  toolGroup: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  tool: {
    width: 44,
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  send: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendDisabled: {
    opacity: 0.4,
  },
  examples: {
    gap: Spacing.two,
  },
  exampleList: {
    alignItems: 'flex-start',
    gap: Spacing.two,
  },
  example: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    borderRadius: Spacing.five,
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.three,
  },
  outcome: {
    borderRadius: Spacing.three + Spacing.one,
    padding: Spacing.three,
    gap: Spacing.one,
  },
  outcomeTitle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  outcomeText: {
    flex: 1,
    fontSize: 16,
    lineHeight: 22,
    fontWeight: 700,
  },
  outcomeActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.four,
    marginTop: Spacing.two,
  },
  openNotes: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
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
