import { useState } from 'react';
import { ActivityIndicator, FlatList, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { EventCard } from '@/components/EventCard';
import { Pill } from '@/components/Pill';
import { useEvents } from '@/lib/queries';
import { categoryColors, colors, fonts, spacing } from '@/theme';
import type { EventCategory } from '@/types';

const FILTERS: { label: string; value: EventCategory | null }[] = [
  { label: 'Все', value: null },
  { label: 'Олимпиады', value: 'olympiad' },
  { label: 'Хакатоны', value: 'hackathon' },
  { label: 'Волонтёрство', value: 'volunteering' },
  { label: 'Лето', value: 'summer' },
  { label: 'Исследования', value: 'research' },
  { label: 'Стажировки', value: 'internship' },
];

export default function OpportunitiesScreen() {
  const [category, setCategory] = useState<EventCategory | null>(null);
  const { data, isLoading, error, refetch, isRefetching } = useEvents(category);

  const header = (
    <View style={styles.header}>
      <Text style={styles.title}>Возможности</Text>
      <Text style={styles.subtitle}>Мероприятия, которые ценят вузы США и Европы</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filters}
        style={styles.filtersWrap}>
        {FILTERS.map((f) => (
          <Pill
            key={f.label}
            label={f.label}
            color={f.value ? categoryColors[f.value] : undefined}
            active={category === f.value}
            onPress={() => setCategory(f.value)}
          />
        ))}
      </ScrollView>
    </View>
  );

  let empty = null;
  if (isLoading) empty = <ActivityIndicator color={colors.primary} style={{ marginTop: spacing.xl }} />;
  else if (error)
    empty = (
      <View style={styles.empty}>
        <Text style={styles.emptyText}>Не удалось загрузить: {error.message}</Text>
        <Button title="Повторить" variant="secondary" onPress={() => refetch()} />
      </View>
    );
  else
    empty = (
      <View style={styles.empty}>
        <Text style={styles.emptyText}>В этой категории пока нет открытых мероприятий</Text>
      </View>
    );

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <FlatList
        data={data ?? []}
        keyExtractor={(e) => e.id}
        renderItem={({ item }) => <EventCard event={item} />}
        ListHeaderComponent={header}
        ListEmptyComponent={empty}
        contentContainerStyle={styles.list}
        ItemSeparatorComponent={() => <View style={{ height: spacing.md }} />}
        refreshControl={
          <RefreshControl refreshing={isRefetching} onRefresh={() => { refetch(); }} tintColor={colors.primary} />
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  list: { padding: spacing.xl, paddingBottom: 120 },
  header: { gap: spacing.sm, marginBottom: spacing.lg },
  title: { fontFamily: fonts.heading, fontSize: 28, color: colors.text },
  subtitle: { fontFamily: fonts.body, fontSize: 15, color: colors.textMuted },
  filtersWrap: { marginHorizontal: -spacing.xl, marginTop: spacing.sm },
  filters: { gap: spacing.sm, paddingHorizontal: spacing.xl },
  empty: { gap: spacing.md, marginTop: spacing.xl, alignItems: 'center' },
  emptyText: { fontFamily: fonts.body, fontSize: 15, color: colors.textMuted, textAlign: 'center' },
});
