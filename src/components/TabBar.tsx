import Feather from '@expo/vector-icons/Feather';
import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useKeyboardOpen } from '@/lib/useKeyboardOpen';
import { colors, fonts, minTouch, spacing } from '@/theme';

type FeatherName = keyof typeof Feather.glyphMap;

const TABS: Record<string, { label: string; icon: FeatherName }> = {
  index: { label: 'Путь', icon: 'home' },
  opportunities: { label: 'Возможности', icon: 'zap' },
  paths: { label: 'Истории', icon: 'users' },
  journal: { label: 'Журнал', icon: 'book-open' },
  reveal: { label: 'Раскрой', icon: 'message-circle' },
};

// Outlined floating bottom bar: active tab is a dark pill with a label, others are icons only.
export function TabBar({ state, emitter, navigateToTab }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  // Otherwise the bar could sit on top of the keyboard and cover the input.
  const keyboardOpen = useKeyboardOpen();
  if (keyboardOpen) return null;

  return (
    <View style={[styles.wrap, { bottom: Math.max(insets.bottom, spacing.lg) }]}>
      <View style={styles.bar}>
        {state.routes.map((route, index) => {
          const tab = TABS[route.name];
          if (!tab) return null;
          const focused = state.index === index;

          const onPress = () => {
            const event = emitter.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });
            if (!focused && !event.defaultPrevented) navigateToTab(route.key);
          };

          return (
            <Pressable
              key={route.key}
              onPress={onPress}
              accessibilityRole="tab"
              accessibilityState={{ selected: focused }}
              accessibilityLabel={tab.label}
              style={[styles.item, focused && styles.itemActive]}>
              <Feather
                name={tab.icon}
                size={20}
                color={focused ? colors.white : colors.textMuted}
              />
              {focused && (
                <Text style={styles.label} numberOfLines={1}>
                  {tab.label}
                </Text>
              )}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    left: spacing.lg,
    right: spacing.lg,
  },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.card,
    borderRadius: 22,
    padding: 6,
    borderWidth: 2,
    borderColor: colors.dark,
    boxShadow: `5px 6px 0px ${colors.dark}`,
  },
  item: {
    minWidth: minTouch,
    height: 54,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    paddingHorizontal: spacing.sm,
  },
  itemActive: {
    paddingHorizontal: 10,
    backgroundColor: colors.dark,
    gap: 6,
    flexShrink: 1,
  },
  label: {
    color: colors.white,
    fontFamily: fonts.bodySemiBold,
    fontSize: 12,
    flexShrink: 1,
  },
});
