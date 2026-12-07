import Feather from '@expo/vector-icons/Feather';
import { StyleSheet, Text, View } from 'react-native';

import { activityIcons, activityLabels } from '@/lib/format';
import { getProfileMap } from '@/lib/goals';
import { activityColors, colors, fonts, outlines, radius, spacing } from '@/theme';
import type { Activity } from '@/types';

import { Pill } from './Pill';

export function ProfileMap({ activities }: { activities: Activity[] }) {
  const { filled, empty, longTerm, allShort } = getProfileMap(activities);

  return (
    <View style={styles.card}>
      <Text style={styles.eyebrow}>КАРТА ПРОФИЛЯ</Text>
      <Text style={styles.title}>
        {filled.length ? 'Что у тебя уже есть' : 'Расскажи о первом опыте'}
      </Text>
      {filled.length ? (
        <View style={styles.pills}>
          {filled.map(({ category, count }) => (
            <Pill
              key={category}
              label={`${activityLabels[category]} · ${count}`}
              icon={activityIcons[category]}
              color={activityColors[category]}
            />
          ))}
        </View>
      ) : (
        <Text style={styles.text}>Подойдёт всё: кружок, спорт, подработка или помощь дома</Text>
      )}
      {longTerm > 0 ? <Text style={styles.text}>Дольше 6 месяцев: {longTerm}</Text> : null}
      {allShort ? (
        <Text style={styles.text}>
          Пока всё недолгое, и это нормальное начало. Выбери то, что нравится, и продолжай
        </Text>
      ) : null}
      {empty.length ? (
        <>
          <Text style={styles.emptyTitle}>Пока пусто</Text>
          <View style={styles.pills}>
            {empty.map(({ category }) => (
              <View key={category} style={styles.empty}>
                <Feather name={activityIcons[category]} size={13} color={colors.white} />
                <Text style={styles.emptyText}>{activityLabels[category]}</Text>
              </View>
            ))}
          </View>
        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 20,
    gap: 10,
    marginBottom: spacing.sm,
    borderRadius: radius.cardLarge,
    backgroundColor: colors.primary,
    ...outlines.large,
  },
  eyebrow: { fontFamily: fonts.heading, fontSize: 11, letterSpacing: 1.2, color: colors.white },
  title: { fontFamily: fonts.heading, fontSize: 22, lineHeight: 26, letterSpacing: -0.6, color: colors.white },
  text: { fontFamily: fonts.body, fontSize: 14, lineHeight: 20, color: colors.white },
  pills: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  emptyTitle: { fontFamily: fonts.bodySemiBold, fontSize: 13, color: colors.white, marginTop: spacing.xs },
  empty: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#FFFFFF60',
  },
  emptyText: { fontFamily: fonts.body, fontSize: 12, color: colors.white },
});
