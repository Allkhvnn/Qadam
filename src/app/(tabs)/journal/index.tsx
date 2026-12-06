import { router } from 'expo-router';
import { ActivityIndicator, FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ActivityCard } from '@/components/ActivityCard';
import { Button } from '@/components/Button';
import { activityHours, formatHours } from '@/lib/activityForm';
import { useActivities } from '@/lib/queries';
import { colors, fonts, radius, spacing } from '@/theme';

export default function JournalScreen() {
  const { data, isLoading, error, refetch, isRefetching } = useActivities();
  const activities = data ?? [];
  const hours = activities.reduce((sum, a) => sum + activityHours(a), 0);

  const header = (
    <View style={styles.header}>
      <Text style={styles.title}>Журнал</Text>
      <View style={styles.summary}>
        <View style={styles.stat}>
          <Text style={styles.statValue}>{data ? formatHours(hours) : '–'}</Text>
          <Text style={styles.statLabel}>всего часов</Text>
        </View>
        <View style={styles.stat}>
          <Text style={styles.statValue}>{data ? activities.length : '–'}</Text>
          <Text style={styles.statLabel}>в журнале</Text>
        </View>
      </View>
      <Button title="Добавить активность" onPress={() => router.push('/journal/new')} />
    </View>
  );

  const empty = isLoading ? (
    <ActivityIndicator color={colors.primary} />
  ) : error ? (
    <View style={styles.empty}>
      <Text style={styles.emptyText}>Не удалось загрузить: {error.message}</Text>
      <Button title="Повторить" variant="secondary" onPress={() => refetch()} />
    </View>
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

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  list: { padding: spacing.xl, paddingBottom: 120, gap: spacing.md },
  header: { gap: spacing.lg, marginBottom: spacing.sm },
  title: { fontFamily: fonts.heading, fontSize: 28, color: colors.text },
  summary: {
    flexDirection: 'row',
    backgroundColor: colors.dark,
    borderRadius: radius.card,
    padding: spacing.xl,
  },
  stat: { flex: 1 },
  statValue: { fontFamily: fonts.heading, fontSize: 28, color: colors.white },
  statLabel: { fontFamily: fonts.body, fontSize: 13, color: colors.tabInactive },
  empty: { gap: spacing.md },
  emptyText: { fontFamily: fonts.body, fontSize: 15, color: colors.textMuted, textAlign: 'center' },
});
