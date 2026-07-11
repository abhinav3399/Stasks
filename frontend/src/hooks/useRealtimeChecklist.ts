'use client';

import { useEffect, useRef } from 'react';
import { getSupabase } from '@/lib/supabase';

type ChecklistRow = {
  id: string;
  title: string;
  description?: string | null;
  status: string;
  createdById: string;
};

type ChecklistItemRow = {
  id: string;
  taskText: string;
  isCompleted: boolean;
  completedAt?: string | null;
  completedById?: string | null;
  position: number;
  priority: string;
  checklistId: string;
};

type UseRealtimeChecklistOptions = {
  checklistIds?: string[];
  onChecklistInsert?: (cl: ChecklistRow) => void;
  onChecklistUpdate?: (cl: ChecklistRow) => void;
  onItemInsert?: (item: ChecklistItemRow) => void;
  onItemUpdate?: (item: ChecklistItemRow) => void;
  onItemDelete?: (itemId: string, checklistId: string) => void;
};

export function useRealtimeChecklist({
  checklistIds,
  onChecklistInsert,
  onChecklistUpdate,
  onItemInsert,
  onItemUpdate,
  onItemDelete,
}: UseRealtimeChecklistOptions) {
  const saved = useRef({ onChecklistInsert, onChecklistUpdate, onItemInsert, onItemUpdate, onItemDelete });
  saved.current = { onChecklistInsert, onChecklistUpdate, onItemInsert, onItemUpdate, onItemDelete };

  useEffect(() => {
    const sb = getSupabase();
    if (!sb) return;

    const channel = sb
      .channel('checklist-realtime')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'Checklist' },
        (payload) => {
          const row = payload.new as ChecklistRow;
          if (payload.eventType === 'INSERT') saved.current.onChecklistInsert?.(row);
          if (payload.eventType === 'UPDATE') saved.current.onChecklistUpdate?.(row);
        }
      )
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'ChecklistItem' },
        (payload) => { saved.current.onItemInsert?.(payload.new as ChecklistItemRow); }
      )
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'ChecklistItem' },
        (payload) => { saved.current.onItemUpdate?.(payload.new as ChecklistItemRow); }
      )
      .on(
        'postgres_changes',
        { event: 'DELETE', schema: 'public', table: 'ChecklistItem' },
        (payload) => {
          const old = payload.old as { id: string; checklistId: string };
          saved.current.onItemDelete?.(old.id, old.checklistId);
        }
      )
      .subscribe();

    return () => { sb.removeChannel(channel); };
  }, []);
}
