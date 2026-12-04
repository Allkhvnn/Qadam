import { useQuery } from '@tanstack/react-query';

import { supabase } from './supabase';

export function useEventsCount() {
  return useQuery({
    queryKey: ['events', 'count'],
    queryFn: async () => {
      const { count, error } = await supabase
        .from('events')
        .select('*', { count: 'exact', head: true });
      if (error) throw error;
      return count ?? 0;
    },
  });
}
