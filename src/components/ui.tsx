import React from 'react';
import { KeyboardTypeOptions, Pressable, ScrollView, StyleProp, StyleSheet, Text, TextInput, TextStyle, View, ViewStyle, Image } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather, Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { colors, fonts, gradients } from '../theme';

type Weight = 'regular' | 'medium' | 'semibold' | 'bold';
type Grad = readonly [string, string, ...string[]];

export const cardShadow = { boxShadow: '0px 4px 16px rgba(15, 26, 64, 0.05)' } as ViewStyle;

/* ---------- Text ---------- */
export function Txt({
  children, size = 15, weight = 'regular', color = colors.text, center, style, lines,
}: {
  children: React.ReactNode; size?: number; weight?: Weight; color?: string; center?: boolean;
  style?: StyleProp<TextStyle>; lines?: number;
}) {
  return (
    <Text
      numberOfLines={lines}
      style={[
        { fontFamily: fonts[weight], fontSize: size, color, lineHeight: Math.round(size * (size >= 22 ? 1.25 : 1.45)) },
        size >= 22 && { letterSpacing: -0.3 },
        center && { textAlign: 'center' },
        style,
      ]}
    >
      {children}
    </Text>
  );
}

/* ---------- Icons ---------- */
export type IconName = React.ComponentProps<typeof Feather>['name'];

/** Feather icon, or a vehicle icon when name is 'car' / 'bike'. */
export function Icon({ name, size = 20, color = colors.text, filled }: { name: IconName | 'car' | 'bike' | 'star-fill' | 'heart-fill'; size?: number; color?: string; filled?: boolean }) {
  if (name === 'car') return <Ionicons name="car-sport-outline" size={size} color={color} />;
  if (name === 'bike') return <MaterialCommunityIcons name="motorbike" size={size} color={color} />;
  if (name === 'star-fill') return <Ionicons name="star" size={size} color={color} />;
  if (name === 'heart-fill' || (name === 'heart' && filled)) return <Ionicons name="heart" size={size} color={color} />;
  return <Feather name={name as IconName} size={size} color={color} />;
}
type AnyIcon = React.ComponentProps<typeof Icon>['name'];

/* ---------- Layout ---------- */
export function Screen({
  children, scroll = true, bg = 'gradient', footer, contentStyle, statusLight, topPad = true,
}: {
  children: React.ReactNode; scroll?: boolean; bg?: 'gradient' | 'white' | 'dark' | 'brand'; footer?: React.ReactNode;
  contentStyle?: StyleProp<ViewStyle>; statusLight?: boolean; topPad?: boolean;
}) {
  const insets = useSafeAreaInsets();
  const background =
    bg === 'gradient' ? (
      <LinearGradient colors={gradients.screen} locations={[0, 0.28, 0.55]} style={StyleSheet.absoluteFill} />
    ) : bg === 'brand' ? (
      <LinearGradient colors={gradients.brand} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
    ) : null;
  const base: ViewStyle = { flex: 1, backgroundColor: bg === 'dark' ? colors.dark : colors.white };
  const content = [{ paddingHorizontal: 20, paddingBottom: 24, gap: 16 }, contentStyle];
  return (
    <View style={base}>
      {background}
      <View style={{ height: topPad ? insets.top : 0 }} />
      {scroll ? (
        <ScrollView style={{ flex: 1 }} contentContainerStyle={[{ flexGrow: 1 }, content]} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          {children}
        </ScrollView>
      ) : (
        <View style={[{ flex: 1 }, content]}>{children}</View>
      )}
      {footer}
    </View>
  );
}

export function TopBar({
  title, sub, right, onBack, icon = 'chevron-left', color = colors.text,
}: { title?: string; sub?: string; right?: React.ReactNode; onBack?: () => void; icon?: IconName; color?: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', marginHorizontal: -16, paddingVertical: 4 }}>
      <Pressable hitSlop={8} onPress={onBack ?? (() => (router.canGoBack() ? router.back() : router.replace('/home')))} style={styles.iconBtn}>
        <Icon name={icon} size={24} color={color} />
      </Pressable>
      <View style={{ flex: 1, alignItems: 'center' }}>
        {!!title && <Txt size={17} weight="semibold" color={color} lines={1}>{title}</Txt>}
        {!!sub && <Txt size={12} color={colors.muted} lines={1}>{sub}</Txt>}
      </View>
      <View style={[styles.iconBtn, { minWidth: 40 }]}>{right}</View>
    </View>
  );
}

