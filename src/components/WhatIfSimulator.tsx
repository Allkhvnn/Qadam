import { Pressable, StyleSheet, Text, View } from 'react-native';

import { CRITERIA } from '@/lib/criteria';
import { colors, fonts, minTouch, radius, spacing } from '@/theme';
import type { ActivityScore, CriteriaValues } from '@/types';

type Props = {
  score: ActivityScore;
  values: CriteriaValues;
  onChange: (values: CriteriaValues) => void;
};

// One row per criterion with a 0/1/2 switch. Differences are shown against the AI score.
export function WhatIfSimulator({ score, values, onChange }: Props) {
  return (
    <View style={styles.list}>
      {CRITERIA.map(({ key, label, options }) => {
        const diff = values[key] - score[key];
        return (
          <View key={key} style={styles.row}>
            {diff === 0 ? (
              <Text style={styles.label}>
                {label}
                <Text style={styles.reason}> · {score.reasons[key]}</Text>
              </Text>
            ) : (
              <Text style={[styles.label, { color: diff > 0 ? colors.primary : colors.textMuted }]}>
                {label}: {options[values[key]]} → {diff > 0 ? `+${diff}` : `−${-diff}`}
              </Text>
            )}
            <View style={styles.options} accessibilityRole="radiogroup">
              {options.map((option, points) => {
                const selected = values[key] === points;
                return (
                  <Pressable
                    key={option}
                    onPress={() => onChange({ ...values, [key]: points })}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: selected }}
                    accessibilityLabel={`${label}: ${option}, баллов: ${points}`}
                    style={[styles.option, selected && styles.optionSelected]}>
                    <Text style={[styles.points, selected && styles.textSelected]}>{points}</Text>
                    <Text style={[styles.optionText, selected && styles.textSelected]}>{option}</Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: spacing.lg },
  row: { gap: spacing.sm },
  label: { fontFamily: fonts.bodySemiBold, fontSize: 14, color: colors.text },
  reason: { fontFamily: fonts.body, color: colors.textMuted },
  options: { flexDirection: 'row', gap: spacing.xs },
  option: {
    flex: 1,
    minHeight: minTouch + 8,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xs,
    borderRadius: radius.button,
    backgroundColor: colors.background,
  },
  optionSelected: { backgroundColor: colors.primary },
  points: { fontFamily: fonts.headingBold, fontSize: 15, color: colors.text },
  optionText: { fontFamily: fonts.body, fontSize: 11, color: colors.textMuted, textAlign: 'center' },
  textSelected: { color: colors.white },
});
