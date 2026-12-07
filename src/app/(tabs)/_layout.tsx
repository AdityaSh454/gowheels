import { Pressable, View } from 'react-native';
import { Tabs } from 'expo-router';
import type { BottomTabBarProps } from 'expo-router/tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon, IconName, Txt } from '../../components/ui';
import { colors } from '../../theme';

const TABS: Record<string, { label: string; icon: IconName }> = {
  home: { label: 'Home', icon: 'home' },
  trips: { label: 'Trips', icon: 'calendar' },
  host: { label: 'Host', icon: 'plus-square' },
  profile: { label: 'Profile', icon: 'user' },
};

function TabBar({ state, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', backgroundColor: colors.white, borderTopWidth: 1, borderTopColor: colors.line, paddingTop: 10, paddingHorizontal: 28, paddingBottom: Math.max(insets.bottom, 12) + 8 }}>
      {state.routes.map((route, i) => {
        const t = TABS[route.name];
        if (!t) return null;
        const on = state.index === i;
        return (
          <Pressable
            key={route.key}
            onPress={() => {
              const e = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
              if (!on && !e.defaultPrevented) navigation.navigate(route.name);
            }}
            style={{ alignItems: 'center', gap: 4, minWidth: 56 }}
          >
            <Icon name={t.icon} size={24} color={on ? colors.accent : colors.light} />
            <Txt size={11} weight={on ? 'semibold' : 'medium'} color={on ? colors.accent : colors.light}>{t.label}</Txt>
          </Pressable>
        );
      })}
    </View>
  );
}

export default function TabsLayout() {
  return (
    <Tabs tabBar={(p) => <TabBar {...p} />} screenOptions={{ headerShown: false }}>
      <Tabs.Screen name="home" />
      <Tabs.Screen name="trips" />
      <Tabs.Screen name="host" />
      <Tabs.Screen name="profile" />
    </Tabs>
  );
}