export function Spacer() {
  return <View style={{ flex: 1 }} />;
}

export function Row({ children, gap = 8, style, center = true }: { children: React.ReactNode; gap?: number; style?: StyleProp<ViewStyle>; center?: boolean }) {
  return <View style={[{ flexDirection: 'row', alignItems: center ? 'center' : 'flex-start', gap }, style]}>{children}</View>;
}

/* ---------- Buttons ---------- */
export type BtnKind = 'primary' | 'secondary' | 'ghost' | 'danger' | 'outlineRed' | 'text' | 'glass';
export type BtnSize = 'lg' | 'md' | 'sm';
const BTN: Record<BtnSize, { h: number; px: number; r: number; fs: number; ic: number }> = {
  lg: { h: 48, px: 20, r: 12, fs: 15, ic: 18 }, // main CTA of a screen
  md: { h: 40, px: 16, r: 10, fs: 14, ic: 16 }, // cards, sheets
  sm: { h: 32, px: 12, r: 8, fs: 13, ic: 14 }, // inline actions
};

/** Brand v2 button: solid, compact. `small` = medium size (kept for older screens). */
export function Btn({
  label, kind = 'primary', icon, onPress, small, size, style, disabled, iconRight,
}: { label: string; kind?: BtnKind; icon?: AnyIcon; onPress?: () => void; small?: boolean; size?: BtnSize; style?: StyleProp<ViewStyle>; disabled?: boolean; iconRight?: boolean }) {
  const z = BTN[size ?? (small ? 'md' : 'lg')];
  const fg: Record<BtnKind, string> = { primary: colors.white, secondary: colors.text, ghost: colors.accent, danger: colors.white, outlineRed: colors.red, text: colors.accent, glass: colors.white };
  const box: ViewStyle = {
    height: z.h, borderRadius: z.r, paddingHorizontal: z.px,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, overflow: 'hidden',
  };
  const variant: Record<BtnKind, ViewStyle> = {
    primary: { backgroundColor: colors.accent },
    secondary: { backgroundColor: colors.white, borderWidth: 1, borderColor: colors.line },
    ghost: { backgroundColor: colors.accentLight },
    danger: { backgroundColor: colors.red },
    outlineRed: { backgroundColor: colors.white, borderWidth: 1, borderColor: '#FCA5A5' },
    text: { height: undefined, paddingVertical: 6 },
    glass: { backgroundColor: 'rgba(255,255,255,0.12)' },
  };
  const ic = icon ? <Icon name={icon} size={z.ic} color={fg[kind]} /> : null;
  return (
    <Pressable onPress={onPress} disabled={disabled} style={({ pressed }) => [box, variant[kind], { opacity: disabled ? 0.45 : pressed ? 0.85 : 1 }, kind === 'primary' && pressed && { backgroundColor: colors.accentDark }, style]}>
      {!iconRight && ic}
      <Txt size={z.fs} weight="semibold" color={fg[kind]}>{label}</Txt>
      {iconRight && ic}
    </Pressable>
  );
}

export function IconButton({ icon, onPress, color = colors.text, bg = colors.white, size = 22, style, badge }: { icon: AnyIcon; onPress?: () => void; color?: string; bg?: string; size?: number; style?: StyleProp<ViewStyle>; badge?: boolean }) {
  return (
    <Pressable onPress={onPress} style={[{ width: 44, height: 44, borderRadius: 22, backgroundColor: bg, borderWidth: bg === colors.white ? 1 : 0, borderColor: colors.soft, alignItems: 'center', justifyContent: 'center' }, style]}>
      <Icon name={icon} size={size} color={color} />
      {badge && <View style={{ position: 'absolute', top: 10, right: 11, width: 8, height: 8, borderRadius: 4, backgroundColor: colors.red }} />}
    </Pressable>
  );
}

/* ---------- Surfaces ---------- */
export function Card({ children, style, onPress, pad = 16, gap = 12 }: { children: React.ReactNode; style?: StyleProp<ViewStyle>; onPress?: () => void; pad?: number; gap?: number }) {
  const s: ViewStyle = { backgroundColor: colors.white, borderRadius: 18, borderWidth: 1, borderColor: colors.soft, padding: pad, gap, ...cardShadow };
  if (onPress) return <Pressable onPress={onPress} style={({ pressed }) => [s, { opacity: pressed ? 0.9 : 1 }, style]}>{children}</Pressable>;
  return <View style={[s, style]}>{children}</View>;
}

