import Feather from '@expo/vector-icons/Feather';
import { useLocalSearchParams } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BackButton } from '@/components/BackButton';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Pill } from '@/components/Pill';
import { ValueBars } from '@/components/ValueBars';
import {
  categoryIcons,
  categoryLabels,
  deadlineLabel,
  formatDate,
  levelLabels,
  participationLabels,
  placeLabel,
  valueLabels,
} from '@/lib/format';
import { useCreateSignup, useEvent, useSignup } from '@/lib/queries';
import { categoryColors, colors, fonts, spacing, tabBarSpace } from '@/theme';

export default function EventScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: event, isLoading, error } = useEvent(id);
  const { data: signup } = useSignup(id);
  const createSignup = useCreateSignup();

  const openRegistration = async (url: string) => {
    try {
      await WebBrowser.openBrowserAsync(url);
    } catch {
      Alert.alert('Не удалось открыть сайт', url);
    }
  };

  const onSignup = () => {
    if (!event) return;
    createSignup.mutate(event.id, {
      onSuccess: () => openRegistration(event.registration_url),
      onError: (e) => Alert.alert('Не удалось записаться', e.message),
    });
  };

  if (isLoading || error || !event) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <View style={styles.content}>
          <BackButton fallback="/opportunities" />
          {isLoading ? (
            <ActivityIndicator color={colors.primary} />
          ) : (
            <Text style={styles.muted}>Мероприятие не найдено{error ? `: ${error.message}` : ''}</Text>
          )}
        </View>
      </SafeAreaView>
    );
  }

  const color = categoryColors[event.category];
  const facts = [
    { icon: 'award' as const, text: levelLabels[event.level] + ' уровень' },
    { icon: 'map-pin' as const, text: placeLabel(event) },
    { icon: 'clock' as const, text: deadlineLabel(event) },
    {
      icon: 'calendar' as const,
      text: event.event_date ? `Проходит ${formatDate(event.event_date)}` : null,
    },
    {
      icon: 'users' as const,
      text: event.participation.length
        ? 'Можно как: ' +
          event.participation.map((p) => participationLabels[p] ?? p).join(', ').toLowerCase()
        : null,
    },
    { icon: 'book' as const, text: event.grades.length ? `Классы: ${event.grades.join(', ')}` : null },
  ].filter((f) => f.text);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <BackButton fallback="/opportunities" />
        <View style={styles.row}>
          <Pill label={categoryLabels[event.category]} icon={categoryIcons[event.category]} color={color} />
          {event.is_featured ? <Text style={styles.featured}>★ Выбор Qadam</Text> : null}
        </View>
        <Text style={styles.title}>{event.title}</Text>
        <Text style={styles.muted}>{event.organizer}</Text>

        <Card style={{ backgroundColor: colors.accent }}>
          <View style={styles.row}>
            <View>
              <Text style={styles.featured}>ЦЕННОСТЬ ДЛЯ ВУЗОВ</Text>
              <Text style={styles.cardTitle}>{valueLabels[event.value]}</Text>
            </View>
            <ValueBars value={event.value} color={colors.dark} track="#12141C20" />
          </View>
          {event.highlights.length ? (
            <View style={styles.highlights}>
              {event.highlights.map((h) => (
                <Pill key={h} label={h} />
              ))}
            </View>
          ) : null}
        </Card>

        <Card>
          {facts.map((f) => (
            <View key={f.icon} style={styles.fact}>
              <Feather name={f.icon} size={16} color={colors.textMuted} />
              <Text style={styles.factText}>{f.text}</Text>
            </View>
          ))}
        </Card>

        {event.description ? (
          <Card>
            <Text style={styles.cardTitle}>О мероприятии</Text>
            <Text style={styles.body}>{event.description}</Text>
          </Card>
        ) : null}

        <View style={styles.actions}>
          {signup ? (
            <>
              <View style={styles.done}>
                <Feather name="check-circle" size={18} color={colors.primary} />
                <Text style={styles.doneText}>Ты отметил это мероприятие в Qadam</Text>
              </View>
              <Button
                title="Открыть сайт регистрации"
                variant="secondary"
                onPress={() => openRegistration(event.registration_url)}
              />
            </>
          ) : (
            <Button
              title="Записаться через Qadam"
              onPress={onSignup}
              loading={createSignup.isPending}
            />
          )}
          <Text style={styles.hint}>
            Регистрация проходит на сайте организатора. Проверено {formatDate(event.verified_at)}.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.xl, paddingBottom: tabBarSpace, gap: spacing.md },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  featured: { fontFamily: fonts.bodySemiBold, fontSize: 12, color: colors.dark },
  title: { fontFamily: fonts.heading, fontSize: 30, letterSpacing: -1.2, color: colors.text, lineHeight: 35 },
  muted: { fontFamily: fonts.body, fontSize: 15, color: colors.textMuted },
  cardTitle: { fontFamily: fonts.heading, fontSize: 18, color: colors.text },
  highlights: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  fact: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: 2 },
  factText: { fontFamily: fonts.body, fontSize: 15, color: colors.text, flex: 1 },
  body: { fontFamily: fonts.body, fontSize: 15, color: colors.text, lineHeight: 22 },
  actions: { gap: spacing.md, marginTop: spacing.sm },
  done: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, justifyContent: 'center' },
  doneText: { fontFamily: fonts.bodySemiBold, fontSize: 15, color: colors.primary },
  hint: { fontFamily: fonts.body, fontSize: 12, color: colors.textMuted, textAlign: 'center' },
});
