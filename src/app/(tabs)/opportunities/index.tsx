import { useState } from 'react';
import { ActivityIndicator, FlatList, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { EventCard, FeaturedEventCard } from '@/components/EventCard';
import { Header } from '@/components/Header';
import { Pill } from '@/components/Pill';
import { SectionHeading } from '@/components/SectionHeading';
import { categoryIcons } from '@/lib/format';
import { useEvents } from '@/lib/queries';
import { categoryColors, colors, fonts, spacing, tabBarSpace } from '@/theme';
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
  // Featured events are sorted first, so the top one becomes the cover card.
  const featured = data?.[0]?.is_featured ? data[0] : null;
  const rest = featured ? data!.slice(1) : (data ?? []);

  const header = (
    <View style={styles.header}>
      <Header title="Возможности" subtitle="Актуальные мероприятия для тебя" />
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filters}
        style={styles.filtersWrap}>
        {FILTERS.map((f) => (
          <Pill
            key={f.label}
            label={f.label}
            icon={f.value ? categoryIcons[f.value] : 'zap'}
            color={f.value ? categoryColors[f.value] : undefined}
            active={category === f.value}
            onPress={() => setCategory(f.value)}
          />
        ))}
      </ScrollView>
      {featured ? <FeaturedEventCard event={featured} /> : null}
      {rest.length ? (
        <View style={styles.heading}>
          <SectionHeading title="Сейчас актуально" />
        </View>
      ) : null}
    </View>
  );

  const empty = isLoading ? (
    <ActivityIndicator color={colors.primary} />
  ) : error ? (
    <Card>
      <Text style={styles.emptyText}>Не удалось загрузить: {error.message}</Text>
      <Button title="Повторить" variant="secondary" onPress={() => refetch()} />
    </Card>
  ) : featured ? null : (
    <Text style={styles.emptyText}>В этой категории пока нет открытых мероприятий</Text>
  );

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <FlatList
        data={rest}
        keyExtractor={(e) => e.id}
        renderItem={({ item }) => <EventCard event={item} />}
        ListHeaderComponent={header}
        ListEmptyComponent={empty ?? undefined}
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
  list: { padding: spacing.xl, paddingBottom: tabBarSpace, gap: 14 },
  header: { gap: spacing.md },
  // Full-bleed row; vertical padding keeps the hard shadows from being clipped.
  filtersWrap: { marginHorizontal: -spacing.xl },
  filters: { gap: 10, paddingHorizontal: spacing.xl, paddingVertical: 4 },
  heading: { marginTop: spacing.lg },
  emptyText: { fontFamily: fonts.body, fontSize: 15, color: colors.textMuted, textAlign: 'center' },
});
