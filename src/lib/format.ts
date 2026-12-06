import type { IconName } from '@/components/IconTile';
import type { EventCategory, EventLevel, QadamEvent } from '@/types';

const MONTHS = [
  'января', 'февраля', 'марта', 'апреля', 'мая', 'июня',
  'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря',
];

// "2026-12-24" -> "24 декабря" (parsed manually to avoid timezone shifts).
export function formatDate(iso: string | null) {
  if (!iso) return null;
  const [, m, d] = iso.split('-').map(Number);
  return `${d} ${MONTHS[m - 1]}`;
}

export function deadlineLabel(event: QadamEvent) {
  if (event.deadline) return `Дедлайн ${formatDate(event.deadline)}`;
  if (event.date_tbd) return 'Дата уточняется';
  return null;
}

export const categoryLabels: Record<EventCategory, string> = {
  olympiad: 'Олимпиада',
  hackathon: 'Хакатон',
  volunteering: 'Волонтёрство',
  summer: 'Летняя программа',
  research: 'Исследования',
  internship: 'Стажировка',
};

export const levelLabels: Record<EventLevel, string> = {
  school: 'Школьный',
  city: 'Городской',
  national: 'Национальный',
  international: 'Международный',
};

export const participationLabels: Record<string, string> = {
  participant: 'Участник',
  volunteer: 'Волонтёр',
  organizer: 'Организатор',
};

export function placeLabel(event: QadamEvent) {
  if (event.is_online) return 'Онлайн';
  return event.city;
}

export const categoryIcons: Record<EventCategory, IconName> = {
  olympiad: 'award',
  hackathon: 'code',
  volunteering: 'heart',
  summer: 'sun',
  research: 'search',
  internship: 'briefcase',
};

export const valueLabels: Record<number, string> = {
  1: 'Низкая',
  2: 'Невысокая',
  3: 'Средняя',
  4: 'Высокая',
  5: 'Очень высокая',
};
