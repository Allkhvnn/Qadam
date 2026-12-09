import type { IconName } from '@/components/IconTile';
import type { ActivityCategory, AdmissionPath, EventCategory, EventLevel, QadamEvent } from '@/types';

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
  if (event.date_tbd) return 'Даты уточняются';
  if (event.deadline) return `Дедлайн ${formatDate(event.deadline)}`;
  return null;
}

export const categoryLabels: Record<EventCategory, string> = {
  olympiad: 'Олимпиада',
  hackathon: 'Хакатон',
  volunteering: 'Волонтёрство',
  summer: 'Летняя программа',
  research: 'Исследования',
  internship: 'Стажировка',
  competition: 'Конкурс',
  program: 'Программа',
};

export const levelLabels: Record<EventLevel, string> = {
  school: 'Школьный',
  city: 'Городской',
  national: 'Республиканский',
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
  competition: 'target',
  program: 'book-open',
};

export function selectionLabel(event: QadamEvent) {
  if (typeof event.has_selection !== 'boolean') return null;
  return event.has_selection ? 'Есть отбор' : 'Без отбора';
}

export const activityLabels: Record<ActivityCategory, string> = {
  academics: 'Учёба и олимпиады',
  technology: 'Технологии',
  volunteering: 'Волонтёрство',
  leadership: 'Лидерство',
  debate: 'Дебаты',
  entrepreneurship: 'Предпринимательство',
  art: 'Искусство',
  sport: 'Спорт',
  media: 'Медиа',
  work: 'Работа',
  family: 'Семейные обязанности',
  other: 'Другое',
};

export const activityIcons: Record<ActivityCategory, IconName> = {
  academics: 'award',
  technology: 'code',
  volunteering: 'heart',
  leadership: 'flag',
  debate: 'message-square',
  entrepreneurship: 'trending-up',
  art: 'feather',
  sport: 'activity',
  media: 'camera',
  work: 'briefcase',
  family: 'home',
  other: 'star',
};

// "Айгерим, Алматы → University of Toronto"
export function pathRoute(path: AdmissionPath) {
  const who = [path.display_name, path.city].filter(Boolean).join(', ');
  return `${who} → ${path.university}`;
}

// "Computer Science · 2025"
export function pathMeta(path: AdmissionPath) {
  return [path.major, path.admission_year].filter(Boolean).join(' · ') || null;
}