export function GradientBox({ colors: c, children, style, horizontal = true }: { colors: Grad; children?: React.ReactNode; style?: StyleProp<ViewStyle>; horizontal?: boolean }) {
  return (
    <View style={[{ overflow: 'hidden' }, style]}>
      <LinearGradient colors={c} start={{ x: 0, y: 0 }} end={horizontal ? { x: 1, y: 0 } : { x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
      {children}
    </View>
  );
}

export function Divider({ style }: { style?: StyleProp<ViewStyle> }) {
  return <View style={[{ height: 1, backgroundColor: colors.line, alignSelf: 'stretch' }, style]} />;
}

export function Tile({ icon, size = 40, iconSize = 20, grad = gradients.tint, color = colors.ink, radius = 12, bg }: { icon: AnyIcon; size?: number; iconSize?: number; grad?: Grad; color?: string; radius?: number; bg?: string }) {
  if (bg) return <View style={{ width: size, height: size, borderRadius: radius, backgroundColor: bg, alignItems: 'center', justifyContent: 'center' }}><Icon name={icon} size={iconSize} color={color} /></View>;
  return (
    <GradientBox colors={grad} horizontal={false} style={{ width: size, height: size, borderRadius: radius, alignItems: 'center', justifyContent: 'center' }}>
      <Icon name={icon} size={iconSize} color={color} />
    </GradientBox>
  );
}

/** Vehicle photo: shows the real photo when `uri` is given, otherwise a soft gradient placeholder. */
export function Photo({ type, w, h, radius = 12, style, children, uri }: { type: 'car' | 'bike'; w?: number; h: number; radius?: number; style?: StyleProp<ViewStyle>; children?: React.ReactNode; uri?: string | null }) {
  if (uri) {
    return (
      <View style={[{ width: w, height: h, borderRadius: radius, overflow: 'hidden', backgroundColor: colors.soft }, !w && { alignSelf: 'stretch' }, style]}>
        <Image source={{ uri }} style={{ width: '100%', height: '100%' }} resizeMode="cover" />
        {children}
      </View>
    );
  }
  return (
    <GradientBox colors={gradients.photo} horizontal={false} style={[{ width: w, height: h, borderRadius: radius, alignItems: 'center', justifyContent: 'center' }, !w && { alignSelf: 'stretch' }, style]}>
      <Icon name={type} size={Math.round(Math.min(w ?? h * 1.4, h) * 0.5)} color={colors.indigoSoft} />
      {children}
    </GradientBox>
  );
}

export function Avatar({ initials, size = 44 }: { initials: string; size?: number }) {
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.accentLight }}>
      <Txt size={Math.round(size * 0.34)} weight="semibold" color={colors.accent}>{initials}</Txt>
    </View>
  );
}

/* ---------- Small elements ---------- */
export type Tone = 'gray' | 'blue' | 'green' | 'orange' | 'red';
const tones: Record<Tone, [string, string]> = {
  gray: [colors.surface, colors.muted], blue: [colors.accentLight, colors.ink], green: [colors.greenLight, colors.green],
  orange: [colors.orangeLight, colors.orange], red: [colors.redLight, colors.red],
};

export function Badge({ label, tone = 'gray' }: { label: string; tone?: Tone }) {
  return (
    <View style={{ backgroundColor: tones[tone][0], borderRadius: 8, paddingVertical: 3, paddingHorizontal: 8, alignSelf: 'flex-start' }}>
      <Txt size={12} weight="medium" color={tones[tone][1]}>{label}</Txt>
    </View>
  );
}

export function Chip({ label, on, onPress, icon }: { label: string; on?: boolean; onPress?: () => void; icon?: AnyIcon }) {
  return (
    <Pressable onPress={onPress} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, borderRadius: 999, paddingVertical: 8, paddingHorizontal: 14, backgroundColor: on ? colors.accentLight : colors.white, borderWidth: 1, borderColor: on ? colors.indigoSoft : colors.line }}>
      {on ? <Icon name="check" size={14} color={colors.ink} /> : icon ? <Icon name={icon} size={14} color={colors.muted} /> : null}
      <Txt size={13} weight="medium" color={on ? colors.ink : colors.text}>{label}</Txt>
    </Pressable>
  );
}

