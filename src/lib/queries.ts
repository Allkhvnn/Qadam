import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import type {
  Activity,
  DangerReply,
  PersonalProject,
  ProjectIdea,
  ProjectWeek,
  WeekFeedback,
  AdmissionPath,
  AdmissionPathWithSteps,
  NewMeetingRequest,
  Plan,
  Survey,
  ChatMessage,
  NewActivity,
  Profile,
  QadamEvent,
  RevealReply,
  Signup,
} from '@/types';

import { supabase } from './supabase';

function toError(error: { message?: string; code?: string }) {
  return new Error(error.message || `code ${error.code}`);
}

function todayISO() {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

async function currentUserId() {
  const { data } = await supabase.auth.getSession();
  const id = data.session?.user.id;
  if (!id) throw new Error('Нет сессии, перезапусти приложение');
  return id;
}

// Feed: only upcoming events (or date TBD), featured first, then by value, then by deadline.
// CSV imports leave empty array cells as null instead of the column default.
function normalizeEvent(e: QadamEvent): QadamEvent {
  return {
    ...e,
    participation: e.participation ?? [],
    grades: e.grades ?? [],
    highlights: e.highlights ?? [],
    is_online: !!e.is_online,
    date_tbd: !!e.date_tbd,
    is_featured: !!e.is_featured,
  };
}

// Category and city filters are applied on the phone, so the city list stays complete.
export function useEvents() {
  return useQuery({
    queryKey: ['events', 'feed'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('events')
        .select('*')
        .or(`deadline.gte.${todayISO()},date_tbd.is.true`)
        .order('is_featured', { ascending: false })
        .order('value', { ascending: false })
        .order('deadline', { ascending: true, nullsFirst: false });
      if (error) throw toError(error);
      return (data as QadamEvent[]).map(normalizeEvent);
    },
  });
}

export function useEvent(id: string) {
  return useQuery({
    queryKey: ['events', 'one', id],
    queryFn: async () => {
      const { data, error } = await supabase.from('events').select('*').eq('id', id).single();
      if (error) throw toError(error);
      return normalizeEvent(data as QadamEvent);
    },
  });
}

export function useSignup(eventId: string) {
  return useQuery({
    queryKey: ['signups', eventId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('signups')
        .select('*')
        .eq('event_id', eventId)
        .maybeSingle();
      if (error) throw toError(error);
      return data as Signup | null;
    },
  });
}

export function useCreateSignup() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (eventId: string) => {
      const userId = await currentUserId();
      const { data, error } = await supabase
        .from('signups')
        .upsert(
          { user_id: userId, event_id: eventId, status: 'interested' },
          { onConflict: 'user_id,event_id', ignoreDuplicates: false },
        )
        .select()
        .single();
      if (error) throw toError(error);
      return data as Signup;
    },
    onSuccess: (signup) => {
      queryClient.setQueryData(['signups', signup.event_id], signup);
    },
  });
}

async function invokeAI<T>(name: string, body: Record<string, unknown>) {
  const { data, error } = await supabase.functions.invoke<T>(name, { body });
  if (error) {
    // Our functions return a readable message as { error } with a non-2xx status.
    // No instanceof Response check: it can fail on phones, where fetch may use its own Response class.
    const details =
      typeof error.context?.json === 'function' ? await error.context.json().catch(() => null) : null;
    throw new Error(
      typeof details?.error === 'string'
        ? details.error
        : 'Нет связи с ИИ. Проверь интернет и попробуй снова',
    );
  }
  return data as T;
}

// Sends the whole dialog: the function keeps no state.
export function useReveal() {
  return useMutation({
    mutationFn: (messages: ChatMessage[]) =>
      invokeAI<RevealReply>('reveal-activity', {
        messages: messages.map((m) => ({
          role: m.role,
          content: m.role === 'user' ? m.text : JSON.stringify(m.reply),
        })),
      }),
  });
}

// The events go along so the plan can only point to events that exist in our feed.
export function useBuildPlan() {
  return useMutation({
    mutationFn: ({ survey, events }: { survey: Survey; events: QadamEvent[] }) =>
      invokeAI<Plan>('build-plan', {
        survey,
        events: events.map(({ id, title, category, level, city, is_online, deadline, date_tbd, grades }) => ({
          id, title, category, level, city, is_online, deadline, date_tbd, grades,
        })),
      }),
  });
}

export function useActivities() {
  return useQuery({
    queryKey: ['activities'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('activities')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw toError(error);
      return data as Activity[];
    },
  });
}

export function useSaveActivity() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (activity: NewActivity) => {
      const { error } = await supabase
        .from('activities')
        .insert({ ...activity, user_id: await currentUserId() });
      if (error) throw toError(error);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['activities'] }),
  });
}

export function useDeleteActivity() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('activities').delete().eq('id', id);
      if (error) throw toError(error);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['activities'] }),
  });
}

const PROFILE_FIELDS = 'grade, target, interests, parent_consent, city, survey, plan';

