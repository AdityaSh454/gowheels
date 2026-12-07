// H2 · Upload vehicle photos
import { Pressable, View } from 'react-native';
import { router } from 'expo-router';
import { Btn, Footer, GradientBox, Icon, Notice, Photo, Row, Screen, Stepper, TopBar, Txt } from '../../../components/ui';
import { chooseImage } from '../../../lib/upload';
import { useApp } from '../../../store/AppStore';
import { colors, gradients } from '../../../theme';

const SLOTS = ['Front', 'Back', 'Left side', 'Right side', 'Interior', 'Dashboard'];
const MIN = 4;

export default function HostPhotos() {
  const { draft, setDraft } = useApp();
  const count = Object.keys(draft.photos).length;
  const add = async (slot: string) => {
    const file = await chooseImage(`${slot} photo`);
    if (file) setDraft({ ...draft, photos: { ...draft.photos, [slot]: file } });
  };
  const remove = (slot: string) => {
    const next = { ...draft.photos };
    delete next[slot];
    setDraft({ ...draft, photos: next });
  };
  return (
    <Screen
      footer={
        <Footer>
          <Btn label="Back" kind="secondary" style={{ flex: 1 }} onPress={() => router.back()} />
          <Btn label={count >= MIN ? 'Next' : `Add ${MIN - count} more`} icon={count >= MIN ? 'arrow-right' : undefined} iconRight style={{ flex: 1, opacity: count >= MIN ? 1 : 0.5 }} onPress={() => count >= MIN && router.push('/host/new/pricing')} />
        </Footer>
      }
    >
      <TopBar title="Add photos" />
      <Stepper step={2} label="Photos" />
      <Txt size={14} color={colors.muted}>{`Add at least ${MIN} clear photos. Tap a slot to take or choose a photo. (${count}/${SLOTS.length})`}</Txt>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
        {SLOTS.map((s, i) => {
          const file = draft.photos[s];
          return (
            <Pressable key={s} onPress={() => add(s)} style={{ width: '47.5%' }}>
              {file ? (
                <Photo type={draft.type} uri={file.uri} h={110} radius={14}>
                  <Pressable onPress={() => remove(s)} hitSlop={8} style={{ position: 'absolute', top: 8, right: 8, width: 26, height: 26, borderRadius: 13, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center' }}>
                    <Icon name="x" size={14} color={colors.text} />
                  </Pressable>
                  {i === 0 && (
                    <View style={{ position: 'absolute', left: 8, top: 8, backgroundColor: 'rgba(17,24,39,0.6)', borderRadius: 6, paddingHorizontal: 8, paddingVertical: 2 }}>
                      <Txt size={11} weight="medium" color={colors.white}>Cover</Txt>
                    </View>
                  )}
                </Photo>
              ) : (
                <View style={{ height: 110, borderRadius: 14, borderWidth: 1.5, borderStyle: 'dashed', borderColor: colors.indigoSoft, backgroundColor: colors.accentLight, alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                  <Icon name="camera" size={22} color={colors.ink} />
                  <Txt size={12} color={colors.ink} weight="medium">{i === 0 ? 'Front (cover)' : s}</Txt>
                </View>
              )}
              {!!file && <Txt size={12} color={colors.muted} style={{ marginTop: 6 }}>{s}</Txt>}
            </Pressable>
          );
        })}
      </View>
      <GradientBox colors={gradients.tint} style={{ borderRadius: 14, padding: 14, gap: 8 }}>
        <Row gap={8}><Icon name="sun" size={18} color={colors.ink} /><Txt size={14} weight="semibold">Photo tips</Txt></Row>
        {['Shoot in daylight, avoid harsh shadows', 'Clean the vehicle before clicking', 'Keep the number plate visible in one photo'].map((t) => (
          <Txt key={t} size={13} color={colors.muted}>{`•  ${t}`}</Txt>
        ))}
      </GradientBox>
      <Notice icon="lock" text="Photos are shown to customers once your listing is approved." />
    </Screen>
  );
}
