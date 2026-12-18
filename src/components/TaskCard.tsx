import { Link } from 'react-router-dom';
import type { TaskItem } from '../types/task';
import { StatusBadge } from './StatusBadge';

interface TaskCardProps {
  task: TaskItem;
  onDeleteRequest: (task: TaskItem) => void;
}

export function TaskCard({ task, onDeleteRequest }: TaskCardProps) {
  return (
    <article className="task-card">
      <div className="task-card-header">
        <span className="task-category">{task.category}</span>
        <StatusBadge label={task.priority} variant="priority" />
      </div>

      <h3 className="task-card-title">
        <Link to={`/tasks/${task.id}`}>{task.title}</Link>
      </h3>

      <p className="task-card-notes">{task.notes}</p>

      <div className="task-card-meta">
        <StatusBadge label={task.status} variant="status" />
        <span className="task-due">Due: {task.dueDate}</span>
      </div>

      <div className="task-card-actions">
        <Link to={`/tasks/${task.id}`} className="btn btn-secondary">
          View
        </Link>
        <Link to={`/tasks/${task.id}/edit`} className="btn btn-outline">
          Edit
        </Link>
        <button
          type="button"
          className="btn btn-danger"
          onClick={() => onDeleteRequest(task)}
          aria-label={`Delete task ${task.title}`}
        >
          Delete
        </button>
      </div>
    </article>
  );
}