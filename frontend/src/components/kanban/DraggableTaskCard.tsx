'use client';

import { useDraggable } from '@dnd-kit/core';
import { TaskCard } from './TaskCard';
import { type TaskPriority, type AppTag } from '@/store/appStore';

type DraggableTaskCardProps = {
  id: string;
  title: string;
  priority: TaskPriority;
  date: string;
  tags: AppTag[];
  assignee: string;
};

export function DraggableTaskCard(props: DraggableTaskCardProps) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: props.id,
  });

  const style: React.CSSProperties = transform
    ? {
        transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
        zIndex: isDragging ? 50 : undefined,
        opacity: isDragging ? 0.85 : undefined,
        position: 'relative' as const,
      }
    : {};

  return (
    <div ref={setNodeRef} style={style} {...listeners} {...attributes}>
      <TaskCard
        title={props.title}
        priority={props.priority}
        date={props.date}
        tags={props.tags}
        assignee={props.assignee}
      />
    </div>
  );
}
