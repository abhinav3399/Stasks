'use client';

import { useEffect, useRef } from 'react';
import { getSupabase } from '@/lib/supabase';

type ActivityRow = {
  id: string;
  action: string;
  createdAt: string;
  userId: string;
  taskId: string;
  user?: { id: string; fullName: string; avatarUrl?: string | null };
};

type CommentRow = {
  id: string;
  content: string;
  createdAt: string;
  authorId: string;
  taskId: string;
  author?: { id: string; fullName: string; avatarUrl?: string | null };
};

type TaskRow = {
  id: string;
  title: string;
  description?: string | null;
  status: string;
  priority: string;
};

type UseTaskRealtimeOptions = {
  taskId: string;
  onActivityInsert?: (activity: ActivityRow) => void;
  onCommentInsert?: (comment: CommentRow) => void;
  onTaskUpdate?: (task: TaskRow) => void;
};

export function useTaskRealtime({
  taskId,
  onActivityInsert,
  onCommentInsert,
  onTaskUpdate,
}: UseTaskRealtimeOptions) {
  const savedCallbacks = useRef({ onActivityInsert, onCommentInsert, onTaskUpdate });
  savedCallbacks.current = { onActivityInsert, onCommentInsert, onTaskUpdate };

  useEffect(() => {
    const sb = getSupabase();
    if (!sb || !taskId) return;

    const channel = sb
      .channel(`task-${taskId}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'ActivityLog', filter: `taskId=eq.${taskId}` },
        (payload) => { savedCallbacks.current.onActivityInsert?.(payload.new as ActivityRow); }
      )
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'Comment', filter: `taskId=eq.${taskId}` },
        (payload) => { savedCallbacks.current.onCommentInsert?.(payload.new as CommentRow); }
      )
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'Task', filter: `id=eq.${taskId}` },
        (payload) => { savedCallbacks.current.onTaskUpdate?.(payload.new as TaskRow); }
      )
      .subscribe();

    return () => { sb.removeChannel(channel); };
  }, [taskId]);
}
