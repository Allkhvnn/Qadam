import Feather from '@expo/vector-icons/Feather';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useDeleteActivity } from '@/lib/queries';
import { colors, fonts, minTouch, spacing } from '@/theme';

// Two-step delete: the first tap only asks for confirmation.
export function DeleteActivity({ id, title }: { id: string; title: string }) {
  const [confirming, setConfirming] = useState(false);
  const remove = useDeleteActivity();

  if (!confirming) {
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Удалить: ${title}`}
        style={[styles.button, styles.start]}
        onPress={() => setConfirming(true)}>
        <Feather name="trash-2" size={15} color={colors.textMuted} />
        <Text style={styles.muted}>Удалить</Text>
      </Pressable>
    );
  }

  return (
    <View>
      <View style={styles.row}>
        <Text style={styles.question}>Удалить навсегда?</Text>
        <Pressable
          accessibilityRole="button"
          disabled={remove.isPending}
          style={styles.button}
          onPress={() => {
            remove.reset();
            setConfirming(false);
          }}>
          <Text style={styles.muted}>Отмена</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          disabled={remove.isPending}
          style={styles.button}
          onPress={() => remove.mutate(id)}>
          <Text style={styles.danger}>{remove.isPending ? 'Удаляем…' : 'Да, удалить'}</Text>
        </Pressable>
      </View>
      {remove.error ? (
        <Text style={styles.danger}>Не удалось удалить. Проверь интернет и попробуй снова</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  button: { minHeight: minTouch, minWidth: minTouch, flexDirection: 'row', alignItems: 'center', gap: 6 },
  start: { alignSelf: 'flex-end', marginVertical: -spacing.sm },
  question: { flex: 1, fontFamily: fonts.bodySemiBold, fontSize: 13, color: colors.text },
  muted: { fontFamily: fonts.bodySemiBold, fontSize: 13, color: colors.textMuted },
  danger: { fontFamily: fonts.bodySemiBold, fontSize: 13, color: colors.danger },
});
