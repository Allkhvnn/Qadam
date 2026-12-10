import type { ProjectIdea, ProjectWeek } from '@/types';

// Ideas live only on the phone (in the react-query cache) until the student agrees on one.
export type ProjectDraft = { ideas: ProjectIdea[]; wishes: string[] };
export const DRAFT_KEY = ['projectDraft'];

// 1 неделя, 3 недели, 6 недель
export function weeksLabel(n: number) {
  const tens = n % 100;
  const ones = n % 10;
  const word = tens >= 11 && tens <= 14 ? 'недель' : ones === 1 ? 'неделя' : ones >= 2 && ones <= 4 ? 'недели' : 'недель';
  return `${n} ${word}`;
}

// Ends a sentence unless it already ends with punctuation.
export const sentence = (text: string) => (/[.!?…]$/.test(text.trim()) ? text.trim() : `${text.trim()}.`);

export const currentWeek = (weeks: ProjectWeek[]) => weeks.find((w) => w.status !== 'accepted');
