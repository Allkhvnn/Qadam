import type { IconName } from '@/components/IconTile';
import { categoryColors, colors } from '@/theme';
import type { Activity } from '@/types';

import { activityHours } from './activityForm';
import { CRITERIA } from './criteria';

const VOLUNTEER_HOURS = 25;

export type Goal = { title: string; icon: IconName; color: string; progress: number; label: string };

function isLeader({ role, score }: Activity) {
  // Trust the AI score when there is one: role text alone can be ambiguous.
  if (score) return score.role === 2;
  return !!role && /организатор|лидер|основател|капитан|руковод|президент/i.test(role) && !/помощ/i.test(role);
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
      color: categoryColors.volunteering,
      progress: Math.min(1, hours / VOLUNTEER_HOURS),
      label: hours >= VOLUNTEER_HOURS ? 'Готово' : `${Math.floor(hours)}/${VOLUNTEER_HOURS}`,
    },
    {
      title: 'Личный проект',
      icon: 'code',
      color: categoryColors.research,
      ...yesNo(activities.some((a) => a.category === 'research' || /основател/i.test(a.role ?? ''))),
    },
    {
      title: 'Достижение с результатом',
      icon: 'award',
      color: colors.success,
      ...yesNo(activities.some((a) => !!a.result)),
    },
    { title: 'Роль лидера', icon: 'flag', color: colors.accent, ...yesNo(activities.some(isLeader)) },
  ];
}

// Average of scored activities, 0-100. Null when nothing is scored yet.
export function getProfileStrength(activities: Activity[]) {
  const scored = activities.flatMap((a) =>
    a.score && a.total !== null ? [{ score: a.score, total: a.total }] : [],
  );
  if (!scored.length) return null;
  const average = (values: number[]) => values.reduce((sum, v) => sum + v, 0) / values.length;
  return {
    strength: Math.round(average(scored.map((s) => s.total)) * 10),
    criteria: CRITERIA.map(({ key, label }) => ({
      key,
      label,
      percent: Math.round(average(scored.map((s) => s.score[key])) * 50),
    })),
  };
}
