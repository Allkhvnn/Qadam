import { router } from 'expo-router';
import { ActivityIndicator, StyleSheet, Text, View , Pressable } from 'react-native';

import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Header } from '@/components/Header';
import { IconTile } from '@/components/IconTile';
import { ResetData } from '@/components/ResetData';
import { ProfileMap } from '@/components/ProfileMap';
import { Screen } from '@/components/Screen';
import { SectionHeading } from '@/components/SectionHeading';
import { getGoals } from '@/lib/goals';
import { PlanCard } from '@/components/PlanCard';
import { ProjectEntry } from '@/components/ProjectEntry';
import Feather from '@expo/vector-icons/Feather';

import { useActivities, useEvents, useProfile } from '@/lib/queries';
import { colors, fonts, spacing } from '@/theme';

export default function PathScreen() {
  const { data: activities, error, refetch } = useActivities();
  const { data: profile } = useProfile();
  const { data: events } = useEvents();
  const plan = profile?.plan;

  return (
    <Screen>
      <Header title="Привет!" subtitle="Твой путь к поступлению" />
      <ProjectEntry />
      {plan ? <PlanCard plan={plan} events={events} /> : null}

      {activities ? (
        <>
          <ProfileMap activities={activities} />
          <Pressable accessibilityRole="button" style={styles.journal} onPress={() => router.navigate('/journal')}>
            <Feather name="book-open" size={18} color={colors.text} />
            <Text style={styles.journalText}>Мой журнал активностей ({activities.length})</Text>
            <Feather name="arrow-right" size={18} color={colors.text} />
          </Pressable>
          <Button
            title="Раскрыть активность"
            variant="accent"
            icon="message-circle"
            onPress={() => router.navigate('/reveal')}
          />

          <View style={styles.section}>
            <SectionHeading eyebrow={plan ? 'ПО ЖУРНАЛУ' : 'ТВОЙ ПЛАН'} title="Цели до 11 класса" />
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

      <ResetData />
    </Screen>
  );
}

const styles = StyleSheet.create({
  journal: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  journalText: { flex: 1, fontFamily: fonts.bodySemiBold, fontSize: 15, color: colors.text },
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
