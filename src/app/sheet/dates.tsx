// S5 · Select dates & time (bottom sheet with a simple calendar)
import { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { router } from 'expo-router';
import { Btn, Chip, GradientBox, Icon, Row, Sheet, Txt } from '../../components/ui';
import { useApp } from '../../store/AppStore';
import { colors, gradients } from '../../theme';
import { diffDays, MONTHS_LONG, sameDay, shortDate, startOfDay, time } from '../../utils/format';

const HOURS = [8, 9, 10, 11, 12, 14, 16, 18];

export default function DatesSheet() {
  const app = useApp();
  const [start, setStart] = useState(startOfDay(app.pickup));
  const [end, setEnd] = useState(startOfDay(app.dropoff));
  const [pickHour, setPickHour] = useState(app.pickup.getHours());
  const [dropHour, setDropHour] = useState(app.dropoff.getHours());
  const [editing, setEditing] = useState<'pickup' | 'return'>('pickup');
  const [month, setMonth] = useState(new Date(start.getFullYear(), start.getMonth(), 1));
  const today = startOfDay(new Date());

  const withHour = (d: Date, h: number) => { const x = new Date(d); x.setHours(h, 0, 0, 0); return x; };
  const p = withHour(start, pickHour);
  const r = withHour(end, dropHour);
  const valid = r.getTime() > p.getTime();

  const first = month.getDay();
  const daysIn = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const cells: (Date | null)[] = [...Array(first).fill(null), ...Array.from({ length: daysIn }, (_, i) => new Date(month.getFullYear(), month.getMonth(), i + 1))];
  while (cells.length % 7) cells.push(null);

  const pick = (d: Date) => {
    if (editing === 'pickup') {
      setStart(d);
      if (d.getTime() >= end.getTime()) setEnd(new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1));
      setEditing('return');
    } else {
      if (d.getTime() < start.getTime()) { setStart(d); return; }
      setEnd(d);
    }
  };

  return (
    <Sheet title="Select dates" right={<Pressable onPress={() => { setStart(today); setEnd(new Date(today.getTime() + 2 * 86400000)); setEditing('pickup'); }}><Txt size={14} weight="semibold" color={colors.accent}>Reset</Txt></Pressable>}>
      <Row gap={10}>
        {(['pickup', 'return'] as const).map((k) => {
          const on = editing === k;
          const d = k === 'pickup' ? p : r;
          return (
            <Pressable key={k} onPress={() => setEditing(k)} style={{ flex: 1, padding: 12, borderRadius: 14, borderWidth: on ? 1.5 : 1, borderColor: on ? colors.accent : colors.line, backgroundColor: on ? colors.accentLight : colors.white }}>
              <Txt size={12} weight="medium" color={colors.muted}>{k === 'pickup' ? 'Pickup' : 'Return'}</Txt>
              <Txt size={15} weight="semibold">{shortDate(d)}</Txt>
              <Txt size={13} color={colors.muted}>{time(d)}</Txt>
            </Pressable>
          );
        })}
      </Row>

      <View style={{ gap: 4 }}>
        <Row style={{ justifyContent: 'space-between' }}>
          <Pressable hitSlop={10} onPress={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))} disabled={month <= new Date(today.getFullYear(), today.getMonth(), 1)}>
            <Icon name="chevron-left" size={20} color={month <= new Date(today.getFullYear(), today.getMonth(), 1) ? colors.line : colors.text} />
          </Pressable>
          <Txt size={15} weight="semibold">{`${MONTHS_LONG[month.getMonth()]} ${month.getFullYear()}`}</Txt>
          <Pressable hitSlop={10} onPress={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))}>
            <Icon name="chevron-right" size={20} />
          </Pressable>
        </Row>
        <Row style={{ justifyContent: 'space-between' }}>
          {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
            <View key={i} style={{ width: 44, height: 28, alignItems: 'center', justifyContent: 'center' }}><Txt size={12} weight="medium" color={colors.light}>{d}</Txt></View>
          ))}
        </Row>
        {Array.from({ length: cells.length / 7 }).map((_, w) => (
          <Row key={w} style={{ justifyContent: 'space-between' }}>
            {cells.slice(w * 7, w * 7 + 7).map((d, i) => {
              if (!d) return <View key={i} style={{ width: 44, height: 40 }} />;
              const past = d < today;
              const edge = sameDay(d, start) || sameDay(d, end);
              const mid = d > start && d < end;
              const label = <Txt size={14} weight={edge ? 'semibold' : 'medium'} color={edge ? colors.white : past ? '#C4C8D0' : mid ? colors.ink : colors.text}>{d.getDate()}</Txt>;
              return (
                <Pressable key={i} disabled={past} onPress={() => pick(d)} style={{ width: 44, height: 40 }}>
                  {edge ? (
                    <GradientBox colors={gradients.primary} style={{ flex: 1, borderRadius: 12, alignItems: 'center', justifyContent: 'center' }}>{label}</GradientBox>
                  ) : (
                    <View style={{ flex: 1, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: mid ? colors.accentLight : 'transparent' }}>{label}</View>
                  )}
                </Pressable>
              );
            })}
          </Row>
        ))}
      </View>

      <Txt size={13} weight="medium" color={colors.muted}>{editing === 'pickup' ? 'Pickup time' : 'Return time'}</Txt>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
        {HOURS.map((h) => {
          const cur = editing === 'pickup' ? pickHour : dropHour;
          const lbl = time(withHour(today, h));
          return <Chip key={h} label={lbl} on={cur === h} onPress={() => (editing === 'pickup' ? setPickHour(h) : setDropHour(h))} />;
        })}
      </ScrollView>

      <Row gap={16}>
        <View>
          <Txt size={17} weight="semibold">{valid ? `${diffDays(p, r)} day${diffDays(p, r) > 1 ? 's' : ''}` : 'Check dates'}</Txt>
          <Txt size={13} color={colors.muted}>{valid ? `${Math.round((r.getTime() - p.getTime()) / 3600000)} hours` : 'Return must be after pickup'}</Txt>
        </View>
        <Btn
          label="Apply"
          disabled={!valid}
          style={{ flex: 1 }}
          onPress={() => {
            app.setPickup(p);
            app.setDropoff(r);
            router.back();
          }}
        />
      </Row>
    </Sheet>
  );
}
