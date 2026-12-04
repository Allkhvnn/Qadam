import Feather from '@expo/vector-icons/Feather';
import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, fonts, minTouch, radius, spacing } from '@/theme';

type FeatherName = keyof typeof Feather.glyphMap;

const TABS: Record<string, { label: string; icon: FeatherName }> = {
  index: { label: 'Путь', icon: 'compass' },
  opportunities: { label: 'Возможности', icon: 'zap' },
  journal: { label: 'Журнал', icon: 'book-open' },
  mentor: { label: 'Ментор', icon: 'edit-3' },
};

// Dark floating bottom bar: active tab is a blue pill with a label, others are icons only.
export function TabBar({ state, emitter, navigateToTab }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.wrap, { bottom: Math.max(insets.bottom, spacing.md) }]}>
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
                color={focused ? colors.white : colors.tabInactive}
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
    backgroundColor: colors.dark,
    borderRadius: radius.cardLarge,
    padding: spacing.sm,
    shadowColor: colors.dark,
    shadowOpacity: 0.25,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 10,
  },
  item: {
    minWidth: minTouch + 8,
    height: minTouch + 4,
    borderRadius: radius.button + 4,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    paddingHorizontal: spacing.md,
  },
  itemActive: {
    backgroundColor: colors.primary,
    gap: spacing.sm,
    flexShrink: 1,
  },
  label: {
    color: colors.white,
    fontFamily: fonts.bodySemiBold,
    fontSize: 13,
    flexShrink: 1,
  },
});
