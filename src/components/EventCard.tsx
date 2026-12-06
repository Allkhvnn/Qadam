import Feather from '@expo/vector-icons/Feather';
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { categoryIcons, categoryLabels, deadlineLabel, levelLabels, placeLabel, valueLabels } from '@/lib/format';
import { categoryColors, colors, fonts, outlines, radius, spacing } from '@/theme';
import type { QadamEvent } from '@/types';

import { Button } from './Button';
import { IconTile } from './IconTile';
import { ValueBars } from './ValueBars';

const open = (event: QadamEvent) =>
  router.push({ pathname: '/opportunities/[id]', params: { id: event.id } });

export function EventCard({ event }: { event: QadamEvent }) {
  const place = placeLabel(event);
  return (
    <Pressable onPress={() => open(event)} accessibilityRole="button" style={styles.card}>
      <IconTile name={categoryIcons[event.category]} color={categoryColors[event.category]} />
      <View style={styles.body}>
        <Text style={styles.eyebrow}>
          {[categoryLabels[event.category], place].filter(Boolean).join(' · ').toUpperCase()}
        </Text>
        <Text style={styles.title} numberOfLines={2}>
          {event.title}
        </Text>
        <Text style={styles.meta}>{deadlineLabel(event)}</Text>
        <View style={styles.value}>
          <ValueBars value={event.value} />
          <Text style={styles.valueText}>{event.value}/5</Text>
        </View>
      </View>
      <View style={styles.arrow}>
        <Feather name="arrow-right" size={17} color={colors.dark} />
      </View>
    </Pressable>
  );
}

// Big "magazine cover" card for the top Qadam pick.
export function FeaturedEventCard({ event }: { event: QadamEvent }) {
  return (
    <View style={styles.featured}>
      <View style={styles.circle} />
      <View style={styles.featuredTop}>
        <Text style={styles.featuredEyebrow}>ВЫБОР QADAM</Text>
        <Text style={styles.deadline}>{deadlineLabel(event)}</Text>
      </View>
      <View style={styles.featuredIcon}>
        <Feather name={categoryIcons[event.category]} size={26} color={colors.dark} />
      </View>
      <Text style={styles.featuredMeta}>
        {levelLabels[event.level]} уровень · {categoryLabels[event.category].toLowerCase()}
      </Text>
      <Text style={styles.featuredTitle} numberOfLines={4}>
        {event.title}
      </Text>
      {event.description ? (
        <Text style={styles.featuredMeta} numberOfLines={2}>
          {event.description}
        </Text>
      ) : null}
      <View style={styles.featuredValue}>
        <View>
          <Text style={styles.featuredEyebrow}>ЦЕННОСТЬ ДЛЯ ВУЗОВ</Text>
          <Text style={styles.featuredValueText}>{valueLabels[event.value]}</Text>
        </View>
        <ValueBars value={event.value} color={colors.dark} track="#12141C20" />
      </View>
      <Button title="Смотреть и записаться" icon="arrow-right" onPress={() => open(event)} />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: 14,
    borderRadius: radius.card,
    backgroundColor: colors.card,
    ...outlines.medium,
  },
  body: { flex: 1, gap: 3 },
  eyebrow: { fontFamily: fonts.bodySemiBold, fontSize: 11, letterSpacing: 0.4, color: colors.textMuted },
  title: { fontFamily: fonts.heading, fontSize: 16, lineHeight: 21, color: colors.text },
  meta: { fontFamily: fonts.body, fontSize: 13, color: colors.textMuted },
  value: { flexDirection: 'row', alignItems: 'flex-end', gap: 7, marginTop: 4 },
  valueText: { fontFamily: fonts.heading, fontSize: 12, color: colors.primary },
  arrow: {
    width: 34,
    height: 34,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.dark,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  featured: {
    padding: 20,
    gap: 6,
    borderRadius: radius.cardLarge,
    backgroundColor: colors.accent,
    ...outlines.large,
  },
  circle: {
    position: 'absolute',
    right: 14,
    top: 66,
    width: 110,
    height: 110,
    borderRadius: 55,
    borderWidth: 20,
    borderColor: '#12141C12',
  },
  featuredTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  featuredEyebrow: { fontFamily: fonts.heading, fontSize: 11, letterSpacing: 1, color: colors.dark },
  deadline: {
    fontFamily: fonts.bodySemiBold,
    fontSize: 12,
    color: colors.dark,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: colors.dark,
    backgroundColor: colors.card,
    overflow: 'hidden',
  },
  featuredIcon: {
    width: 56,
    height: 56,
    borderRadius: 14,
    marginVertical: spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.card,
    ...outlines.medium,
  },
  featuredMeta: { fontFamily: fonts.body, fontSize: 13, lineHeight: 18, color: '#343743' },
  featuredTitle: {
    fontFamily: fonts.heading,
    fontSize: 29,
    lineHeight: 33,
    letterSpacing: -1.2,
    color: colors.dark,
  },
  featuredValue: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    marginVertical: spacing.md,
  },
  featuredValueText: { fontFamily: fonts.heading, fontSize: 15, color: colors.dark },
});