// Null until the onboarding is finished.
export function useProfile() {
  return useQuery({
    queryKey: ['profile'],
    queryFn: async () => {
      const { data, error } = await supabase.from('profiles').select(PROFILE_FIELDS).maybeSingle();
      if (error) throw toError(error);
      return data as Profile | null;
    },
  });
}

export function useSaveProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (profile: Profile) => {
      const { error } = await supabase.from('profiles').upsert({ id: await currentUserId(), ...profile });
      if (error) throw toError(error);
      return profile;
    },
    onSuccess: (profile) => queryClient.setQueryData(['profile'], profile),
  });
}

// "Начать заново": delete this phone's data, then start a fresh anonymous session.
// The reveal chat is not stored on the server; it resets when the tabs unmount.
export function useResetData() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const userId = await currentUserId();
      for (const [table, column] of [
        ['personal_projects', 'user_id'], // weeks go with it (on delete cascade)
        ['activities', 'user_id'],
        ['signups', 'user_id'],
        ['profiles', 'id'],
      ] as const) {
        const { error } = await supabase.from(table).delete().eq(column, userId);
        if (error) throw toError(error);
      }
      await supabase.auth.signOut({ scope: 'local' });
      const { error } = await supabase.auth.signInAnonymously();
      if (error) throw toError(error);
    },
    onSuccess: () => queryClient.resetQueries(),
  });
}

const PATH_FIELDS = 'id, display_name, city, university, major, admission_year, direction, advice';

// RLS returns only stories with consent.
export function usePaths() {
  return useQuery({
    queryKey: ['paths'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('admission_paths')
        .select(PATH_FIELDS)
        .order('admission_year', { ascending: false, nullsFirst: false })
        .order('created_at', { ascending: false });
      if (error) throw toError(error);
      return data as AdmissionPath[];
    },
  });
}

export function usePath(id: string) {
  return useQuery({
    queryKey: ['paths', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('admission_paths')
        .select(`${PATH_FIELDS}, path_steps(id, grade, text, event_id, order_index, events(title))`)
        .eq('id', id)
        .single();
      if (error) throw toError(error);
      // Many-to-one embed: PostgREST returns one object (supabase-js types it as an array).
      const path = data as unknown as AdmissionPathWithSteps;
      path.path_steps.sort((a, b) => a.grade - b.grade || a.order_index - b.order_index);
      return path;
    },
  });
}

export function useCreateMeetingRequest() {
  return useMutation({
    mutationFn: async (request: NewMeetingRequest) => {
      // No select after insert: the row is written, the phone does not need it back.
      const { error } = await supabase.from('meeting_requests').insert(request);
      if (error) throw toError(error);
    },
  });
}

// ---------- Личный проект ----------

export const isDanger = (x: unknown): x is DangerReply => (x as DangerReply | null)?.type === 'danger';

export function useProjectAI<T>() {
  return useMutation({
    mutationFn: (body: Record<string, unknown>) => invokeAI<T | DangerReply>('project-ai', body),
  });
}

const PROJECT_FIELDS = 'id, status, idea, plan, created_at, completed_at, project_weeks(*)';

// The latest project (one at a time). Null when there is none yet.
export function useProject() {
  return useQuery({
    queryKey: ['project'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('personal_projects')
        .select(PROJECT_FIELDS)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();
      if (error) throw toError(error);
      const project = data as PersonalProject | null;
      project?.project_weeks.sort((a, b) => a.week - b.week);
      return project;
    },
  });
}

type NewProject = {
  idea: ProjectIdea;
  interview: Record<string, unknown>;
  event_ids: string[];
  weeks: { week: number; task: string; deliverable: string; tip: string; status?: ProjectWeek['status'];
    report_text?: string; feedback?: WeekFeedback; submitted_at?: string }[];
};

export function useCreateProject() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ idea, interview, event_ids, weeks }: NewProject) => {
      const { data, error } = await supabase
        .from('personal_projects')
        .insert({ status: 'active', idea, interview, plan: { event_ids } })
        .select('id')
        .single();
      if (error) throw toError(error);
      const rows = weeks.map((w) => ({ ...w, project_id: data.id }));
      const { error: weeksError } = await supabase.from('project_weeks').insert(rows);
      if (weeksError) {
        await supabase.from('personal_projects').delete().eq('id', data.id);
        throw toError(weeksError);
      }
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['project'] }),
  });
}

export function useUpdateWeek() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...fields }: Partial<ProjectWeek> & { id: string }) => {
      const { error } = await supabase.from('project_weeks').update(fields).eq('id', id);
      if (error) throw toError(error);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['project'] }),
  });
}

export function useUpdateProject() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...fields }: { id: string; status?: PersonalProject['status']; completed_at?: string | null }) => {
      const { error } = await supabase.from('personal_projects').update(fields).eq('id', id);
      if (error) throw toError(error);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['project'] }),
  });
}

export function useDeleteProject() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('personal_projects').delete().eq('id', id);
      if (error) throw toError(error);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['project'] }),
  });
}
