import { router } from 'expo-router';
import { ActivityIndicator, FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ActivityCard } from '@/components/ActivityCard';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Header } from '@/components/Header';
import { HoursCard } from '@/components/HoursCard';
import { SectionHeading } from '@/components/SectionHeading';
import { getProfileMap } from '@/lib/goals';
import { useActivities } from '@/lib/queries';
import { colors, fonts, spacing, tabBarSpace } from '@/theme';

export default function JournalScreen() {
  const { data, isLoading, error, refetch, isRefetching } = useActivities();
  const activities = data ?? [];

  const header = (
    <View style={styles.header}>
      <Header title="Журнал" subtitle="Твой опыт в одном месте" />
      {data ? (
        <>
          <HoursCard activities={activities} />
          <Card style={styles.summary}>
            <Stat value={activities.length} label="в журнале" />
            <Stat value={activities.filter((a) => a.result).length} label="с результатом" />
            <Stat value={getProfileMap(activities).longTerm} label="от 6 месяцев" />
          </Card>
        </>
      ) : null}
      <Button
        title="Раскрыть новую активность"
        variant="accent"
        icon="message-circle"
        onPress={() => router.navigate('/reveal')}
      />
      <Button
        title="Добавить вручную"
        variant="secondary"
        icon="plus"
        onPress={() => router.push('/journal/new')}
      />
      <SectionHeading eyebrow="МОЙ ОПЫТ" title="Активности" />
    </View>
  );

  const empty = isLoading ? (
    <ActivityIndicator color={colors.primary} />
  ) : error ? (
    <Card>
      <Text style={styles.emptyText}>Не удалось загрузить: {error.message}</Text>
      <Button title="Повторить" variant="secondary" onPress={() => refetch()} />
    </Card>
  ) : (
    <Text style={styles.emptyText}>Пока пусто. Начни с любого опыта: кружок, подработка или помощь дома</Text>
  );

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <FlatList
        data={activities}
        keyExtractor={(a) => a.id}
        renderItem={({ item }) => <ActivityCard activity={item} />}
        ListHeaderComponent={header}
        ListEmptyComponent={empty}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={() => {
              refetch();
            }}
            tintColor={colors.primary}
          />
        }
      />
    </SafeAreaView>
  );
}

function Stat({ value, label }: { value: number; label: string }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  list: { padding: spacing.xl, paddingBottom: tabBarSpace, gap: 14 },
  header: { gap: spacing.lg },
  summary: { flexDirection: 'row', marginTop: spacing.xs, paddingHorizontal: spacing.sm, gap: 0 },
  stat: { flex: 1, alignItems: 'center' },
  statValue: { fontFamily: fonts.heading, fontSize: 21, color: colors.text },
  statLabel: { fontFamily: fonts.body, fontSize: 12, color: colors.textMuted },
  emptyText: { fontFamily: fonts.body, fontSize: 15, color: colors.textMuted, textAlign: 'center' },
});