export function Pill({ label, on, onPress }: { label: string; on?: boolean; onPress?: () => void }) {
  return (
    <Pressable onPress={onPress} style={{ borderRadius: 999, paddingVertical: 8, paddingHorizontal: 15, backgroundColor: on ? colors.text : colors.white, borderWidth: on ? 0 : 1, borderColor: colors.line }}>
      <Txt size={13} weight="medium" color={on ? colors.white : colors.text}>{label}</Txt>
    </Pressable>
  );
}

export function Segmented<T extends string>({ options, value, onChange, icons }: { options: readonly T[]; value: T; onChange: (v: T) => void; icons?: Partial<Record<T, AnyIcon>> }) {
  return (
    <View style={{ flexDirection: 'row', backgroundColor: colors.segment, borderRadius: 12, padding: 4, gap: 4 }}>
      {options.map((o) => {
        const on = o === value;
        return (
          <Pressable key={o} onPress={() => onChange(o)} style={[{ flex: 1, flexDirection: 'row', gap: 6, alignItems: 'center', justifyContent: 'center', paddingVertical: 8, borderRadius: 9 }, on && { backgroundColor: colors.white, boxShadow: '0px 1px 4px rgba(11,27,63,0.08)' } as ViewStyle]}>
            {icons?.[o] && <Icon name={icons[o]!} size={16} color={on ? colors.accent : colors.muted} />}
            <Txt size={13} weight={on ? 'semibold' : 'medium'} color={on ? colors.text : colors.muted}>{o}</Txt>
          </Pressable>
        );
      })}
    </View>
  );
}

export function Toggle({ value, onChange }: { value: boolean; onChange?: (v: boolean) => void }) {
  return (
    <Pressable onPress={() => onChange?.(!value)} style={{ width: 44, height: 26, borderRadius: 13, overflow: 'hidden', padding: 2, justifyContent: 'center', backgroundColor: '#D1D5DB' }}>
      {value && <LinearGradient colors={gradients.primary} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={StyleSheet.absoluteFill} />}
      <View style={{ width: 22, height: 22, borderRadius: 11, backgroundColor: colors.white, alignSelf: value ? 'flex-end' : 'flex-start' }} />
    </Pressable>
  );
}

export function Radio({ on }: { on: boolean }) {
  return <View style={{ width: 22, height: 22, borderRadius: 11, borderWidth: on ? 6 : 1.5, borderColor: on ? colors.accent : '#D1D5DB', backgroundColor: colors.white }} />;
}

export function Checkbox({ on, onPress }: { on: boolean; onPress?: () => void }) {
  return (
    <Pressable onPress={onPress} hitSlop={8} style={{ width: 22, height: 22, borderRadius: 6, overflow: 'hidden', alignItems: 'center', justifyContent: 'center', borderWidth: on ? 0 : 1.5, borderColor: '#D1D5DB', backgroundColor: colors.white }}>
      {on && <LinearGradient colors={gradients.primary} style={StyleSheet.absoluteFill} />}
      {on && <Icon name="check" size={14} color={colors.white} />}
    </Pressable>
  );
}

export function Field({
  label, value, onChangeText, placeholder, prefix, icon, right, keyboardType, multiline, editable = true, height, hint, hintColor, maxLength, secure,
}: {
  label?: string; value?: string; onChangeText?: (t: string) => void; placeholder?: string; prefix?: string; icon?: AnyIcon; right?: React.ReactNode;
  keyboardType?: KeyboardTypeOptions; multiline?: boolean; editable?: boolean; height?: number; hint?: string; hintColor?: string; maxLength?: number; secure?: boolean;
}) {
  const [focus, setFocus] = React.useState(false);
  return (
    <View style={{ gap: 8 }}>
      {!!label && <Txt size={13} weight="medium" color={colors.muted}>{label}</Txt>}
      <View style={{ flexDirection: 'row', alignItems: multiline ? 'flex-start' : 'center', gap: 10, backgroundColor: editable ? colors.white : colors.surface, borderRadius: 12, borderWidth: focus ? 1.5 : 1, borderColor: focus ? colors.accent : colors.line, paddingHorizontal: 14, paddingVertical: multiline ? 12 : 0, minHeight: height ?? 50 }}>
        {!!prefix && <Txt size={16} weight="medium" color={colors.muted}>{prefix}</Txt>}
        {icon && <Icon name={icon} size={20} color={colors.muted} />}
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={colors.light}
          keyboardType={keyboardType}
          multiline={multiline}
          editable={editable}
          maxLength={maxLength}
          secureTextEntry={secure}
          autoCapitalize={secure || keyboardType === 'email-address' ? 'none' : undefined}
          autoCorrect={secure || keyboardType === 'email-address' ? false : undefined}
          onFocus={() => setFocus(true)}
          onBlur={() => setFocus(false)}
          style={[{ flex: 1, fontFamily: fonts.regular, fontSize: 16, color: editable ? colors.text : colors.muted, paddingVertical: 12 }, multiline && { minHeight: (height ?? 80) - 24, paddingVertical: 0, textAlignVertical: 'top' }, { outlineStyle: 'none' } as unknown as TextStyle]}
        />
        {right}
      </View>
      {!!hint && <Txt size={12} color={hintColor ?? colors.muted}>{hint}</Txt>}
    </View>
  );
}

