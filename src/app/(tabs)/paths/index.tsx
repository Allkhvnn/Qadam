import Feather from '@expo/vector-icons/Feather';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Header } from '@/components/Header';
import { Pill } from '@/components/Pill';
import { Screen } from '@/components/Screen';
import { pathMeta, pathRoute } from '@/lib/format';
import { usePaths } from '@/lib/queries';
import { colors, fonts, spacing } from '@/theme';

export default function PathsScreen() {
  const { data: paths, error, refetch } = usePaths();
  const [direction, setDirection] = useState<string | null>(null);
  const directions = useMemo(
    () => [...new Set((paths ?? []).map((p) => p.direction?.trim()).filter((d): d is string => !!d))].sort(),
    [paths],
  );
  const shown = paths?.filter((p) => !direction || p.direction?.trim() === direction);

  return (
    <Screen>
      <Header title="Менторы" subtitle="Студенты топ-вузов: их путь и встреча с ними" />

      {directions.length > 1 ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filters}
          style={styles.filtersWrap}>
          {[null, ...directions].map((d) => (
            <Pill key={d ?? 'all'} label={d ?? 'Все'} active={direction === d} onPress={() => setDirection(d)} />
          ))}
        </ScrollView>
      ) : null}

      {shown ? (
        shown.length ? (
          shown.map((path) => (
            <Pressable
              key={path.id}
              accessibilityRole="button"
              onPress={() => router.push(`/paths/${path.id}`)}>
              <Card>
                <Text style={styles.route}>{pathRoute(path)}</Text>
                {pathMeta(path) ? <Text style={styles.meta}>{pathMeta(path)}</Text> : null}
                <View style={styles.bottom}>
                  {path.direction ? <Text style={styles.direction}>{path.direction}</Text> : <View />}
                  <Feather name="arrow-right" size={18} color={colors.text} />
                </View>
              </Card>
            </Pressable>
          ))
        ) : (
          <Text style={styles.empty}>Истории скоро появятся</Text>
        )
      ) : error ? (
        <Card>
          <Text style={styles.meta}>Не удалось загрузить: {error.message}</Text>
          <Button title="Повторить" variant="secondary" onPress={() => refetch()} />
        </Card>
      ) : (
        <ActivityIndicator color={colors.primary} />
      )}

      {paths?.length && paths.length < 4 ? (
        <Text style={styles.soon}>Мы только начали — скоро здесь будут студенты из других вузов</Text>
      ) : null}
      <Text style={styles.note}>Каждый путь индивидуален — это ориентир, а не гарантия</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  filtersWrap: { marginHorizontal: -spacing.xl },
  filters: { gap: 10, paddingHorizontal: spacing.xl, paddingVertical: 4 },
  route: { fontFamily: fonts.heading, fontSize: 18, color: colors.text, lineHeight: 24 },
  meta: { fontFamily: fonts.body, fontSize: 14, color: colors.textMuted },
  bottom: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm },
  direction: { flex: 1, fontFamily: fonts.bodySemiBold, fontSize: 13, color: colors.primary },
  empty: { fontFamily: fonts.body, fontSize: 15, color: colors.textMuted, textAlign: 'center' },
  soon: { fontFamily: fonts.bodySemiBold, fontSize: 14, color: colors.textMuted, textAlign: 'center' },
  note: { fontFamily: fonts.body, fontSize: 12, color: colors.textMuted, textAlign: 'center' },
});
