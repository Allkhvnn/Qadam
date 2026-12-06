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
            <Text style={[styles.label, diff > 0 && { color: colors.primary }]}>
              {diff === 0
                ? label
                : `${label}: ${options[values[key]]} → ${diff > 0 ? `+${diff}` : `−${-diff}`}`}
            </Text>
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
                    style={[styles.option, selected && styles.selected]}>
                    <Text style={[styles.optionText, selected && styles.selectedText]}>{option}</Text>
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
  list: { gap: 14 },
  row: { gap: 6 },
  label: { fontFamily: fonts.heading, fontSize: 14, color: colors.text },
  options: {
    flexDirection: 'row',
    padding: 3,
    borderWidth: 1,
    borderColor: colors.dark,
    borderRadius: radius.segment,
    backgroundColor: colors.segment,
  },
  option: {
    flex: 1,
    minHeight: minTouch,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xs,
    borderRadius: 9,
  },
  selected: { backgroundColor: colors.primary },
  optionText: { fontFamily: fonts.bodySemiBold, fontSize: 11, color: colors.textMuted, textAlign: 'center' },
  selectedText: { color: colors.white },
});
