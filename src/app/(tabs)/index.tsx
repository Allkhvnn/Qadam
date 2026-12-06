import { router } from 'expo-router';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Header } from '@/components/Header';
import { IconTile } from '@/components/IconTile';
import { Ring } from '@/components/Ring';
import { Screen } from '@/components/Screen';
import { SectionHeading } from '@/components/SectionHeading';
import { getGoals, getProfileStrength } from '@/lib/goals';
import { useActivities } from '@/lib/queries';
import { colors, fonts, outlines, radius, spacing } from '@/theme';

const RING_COLORS = [colors.primary, colors.accent, '#FF6B8A', '#7B5CF0', colors.success];

export default function PathScreen() {
  const { data: activities, error, refetch } = useActivities();
  const profile = activities ? getProfileStrength(activities) : null;

  return (
    <Screen>
      <Header title="Привет!" subtitle="Твой путь к поступлению" />

      {activities ? (
        <>
          <View style={styles.profile}>
            <View style={styles.profileText}>
              <Text style={styles.profileEyebrow}>ТВОЙ ПРОГРЕСС</Text>
              <Text style={styles.profileTitle}>
                {profile ? 'Сила твоего профиля' : 'Оцени первую активность'}
              </Text>
              <Text style={styles.profileHint}>
                {profile ? 'Средняя оценка активностей' : 'И здесь появится сила профиля'}
              </Text>
            </View>
            <View accessible accessibilityLabel={`Сила профиля: ${profile?.strength ?? 0} из 100`}>
              <Ring
                size={132}
                stroke={13}
                progress={(profile?.strength ?? 0) / 100}
                color={colors.accent}
                track="#FFFFFF35">
                <Text style={styles.strength}>{profile?.strength ?? '–'}</Text>
                <Text style={styles.strengthMax}>из 100</Text>
              </Ring>
            </View>
          </View>

          <Button
            title="Проверить ценность активности"
            variant="accent"
            icon="target"
            onPress={() => router.push('/value-check')}
          />

          {profile ? (
            <View style={styles.criteria}>
              {profile.criteria.map(({ key, label, percent }, i) => (
                <View
                  key={key}
                  style={styles.criterion}
                  accessible
                  accessibilityLabel={`${label}: ${percent} из 100`}>
                  <Ring size={44} stroke={5} progress={percent / 100} color={RING_COLORS[i]} track={colors.border}>
                    <Text style={styles.percent}>{percent}</Text>
                  </Ring>
                  <Text style={styles.criterionLabel} numberOfLines={1} adjustsFontSizeToFit>
                    {label}
                  </Text>
                </View>
              ))}
            </View>
          ) : null}

          <View style={styles.section}>
            <SectionHeading eyebrow="ТВОЙ ПЛАН" title="Цели до 11 класса" />
            {getGoals(activities).map((goal) => (
              <Card key={goal.title} style={styles.goal}>
                <IconTile name={goal.icon} color={goal.color} />
                <View style={styles.goalMain}>
                  <View style={styles.goalTop}>
                    <Text style={styles.goalTitle}>{goal.title}</Text>
                    <Text style={[styles.goalLabel, goal.progress === 1 && { color: colors.success }]}>
                      {goal.label}
                    </Text>
                  </View>
                  <View style={styles.track}>
                    <View
                      style={{ height: '100%', width: `${goal.progress * 100}%`, backgroundColor: goal.color }}
                    />
                  </View>
                </View>
              </Card>
            ))}
          </View>
        </>
      ) : error ? (
        <Card>
          <Text style={styles.goalTitle}>Не удалось загрузить: {error.message}</Text>
          <Button title="Повторить" variant="secondary" onPress={() => refetch()} />
        </Card>
      ) : (
        <ActivityIndicator color={colors.primary} />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  profile: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: 190,
    padding: 20,
    marginBottom: spacing.sm,
    borderRadius: radius.cardLarge,
    backgroundColor: colors.primary,
    ...outlines.large,
  },
  profileText: { flex: 1, gap: 10 },
  profileEyebrow: { fontFamily: fonts.heading, fontSize: 11, letterSpacing: 1.2, color: colors.white },
  profileTitle: {
    fontFamily: fonts.heading,
    fontSize: 22,
    lineHeight: 26,
    letterSpacing: -0.6,
    color: colors.white,
  },
  profileHint: { fontFamily: fonts.body, fontSize: 13, lineHeight: 18, color: colors.white },
  strength: { fontFamily: fonts.heading, fontSize: 38, lineHeight: 44, color: colors.white },
  strengthMax: { fontFamily: fonts.bodySemiBold, fontSize: 12, color: colors.white },
  criteria: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  criterion: {
    flexGrow: 1,
    flexBasis: '45%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 11,
    borderRadius: 17,
    backgroundColor: colors.card,
    ...outlines.medium,
  },
  percent: { fontFamily: fonts.heading, fontSize: 12, color: colors.text },
  criterionLabel: { flex: 1, fontFamily: fonts.bodySemiBold, fontSize: 13, color: colors.text },
  section: { gap: spacing.md, marginTop: spacing.md },
  goal: { flexDirection: 'row', alignItems: 'center', padding: 14 },
  goalMain: { flex: 1, gap: 9 },
  goalTop: { flexDirection: 'row', justifyContent: 'space-between', gap: spacing.sm },
  goalTitle: { flexShrink: 1, fontFamily: fonts.heading, fontSize: 14, color: colors.text },
  goalLabel: { fontFamily: fonts.heading, fontSize: 13, color: colors.text },
  track: {
    height: 9,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: colors.dark,
    backgroundColor: colors.white,
    overflow: 'hidden',
  },
});
