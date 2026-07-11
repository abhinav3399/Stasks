'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth';
import { TaskDetailView } from '@/components/task/TaskDetailView';

export default function TaskPage() {
  const params = useParams();
  const router = useRouter();
  const { user, isLoading: authLoading } = useAuth();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    } else if (!authLoading && user) {
      setReady(true);
    }
  }, [user, authLoading, router]);

  if (authLoading || !ready) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="flex items-center gap-2 text-gray-400 text-sm">
          <span className="animate-pulse">Loading...</span>
        </div>
      </div>
    );
  }

  if (params.id === 'new') {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <p className="text-gray-400 text-sm">New task form (use ?listId=xxx)</p>
      </div>
    );
  }

  return <TaskDetailView taskId={params.id as string} />;
}