/** A pressable field that looks like an input (dropdowns, pickers). */
export function SelectField({ label, value, onPress, icon, chevron = 'chevron-down' }: { label?: string; value: string; onPress?: () => void; icon?: AnyIcon; chevron?: IconName }) {
  return (
    <View style={{ gap: 8, flex: 1 }}>
      {!!label && <Txt size={13} weight="medium" color={colors.muted}>{label}</Txt>}
      <Pressable onPress={onPress} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: colors.white, borderRadius: 12, borderWidth: 1, borderColor: colors.line, paddingHorizontal: 14, height: 50 }}>
        {icon && <Icon name={icon} size={20} color={colors.muted} />}
        <Txt size={16} style={{ flex: 1 }} lines={1}>{value}</Txt>
        <Icon name={chevron} size={18} color={colors.muted} />
      </Pressable>
    </View>
  );
}

export function KV({ label, value, valueColor, bold, size = 15 }: { label: string; value: React.ReactNode; valueColor?: string; bold?: boolean; size?: number }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
      <Txt size={size} weight={bold ? 'semibold' : 'regular'} color={bold ? colors.text : colors.muted} style={{ flexShrink: 1 }}>{label}</Txt>
      {typeof value === 'string' ? <Txt size={bold ? size + 2 : size} weight={bold ? 'bold' : 'medium'} color={valueColor ?? colors.text}>{value}</Txt> : value}
    </View>
  );
}

export type ListItem = { icon?: AnyIcon; label: string; sub?: string; value?: string; right?: React.ReactNode; color?: string; onPress?: () => void; chevron?: boolean; tile?: boolean };

export function ListGroup({ items, style }: { items: ListItem[]; style?: StyleProp<ViewStyle> }) {
  return (
    <Card pad={0} gap={0} style={style}>
      {items.map((it, i) => (
        <Pressable key={it.label} onPress={it.onPress} style={({ pressed }) => [{ flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 13, paddingHorizontal: 16, borderTopWidth: i ? 1 : 0, borderTopColor: colors.line }, pressed && it.onPress && { backgroundColor: '#FAFBFF' }]}>
          {it.icon && (it.tile ? <Tile icon={it.icon} size={36} iconSize={18} /> : <Icon name={it.icon} size={20} color={it.color ?? colors.text} />)}
          <View style={{ flex: 1 }}>
            <Txt size={15} weight="medium" color={it.color ?? colors.text}>{it.label}</Txt>
            {!!it.sub && <Txt size={13} color={colors.muted}>{it.sub}</Txt>}
          </View>
          {!!it.value && <Txt size={13} color={colors.muted}>{it.value}</Txt>}
          {it.right}
          {it.chevron !== false && !it.right && <Icon name="chevron-right" size={18} color={colors.light} />}
        </Pressable>
      ))}
    </Card>
  );
}

export function Footer({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[{ backgroundColor: colors.white, borderTopWidth: 1, borderTopColor: colors.soft, paddingTop: 14, paddingHorizontal: 20, paddingBottom: Math.max(insets.bottom, 16) + 8, flexDirection: 'row', gap: 12, alignItems: 'center' }, style]}>
      {children}
    </View>
  );
}

/** Price + action bar used on details / checkout. */
export function PriceBar({ price, sub, label, onPress, icon }: { price: string; sub: string; label: string; onPress: () => void; icon?: AnyIcon }) {
  return (
    <Footer>
      <View>
        <Txt size={18} weight="bold">{price}</Txt>
        <Txt size={12} color={colors.muted}>{sub}</Txt>
      </View>
      <View style={{ flex: 1 }} />
      <Btn label={label} onPress={onPress} icon={icon} style={{ minWidth: 150 }} />
    </Footer>
  );
}

