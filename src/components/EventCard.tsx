import Feather from '@expo/vector-icons/Feather';
import { Link } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { categoryLabels, deadlineLabel, levelLabels, placeLabel } from '@/lib/format';
import { categoryColors, colors, fonts, radius, spacing } from '@/theme';
import type { QadamEvent } from '@/types';

import { Pill } from './Pill';
import { ValueBars } from './ValueBars';

export function EventCard({ event }: { event: QadamEvent }) {
  const color = categoryColors[event.category];
  const deadline = deadlineLabel(event);
  const place = placeLabel(event);

  return (
    <Link href={{ pathname: '/opportunities/[id]', params: { id: event.id } }} asChild>
      <Pressable
        accessibilityRole="button"
        style={({ pressed }) => [styles.card, pressed && { opacity: 0.85 }]}>
        <View style={[styles.stripe, { backgroundColor: color }]} />
        <View style={styles.body}>
          <View style={styles.top}>
            <Pill label={categoryLabels[event.category]} color={color} />
            {event.is_featured ? <Text style={styles.featured}>★ Выбор Qadam</Text> : null}
          </View>
          <Text style={styles.title} numberOfLines={2}>
            {event.title}
          </Text>
          <Text style={styles.meta} numberOfLines={1}>
            {[event.organizer, levelLabels[event.level], place].filter(Boolean).join(' · ')}
          </Text>
          <View style={styles.bottom}>
            <ValueBars value={event.value} showLabel />
            {deadline ? (
              <View style={styles.deadline}>
                <Feather name="clock" size={13} color={colors.textMuted} />
                <Text style={styles.meta}>{deadline}</Text>
              </View>
            ) : null}
          </View>
        </View>
      </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: colors.card,
    borderRadius: radius.card,
    overflow: 'hidden',
  },
  stripe: { width: 6 },
  body: { flex: 1, padding: spacing.lg, gap: spacing.sm },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  featured: { fontFamily: fonts.bodySemiBold, fontSize: 12, color: colors.accent },
  title: { fontFamily: fonts.headingBold, fontSize: 17, color: colors.text, lineHeight: 22 },
  meta: { fontFamily: fonts.body, fontSize: 13, color: colors.textMuted },
  bottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.xs,
  },
  deadline: { flexDirection: 'row', alignItems: 'center', gap: 4 },
});
