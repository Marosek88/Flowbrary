import Sparkles from 'lucide-react-native/icons/sparkles';
import { Pressable, StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Stop } from 'react-native-svg';

import { Brand } from '@/constants/theme';

const SIZE = 60;

type MagicButtonProps = {
  onPress: () => void;
};

// The raised button in the middle of the tab bar. It opens the action panel and is not a route.
export function MagicButton({ onPress }: MagicButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Ask or add anything"
      onPress={onPress}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}>
      <View style={StyleSheet.absoluteFill}>
        <Svg width={SIZE} height={SIZE}>
          <Defs>
            <LinearGradient id="magic" x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0" stopColor={Brand.magicStart} />
              <Stop offset="1" stopColor={Brand.magicEnd} />
            </LinearGradient>
          </Defs>
          <Circle cx={SIZE / 2} cy={SIZE / 2} r={SIZE / 2} fill="url(#magic)" />
        </Svg>
      </View>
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
    marginTop: -24,
    boxShadow: '0 4px 14px rgba(60, 80, 180, 0.35)',
  },
  pressed: {
    opacity: 0.8,
    transform: [{ scale: 0.96 }],
  },
});
