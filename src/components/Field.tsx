import { StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';

import { colors, fonts, minTouch, radius, spacing } from '@/theme';

export function Field({ label, style, ...input }: TextInputProps & { label: string }) {
  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor="#8D90A0"
        style={[styles.input, input.multiline && styles.multiline, style]}
        {...input}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.xs },
  label: { fontFamily: fonts.bodySemiBold, fontSize: 13, color: colors.text },
  input: {
    minHeight: minTouch + 4,
    borderRadius: radius.segment,
    borderWidth: 1.5,
    borderColor: colors.dark,
    backgroundColor: colors.white,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    fontFamily: fonts.body,
    fontSize: 15,
    color: colors.text,
  },
  multiline: { minHeight: 96, textAlignVertical: 'top' },
});
