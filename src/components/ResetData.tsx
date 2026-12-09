import Feather from '@expo/vector-icons/Feather';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useResetData } from '@/lib/queries';
import { colors, fonts, minTouch, spacing } from '@/theme';

// Two-step reset for the shared stand phone: the first tap only asks for confirmation.
export function ResetData() {
  const [confirming, setConfirming] = useState(false);
  const reset = useResetData();

  if (!confirming) {
    return (
      <Pressable accessibilityRole="button" style={styles.start} onPress={() => setConfirming(true)}>
        <Feather name="refresh-ccw" size={15} color={colors.textMuted} />
        <Text style={styles.muted}>Начать заново</Text>
      </Pressable>
    );
  }

  return (
    <View style={styles.box}>
      <Text style={styles.question}>Удалить все данные на этом телефоне?</Text>
      <Text style={styles.hint}>Журнал, записи на мероприятия и профиль будут удалены.</Text>
      <View style={styles.row}>
        <Pressable
          accessibilityRole="button"
          disabled={reset.isPending}
          style={styles.button}
          onPress={() => {
            reset.reset();
            setConfirming(false);
          }}>
          <Text style={styles.muted}>Отмена</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          disabled={reset.isPending}
          style={styles.button}
          onPress={() => reset.mutate()}>
          <Text style={styles.danger}>{reset.isPending ? 'Удаляем…' : 'Да, удалить'}</Text>
        </Pressable>
      </View>
      {reset.error ? (
        <Text style={styles.danger}>Не удалось удалить. Проверь интернет и попробуй снова</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  start: {
    minHeight: minTouch,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: spacing.lg,
  },
  box: { marginTop: spacing.lg, gap: spacing.xs, alignItems: 'center' },
  row: { flexDirection: 'row', gap: spacing.xl },
  button: { minHeight: minTouch, minWidth: minTouch, justifyContent: 'center' },
  question: { fontFamily: fonts.heading, fontSize: 15, color: colors.text, textAlign: 'center' },
  hint: { fontFamily: fonts.body, fontSize: 13, color: colors.textMuted, textAlign: 'center' },
  muted: { fontFamily: fonts.bodySemiBold, fontSize: 13, color: colors.textMuted },
  danger: { fontFamily: fonts.bodySemiBold, fontSize: 13, color: colors.danger, textAlign: 'center' },
});
