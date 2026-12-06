import type { CriteriaValues, Criterion } from '@/types';

// Option index = points for the criterion (0, 1, 2).
export const CRITERIA: { key: Criterion; label: string; options: [string, string, string] }[] = [
  { key: 'level', label: 'Уровень', options: ['школа / город', 'национальный', 'международный'] },
  { key: 'role', label: 'Роль', options: ['помощник', 'участник', 'организатор'] },
  { key: 'duration', label: 'Длительность', options: ['разово', 'до 6 месяцев', '6+ месяцев'] },
  { key: 'result', label: 'Результат', options: ['не измерим', 'есть цифра', 'награда'] },
  { key: 'selectivity', label: 'Отбор', options: ['свободный вход', 'по заявке', 'конкурс'] },
];

export function sumCriteria(values: CriteriaValues) {
  return CRITERIA.reduce((sum, c) => sum + values[c.key], 0);
}
