import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import type {
  Activity,
  ActivityInput,
  ActivityScore,
  EventCategory,
  NewActivity,
  QadamEvent,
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
export function useEvents(category: EventCategory | null) {
  return useQuery({
    queryKey: ['events', 'feed', category],
    queryFn: async () => {
      let query = supabase
        .from('events')
        .select('*')
        .or(`deadline.gte.${todayISO()},date_tbd.is.true`)
        .order('is_featured', { ascending: false })
        .order('value', { ascending: false })
        .order('deadline', { ascending: true, nullsFirst: false });
      if (category) query = query.eq('category', category);
      const { data, error } = await query;
      if (error) throw toError(error);
      return data as QadamEvent[];
    },
  });
}

export function useEvent(id: string) {
  return useQuery({
    queryKey: ['events', 'one', id],
    queryFn: async () => {
      const { data, error } = await supabase.from('events').select('*').eq('id', id).single();
      if (error) throw toError(error);
      return data as QadamEvent;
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
    const details =
      error.context instanceof Response ? await error.context.json().catch(() => null) : null;
    throw new Error(
      typeof details?.error === 'string'
        ? details.error
        : 'Нет связи с ИИ. Проверь интернет и попробуй снова',
    );
  }
  return data as T;
}

export function useScoreActivity() {
  return useMutation({
    mutationFn: (input: ActivityInput) => invokeAI<ActivityScore>('score-activity', input),
  });
}

// Generates the Common App text and stores it with the activity.
export function useDescribeActivity() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, title, role, hours_per_week, weeks, result }: Activity) => {
      const { text } = await invokeAI<{ text: string }>('describe-activity', {
        title,
        role,
        hours_per_week,
        weeks,
        result,
      });
      const { error } = await supabase
        .from('activities')
        .update({ common_app_text: text })
        .eq('id', id);
      if (error) throw toError(error);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['activities'] }),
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

// Updates the activity when id is given, otherwise creates a new one.
export function useSaveActivity() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, activity }: { id?: string; activity: NewActivity }) => {
      const table = supabase.from('activities');
      const { data, error } = await (
        id
          ? table.update(activity).eq('id', id)
          : table.insert({ ...activity, user_id: await currentUserId() })
      )
        .select()
        .single();
      if (error) throw toError(error);
      return data as Activity;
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
