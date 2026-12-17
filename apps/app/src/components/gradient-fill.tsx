import { StyleSheet, View } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import { Brand } from '@/constants/theme';

type GradientFillProps = {
  id: string;
  radius: number;
};

// The logo's purple-to-teal gradient filling its parent, for the sparkle and send buttons.
// The parent needs a fixed size; put its content after this so it draws on top.
export function GradientFill({ id, radius }: GradientFillProps) {
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Svg width="100%" height="100%">
        <Defs>
          <LinearGradient id={id} x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor={Brand.magicStart} />
            <Stop offset="1" stopColor={Brand.magicEnd} />
          </LinearGradient>
        </Defs>
        <Rect width="100%" height="100%" rx={radius} ry={radius} fill={`url(#${id})`} />
      </Svg>
    </View>
  );
}
