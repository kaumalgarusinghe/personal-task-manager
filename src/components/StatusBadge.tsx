import type { TaskPriority, TaskStatus } from '../types/task';

interface StatusBadgeProps {
  label: TaskStatus | TaskPriority;
  variant: 'status' | 'priority';
}

export function StatusBadge({ label, variant }: StatusBadgeProps) {
  const slug = label.toLowerCase().replace(/\s+/g, '-');
  return (
    <span className={`badge badge-${variant}-${slug}`} role="status">
      {label}
    </span>
  );
}