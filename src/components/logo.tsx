// GoWheels logo (Brand v2 · concept B "Hub pin"): a location pin with a wheel inside.
import Svg, { Circle, Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import { Text, View } from 'react-native';
import { colors, fonts } from '../theme';

type Variant = 'blue' | 'navy' | 'light';
const V: Record<Variant, { bg: [string, string]; pin: string; wheel: string }> = {
  blue: { bg: ['#3B6BFF', '#1E3FB8'], pin: '#FFFFFF', wheel: '#FFB020' },
  navy: { bg: ['#0B1B3F', '#1A2E63'], pin: '#FFFFFF', wheel: '#4F7BFF' },
  light: { bg: ['#FFFFFF', '#EEF3FF'], pin: '#2F5BEA', wheel: '#FFB020' },
};

export function LogoMark({ size = 40, variant = 'blue' }: { size?: number; variant?: Variant }) {
  const v = V[variant];
  const id = `gw-${variant}`;
  return (
    <Svg width={size} height={size} viewBox="0 0 120 120">
      <Defs>
        <LinearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor={v.bg[0]} />
          <Stop offset="1" stopColor={v.bg[1]} />
        </LinearGradient>
      </Defs>
      <Rect width="120" height="120" rx="30" fill={`url(#${id})`} />
      <Path d="M60 22c-17.7 0-32 14.1-32 31.6C28 77 60 98 60 98s32-21 32-44.4C92 36.1 77.7 22 60 22z" fill={v.pin} />
      <Circle cx="60" cy="54" r="17" fill="none" stroke={v.wheel} strokeWidth="5" />
      <Circle cx="60" cy="54" r="5" fill={v.wheel} />
      <Path d="M60 37v8M60 63v8M43 54h8M69 54h8" stroke={v.wheel} strokeWidth="4" strokeLinecap="round" />
    </Svg>
  );
}

export function Wordmark({ size = 20, onDark = false }: { size?: number; onDark?: boolean }) {
  return (
    <Text style={{ fontFamily: fonts.bold, fontSize: size, letterSpacing: -size * 0.03, lineHeight: Math.round(size * 1.25), color: onDark ? colors.white : colors.navy }}>
      <Text style={{ color: onDark ? '#7FA2FF' : colors.accent }}>Go</Text>Wheels
    </Text>
  );
}

/** Mark + wordmark side by side. */
export function Logo({ size = 32, onDark = false, variant = 'blue' }: { size?: number; onDark?: boolean; variant?: Variant }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: Math.round(size * 0.3) }}>
      <LogoMark size={size} variant={variant} />
      <Wordmark size={Math.round(size * 0.6)} onDark={onDark} />
    </View>
  );
}
