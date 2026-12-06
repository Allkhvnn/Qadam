import { colors } from '@/theme';
import type { CriteriaValues, Criterion } from '@/types';

// Option index = points for the criterion (0, 1, 2).
export const CRITERIA: { key: Criterion; label: string; options: [string, string, string] }[] = [
  { key: 'level', label: 'Уровень', options: ['школа / город', 'страна', 'весь мир'] },
  { key: 'role', label: 'Роль', options: ['помощник', 'участник', 'организатор'] },
  { key: 'duration', label: 'Срок', options: ['разово', 'до 6 месяцев', '6+ месяцев'] },
  { key: 'result', label: 'Результат', options: ['не измерим', 'есть цифра', 'награда'] },
  { key: 'selectivity', label: 'Отбор', options: ['свободный вход', 'по заявке', 'конкурс'] },
];

export function sumCriteria(values: CriteriaValues) {
  return CRITERIA.reduce((sum, c) => sum + values[c.key], 0);
}

export function scoreTone(total: number) {
  if (total <= 3) {
    return { color: colors.pink, soft: colors.pinkSoft, verdict: 'Пока слабо для заявки в вуз' };
  }
  if (total <= 6) return { color: colors.accent, soft: colors.yellowSoft, verdict: 'Хорошая основа' };
  return { color: colors.success, soft: colors.greenSoft, verdict: 'Сильно для заявки в вуз' };
}
