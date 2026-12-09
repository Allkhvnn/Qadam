import Feather from '@expo/vector-icons/Feather';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { BackButton } from '@/components/BackButton';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Field } from '@/components/Field';
import { Header } from '@/components/Header';
import { Screen } from '@/components/Screen';
import { useCreateMeetingRequest } from '@/lib/queries';
import { colors, fonts, minTouch, spacing } from '@/theme';

// Meetings are arranged by hand: this only stores the request.
export default function MeetingRequestScreen() {
  const { pathId } = useLocalSearchParams<{ pathId: string }>();
  const [topic, setTopic] = useState('');
  const [times, setTimes] = useState('');
  const [contact, setContact] = useState('');
  const [parentAware, setParentAware] = useState(false);
  const create = useCreateMeetingRequest();

  const ready = topic.trim() && times.trim() && contact.trim().length >= 3 && parentAware && pathId;

  if (create.isSuccess) {
    return (
      <Screen>
        <Card style={styles.sent}>
          <Feather name="check-circle" size={40} color={colors.success} />
          <Text style={styles.sentTitle}>Запрос отправлен</Text>
          <Text style={styles.muted}>Мы свяжемся с тобой по указанному контакту.</Text>
        </Card>
        <Button title="К менторам" variant="secondary" onPress={() => router.dismissTo('/paths')} />
      </Screen>
    );
  }

  return (
    <Screen>
      <BackButton fallback={pathId ? `/paths/${pathId}` : '/paths'} />
      <Header title="Запросить встречу" subtitle="Мы договоримся о времени лично" />

      <Field
        label="О чём хочешь спросить"
        placeholder="Например: как готовился к IELTS"
        value={topic}
        onChangeText={setTopic}
        multiline
        maxLength={500}
      />
      <Field
        label="Когда удобно"
        placeholder="Например: будни после 18:00"
        value={times}
        onChangeText={setTimes}
        maxLength={200}
      />
      <Field
        label="Telegram или телефон для связи"
        placeholder="Лучше контакт родителя"
        value={contact}
        onChangeText={setContact}
        autoCapitalize="none"
        maxLength={100}
      />

      <Pressable
        accessibilityRole="checkbox"
        accessibilityState={{ checked: parentAware }}
        onPress={() => setParentAware(!parentAware)}
        style={styles.check}>
        <View style={[styles.box, parentAware && styles.boxChecked]}>
          {parentAware ? <Feather name="check" size={18} color={colors.white} /> : null}
        </View>
        <Text style={styles.checkText}>Родитель или опекун знает об этом запросе</Text>
      </Pressable>

      {create.error ? <Text style={styles.error}>Не удалось отправить: {create.error.message}</Text> : null}
      <Button
        title="Отправить запрос"
        disabled={!ready}
        loading={create.isPending}
        onPress={() =>
          ready &&
          create.mutate({
            path_id: pathId,
            topic: topic.trim(),
            preferred_times: times.trim(),
            contact: contact.trim(),
            parent_aware: true,
          })
        }
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  muted: { fontFamily: fonts.body, fontSize: 15, color: colors.textMuted, textAlign: 'center' },
  sent: { alignItems: 'center', paddingVertical: spacing.xxl },
  sentTitle: { fontFamily: fonts.heading, fontSize: 22, color: colors.text },
  check: { minHeight: minTouch, flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  box: {
    width: 28,
    height: 28,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: colors.dark,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  boxChecked: { backgroundColor: colors.primary },
  checkText: { flex: 1, fontFamily: fonts.bodySemiBold, fontSize: 14, color: colors.text },
  error: { fontFamily: fonts.body, fontSize: 14, color: colors.danger },
});
