import type { Activity, ActivityCategory, NewActivity } from '@/types';

// Text state of the activity form, numbers are parsed on save.
export type ActivityForm = {
  title: string;
  category: ActivityCategory | null;
  role: string;
  hours: string;
  weeks: string;
  result: string;
};

export const EMPTY_FORM: ActivityForm = {
  title: '',
  category: null,
  role: '',
  hours: '',
  weeks: '',
  result: '',
};

function toNumber(text: string) {
  return text.trim() ? Number(text.replace(',', '.')) : null;
}

export function formError(form: ActivityForm) {
  if (!form.title.trim()) return 'Укажи название активности';
  const hours = toNumber(form.hours);
  if (hours !== null && !(hours >= 0 && hours <= 168)) return 'Часов в неделю: число от 0 до 168';
  const weeks = toNumber(form.weeks);
  if (weeks !== null && !(Number.isInteger(weeks) && weeks >= 0 && weeks <= 520)) {
    return 'Сколько недель: целое число от 0 до 520';
  }
  return null;
}

export function formToActivity(form: ActivityForm): NewActivity {
  return {
    title: form.title.trim(),
    category: form.category,
    role: form.role.trim() || null,
    hours_per_week: toNumber(form.hours),
    weeks: toNumber(form.weeks),
    result: form.result.trim() || null,
  };
}

export function activityHours(activity: Activity) {
  return (activity.hours_per_week ?? 0) * (activity.weeks ?? 0);
}

export function formatHours(hours: number) {
  return `${String(Math.round(hours * 10) / 10).replace('.', ',')} ч`;
}
