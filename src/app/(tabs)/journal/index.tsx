import { router } from 'expo-router';
import { ActivityIndicator, FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ActivityCard } from '@/components/ActivityCard';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Header } from '@/components/Header';
import { HoursCard } from '@/components/HoursCard';
import { SectionHeading } from '@/components/SectionHeading';
import { useActivities } from '@/lib/queries';
import { colors, fonts, spacing, tabBarSpace } from '@/theme';

export default function JournalScreen() {
  const { data, isLoading, error, refetch, isRefetching } = useActivities();
  const activities = data ?? [];
  const totals = activities.flatMap((a) => (a.total === null ? [] : [a.total]));
  const average = totals.length
    ? (totals.reduce((sum, t) => sum + t, 0) / totals.length).toFixed(1).replace('.', ',')
    : '–';

  const header = (
    <View style={styles.header}>
      <Header title="Журнал" subtitle="Твой опыт в одном месте" />
      {data ? (
        <>
          <HoursCard activities={activities} />
          <Card style={styles.summary}>
            <Stat value={activities.length} label="в журнале" />
            <Stat value={activities.filter((a) => a.result).length} label="с результатом" />
            <Stat value={average} label="средний балл" />
          </Card>
        </>
      ) : null}
      <Button title="Добавить активность" icon="plus" onPress={() => router.push('/journal/new')} />
      <Button
        title="Проверить ценность активности"
        variant="accent"
        icon="target"
        onPress={() => router.push('/value-check')}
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
    <Text style={styles.emptyText}>Пока пусто. Добавь первую активность: клуб, волонтёрство или проект</Text>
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

function Stat({ value, label }: { value: number | string; label: string }) {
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
