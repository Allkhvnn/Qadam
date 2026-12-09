import { useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { EventCard, FeaturedEventCard } from '@/components/EventCard';
import { Header } from '@/components/Header';
import { Pill } from '@/components/Pill';
import { SectionHeading } from '@/components/SectionHeading';
import { categoryIcons } from '@/lib/format';
import { useEvents, useProfile } from '@/lib/queries';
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
  { label: 'Конкурсы', value: 'competition' },
  { label: 'Программы', value: 'program' },
];

export default function OpportunitiesScreen() {
  const [category, setCategory] = useState<EventCategory | null>(null);
  const { data: all, isLoading, error, refetch, isRefetching } = useEvents();
  const { data: profile } = useProfile();
  const cities = useMemo(
    () => [...new Set((all ?? []).map((e) => e.city?.trim()).filter((c): c is string => !!c))].sort(),
    [all],
  );
  // Until the student picks a city, the one from the survey is used (if the feed has it).
  const [pickedCity, setCity] = useState<string | null | undefined>(undefined);
  const surveyCity = cities.find((c) => c.toLowerCase() === profile?.city?.trim().toLowerCase()) ?? null;
  const city = pickedCity === undefined ? surveyCity : pickedCity;
  const planIds = new Set(
    (profile?.plan?.periods ?? []).flatMap((p) => p.steps.map((s) => s.event_id)).filter(Boolean),
  );
  // Events without a city (whole country or online) are shown for every city.
  const data = all?.filter(
    (e) => (!category || e.category === category) && (!city || !e.city?.trim() || e.city.trim() === city),
  );
  // Events from the plan come first; then the featured one becomes the cover card.
  const forYou = (data ?? []).filter((e) => planIds.has(e.id));
  const others = (data ?? []).filter((e) => !planIds.has(e.id));
  const featured = others[0]?.is_featured ? others[0] : null;
  const rest = featured ? others.slice(1) : others;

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
      {cities.length ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filters}
          style={styles.filtersWrap}>
          {[null, ...cities].map((c) => (
            <Pill
              key={c ?? 'all'}
              label={c ?? 'Все города'}
              icon="map-pin"
              active={city === c}
              onPress={() => setCity(c)}
            />
          ))}
        </ScrollView>
      ) : null}
      {forYou.length ? (
        <View style={styles.forYou}>
          <SectionHeading eyebrow="ИЗ ТВОЕГО ПЛАНА" title="Для тебя" />
          {forYou.map((e) => (
            <EventCard key={e.id} event={e} />
          ))}
        </View>
      ) : null}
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
  ) : featured || forYou.length ? null : (
    <Text style={styles.emptyText}>По этим фильтрам пока нет открытых мероприятий</Text>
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
  forYou: { gap: 14, marginBottom: spacing.sm },
  emptyText: { fontFamily: fonts.body, fontSize: 15, color: colors.textMuted, textAlign: 'center' },
});
