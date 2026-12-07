import type { IconName } from '@/components/IconTile';
import { activityColors, colors } from '@/theme';
import type { Activity, ActivityCategory } from '@/types';

import { activityHours } from './activityForm';
import { activityLabels } from './format';

const VOLUNTEER_HOURS = 25;
const LONG_TERM_WEEKS = 26; // 6 months

export type Goal = { title: string; icon: IconName; color: string; progress: number; label: string };

function hasRole({ role }: Activity, pattern: RegExp) {
  return !!role && pattern.test(role) && !/помощ/i.test(role);
}

export function getGoals(activities: Activity[]): Goal[] {
  const hours = activities
    .filter((a) => a.category === 'volunteering')
    .reduce((sum, a) => sum + activityHours(a), 0);
  const yesNo = (done: boolean) => ({ progress: done ? 1 : 0, label: done ? 'Готово' : '0/1' });

  return [
    {
      title: `${VOLUNTEER_HOURS} часов волонтёрства`,
      icon: 'heart',
      color: activityColors.volunteering,
      progress: Math.min(1, hours / VOLUNTEER_HOURS),
      label: hours >= VOLUNTEER_HOURS ? 'Готово' : `${Math.floor(hours)}/${VOLUNTEER_HOURS}`,
    },
    {
      title: 'Личный проект',
      icon: 'code',
      color: activityColors.technology,
      ...yesNo(
        activities.some((a) => a.category === 'entrepreneurship' || hasRole(a, /основател|создател|автор/i)),
      ),
    },
    {
      title: 'Достижение в спорте или творчестве',
      icon: 'award',
      color: colors.success,
      ...yesNo(activities.some((a) => (a.category === 'sport' || a.category === 'art') && !!a.result)),
    },
    {
      title: 'Роль лидера',
      icon: 'flag',
      color: colors.accent,
      ...yesNo(
        activities.some((a) => hasRole(a, /организатор|лидер|основател|капитан|руковод|президент|старост/i)),
      ),
    },
  ];
}

// Profile map: which directions are filled and which are empty. Facts only, no scores.
export function getProfileMap(activities: Activity[]) {
  const directions = (Object.keys(activityLabels) as ActivityCategory[]).map((category) => ({
    category,
    count: activities.filter((a) => (a.category ?? 'other') === category).length,
  }));
  const longTerm = activities.filter((a) => (a.weeks ?? 0) >= LONG_TERM_WEEKS).length;
  return {
    filled: directions.filter((d) => d.count > 0),
    empty: directions.filter((d) => d.count === 0 && d.category !== 'other'),
    longTerm,
    // Only when durations are known, otherwise the hint could be wrong.
    allShort: activities.length > 0 && activities.every((a) => a.weeks !== null) && longTerm === 0,
  };
}