/** Bottom sheet layout for modal routes (backdrop closes it). */
export function Sheet({ title, right, children, onClose }: { title: string; right?: React.ReactNode; children: React.ReactNode; onClose?: () => void }) {
  const insets = useSafeAreaInsets();
  const close = onClose ?? (() => router.back());
  return (
    <View style={{ flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(15, 23, 42, 0.55)' }}>
      <Pressable style={StyleSheet.absoluteFill} onPress={close} />
      <View style={{ backgroundColor: colors.white, borderTopLeftRadius: 28, borderTopRightRadius: 28, paddingHorizontal: 24, paddingTop: 10, paddingBottom: Math.max(insets.bottom, 16) + 16, gap: 18, maxHeight: '92%' }}>
        <View style={{ alignSelf: 'center', width: 40, height: 5, borderRadius: 3, backgroundColor: colors.line }} />
        <Row>
          <Txt size={20} weight="semibold" style={{ flex: 1 }}>{title}</Txt>
          {right}
        </Row>
        <ScrollView style={{ flexGrow: 0 }} contentContainerStyle={{ gap: 18 }} showsVerticalScrollIndicator={false}>{children}</ScrollView>
      </View>
    </View>
  );
}

export function EmptyState({ icon, grad = gradients.photo, color = '#818CF8', title, sub, children }: { icon: AnyIcon; grad?: Grad; color?: string; title: string; sub: string; children?: React.ReactNode }) {
  return (
    <View style={{ alignItems: 'center', gap: 14, paddingVertical: 24 }}>
      <GradientBox colors={grad} horizontal={false} style={{ width: 104, height: 104, borderRadius: 52, alignItems: 'center', justifyContent: 'center' }}>
        <Icon name={icon} size={44} color={color} />
      </GradientBox>
      <Txt size={22} weight="bold" center>{title}</Txt>
      <Txt size={15} color={colors.muted} center style={{ maxWidth: 320 }}>{sub}</Txt>
      {children}
    </View>
  );
}

export function Stepper({ step, label }: { step: number; label: string }) {
  return (
    <View style={{ gap: 10 }}>
      <Row gap={6}>
        {[1, 2, 3].map((i) =>
          i <= step ? (
            <GradientBox key={i} colors={gradients.primary} style={{ flex: 1, height: 4, borderRadius: 2 }} />
          ) : (
            <View key={i} style={{ flex: 1, height: 4, borderRadius: 2, backgroundColor: colors.line }} />
          ),
        )}
      </Row>
      <Txt size={13} weight="medium" color={colors.muted}>{`Step ${step} of 3 · ${label}`}</Txt>
    </View>
  );
}

export function SectionTitle({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  return (
    <Row>
      <Txt size={16} weight="semibold" style={{ flex: 1 }}>{title}</Txt>
      {!!action && <Pressable onPress={onAction}><Txt size={13} weight="semibold" color={colors.accent}>{action}</Txt></Pressable>}
    </Row>
  );
}

export function Notice({ icon = 'info', tone = 'blue', text }: { icon?: AnyIcon; tone?: 'blue' | 'green' | 'orange' | 'red'; text: string }) {
  const g = { blue: gradients.tint, green: gradients.green, orange: gradients.amber, red: gradients.red }[tone];
  const c = { blue: '#3730A3', green: colors.green, orange: colors.orange, red: colors.red }[tone];
  return (
    <GradientBox colors={g} style={{ borderRadius: 14, padding: 12, flexDirection: 'row', gap: 10, alignItems: 'center' }}>
      <Icon name={icon} size={18} color={c} />
      <Txt size={13} weight="medium" color={c} style={{ flex: 1 }}>{text}</Txt>
    </GradientBox>
  );
}

export function Skeleton({ w, h, r = 8, style }: { w?: number | `${number}%`; h: number; r?: number; style?: StyleProp<ViewStyle> }) {
  return <GradientBox colors={['#E6EAF3', '#F1F3F9', '#E6EAF3']} style={[{ width: w ?? '100%', height: h, borderRadius: r }, style]} />;
}

const styles = StyleSheet.create({
  iconBtn: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
});
