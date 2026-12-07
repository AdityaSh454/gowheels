// 10 · Profile
import { Pressable, View } from 'react-native';
import { router } from 'expo-router';
import { Avatar, Icon, ListGroup, Row, Screen, Txt } from '../../components/ui';
import { useApp } from '../../store/AppStore';
import { colors } from '../../theme';

export default function Profile() {
  const { user, docs, listings, signOut } = useApp();
  const initials = user.name.split(' ').filter(Boolean).map((p) => p[0]).join('').slice(0, 2).toUpperCase() || 'U';
  const docCount = [docs.dlFront, docs.dlBack, docs.idProof].filter(Boolean).length;
  return (
    <Screen contentStyle={{ gap: 18, paddingTop: 12 }}>
      <Txt size={28} weight="bold">Profile</Txt>
      <Row gap={14}>
        <Avatar initials={initials} size={60} />
        <View style={{ flex: 1 }}>
          <Txt size={18} weight="semibold">{user.name || 'Your name'}</Txt>
          <Txt size={14} color={colors.muted} lines={1}>{user.phone ? `+91 ${user.phone}` : user.email}</Txt>
        </View>
        <Pressable onPress={() => router.push('/personal-details')}><Txt size={15} weight="semibold" color={colors.accent}>Edit</Txt></Pressable>
      </Row>

      <Group title="Account">
        <ListGroup
          items={[
            { icon: 'file-text', label: 'My documents', value: `${docCount} of 3`, onPress: () => router.push('/documents') },
            { icon: 'heart', label: 'Saved vehicles', onPress: () => router.push('/saved') },
            { icon: 'credit-card', label: 'Payments & refunds', onPress: () => router.push('/payments') },
            { icon: 'tag', label: 'Offers & coupons', onPress: () => router.push('/offers') },
            { icon: 'bell', label: 'Notifications', onPress: () => router.push('/notifications') },
          ]}
        />
      </Group>
      <Group title="Hosting">
        <ListGroup
          items={[
            { icon: 'key', label: 'My listings', value: `${listings.length} vehicles`, onPress: () => router.navigate('/host') },
            { icon: 'briefcase', label: 'Payout details', onPress: () => router.push('/host/payout') },
          ]}
        />
      </Group>
      <Group title="Support">
        <ListGroup
          items={[
            { icon: 'help-circle', label: 'Help & support', onPress: () => router.push('/help') },
            { icon: 'settings', label: 'Settings', onPress: () => router.push('/settings') },
          ]}
        />
      </Group>
      <Pressable onPress={async () => { await signOut(); router.replace('/login'); }} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 4 }}>
        <Icon name="log-out" size={20} color={colors.red} />
        <Txt size={15} weight="semibold" color={colors.red}>Log out</Txt>
      </Pressable>
    </Screen>
  );
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={{ gap: 8 }}>
      <Txt size={13} weight="medium" color={colors.muted}>{title}</Txt>
      {children}
    </View>
  );
}
