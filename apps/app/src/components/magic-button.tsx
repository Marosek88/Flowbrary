import Sparkles from 'lucide-react-native/icons/sparkles';
import { Pressable, StyleSheet, View } from 'react-native';

import { GradientFill } from './gradient-fill';

const SIZE = 60;

type MagicButtonProps = {
  /** Whether the panel is open; a second tap closes it. */
  open: boolean;
  onPress: () => void;
};

// The raised button in the middle of the tab bar. It opens and closes the action panel and is
// not a route.
export function MagicButton({ open, onPress }: MagicButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={open ? 'Close the panel' : 'Ask or add anything'}
      aria-expanded={open}
      onPress={onPress}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}>
      <GradientFill id="magic-button" radius={SIZE / 2} />
      {/* In its own view so it stacks above the absolutely positioned gradient on web too. */}
      <View>
        <Sparkles size={28} color="#ffffff" strokeWidth={2} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: SIZE,
    height: SIZE,
    borderRadius: SIZE / 2,
    alignItems: 'center',
    justifyContent: 'center',
    // Lifts the button above the bar's top edge.
    marginTop: -26,
    borderWidth: 3,
    borderColor: '#ffffff',
    boxShadow: '0 6px 16px rgba(70, 80, 200, 0.35)',
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.96 }],
  },
});
