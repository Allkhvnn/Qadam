import { Tabs } from 'expo-router/js-tabs';

import { TabBar } from '@/components/TabBar';
import { colors } from '@/theme';

export default function TabsLayout() {
  return (
    <Tabs
      tabBar={(props) => <TabBar {...props} />}
      screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: colors.background } }}>
      <Tabs.Screen name="index" />
      <Tabs.Screen name="opportunities" />
      <Tabs.Screen name="project" />
      <Tabs.Screen name="reveal" />
      <Tabs.Screen name="paths" />
      {/* No tab button: opened from the home screen */}
      <Tabs.Screen name="journal" />
    </Tabs>
  );
}
