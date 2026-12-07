import { StyleSheet, Text, View } from 'react-native';

import type { ActivityForm } from '@/lib/activityForm';
import { activityIcons, activityLabels } from '@/lib/format';
import { activityColors, colors, fonts, spacing } from '@/theme';
import type { ActivityCategory } from '@/types';

import { Field } from './Field';
import { Pill } from './Pill';

type Props = {
  form: ActivityForm;
  onChange: (form: ActivityForm) => void;
};

export function ActivityFields({ form, onChange }: Props) {
  const set = (key: keyof ActivityForm) => (value: string) => onChange({ ...form, [key]: value });

  return (
    <>
      <Field
        label="Название *"
        placeholder="Например, школьный экоклуб"
        value={form.title}
        onChangeText={set('title')}
        maxLength={120}
      />
      <View style={styles.category}>
        <Text style={styles.label}>Категория</Text>
        <View style={styles.pills}>
          {(Object.keys(activityLabels) as ActivityCategory[]).map((c) => (
            <Pill
              key={c}
              label={activityLabels[c]}
              color={activityColors[c]}
              icon={activityIcons[c]}
              active={form.category === c}
              onPress={() => onChange({ ...form, category: form.category === c ? null : c })}
            />
          ))}
        </View>
      </View>
      <Field
        label="Твоя роль"
        placeholder="Например, организатор"
        value={form.role}
        onChangeText={set('role')}
        maxLength={120}
      />
      <View style={styles.row}>
        <View style={styles.flex}>
          <Field
            label="Часов в неделю"
            placeholder="3"
            value={form.hours}
            onChangeText={set('hours')}
            keyboardType="decimal-pad"
            maxLength={5}
          />
        </View>
        <View style={styles.flex}>
          <Field
            label="Сколько недель"
            placeholder="12"
            value={form.weeks}
            onChangeText={set('weeks')}
            keyboardType="number-pad"
            maxLength={3}
          />
        </View>
      </View>
      <Field
        label="Результат"
        placeholder="Например, собрали 200 кг бумаги"
        value={form.result}
        onChangeText={set('result')}
        maxLength={300}
      />
    </>
  );
}

const styles = StyleSheet.create({
  category: { gap: spacing.sm },
  label: { fontFamily: fonts.bodySemiBold, fontSize: 13, color: colors.text },
  pills: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  row: { flexDirection: 'row', gap: spacing.md },
  flex: { flex: 1 },
});
