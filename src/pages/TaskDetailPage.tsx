import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AlertBanner } from '../components/AlertBanner';
import { ConfirmModal } from '../components/ConfirmModal';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { StatusBadge } from '../components/StatusBadge';
import { useTaskStore } from '../store/useTaskStore';

export function TaskDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const tasks = useTaskStore((state) => state.tasks);
  const isLoading = useTaskStore((state) => state.isLoading);
  const loadTasks = useTaskStore((state) => state.loadTasks);
  const deleteTask = useTaskStore((state) => state.deleteTask);

  const [isConfirmOpen, setIsConfirmOpen] = useState(false);

  useEffect(() => {
    void loadTasks();
  }, [loadTasks]);

  const task = tasks.find((item) => item.id === id);

  if (isLoading) {
    return (
      <main className="container page-content">
        <LoadingSpinner message="Loading task details..." />
      </main>
    );
  }

  if (!task) {
    return (
      <main className="container page-content">
        <AlertBanner type="error" message="Task not found." />
        <Link to="/tasks" className="btn btn-secondary">
          Back to My Tasks
        </Link>
      </main>
    );
  }

  const handleDelete = async () => {
    await deleteTask(task.id);
    navigate('/tasks');
  };

  return (
    <main className="container page-content">
      <div className="detail-card">
        <div className="detail-header">
          <span className="task-category">{task.category}</span>
          <div className="badge-group">
            <StatusBadge label={task.priority} variant="priority" />
            <StatusBadge label={task.status} variant="status" />
          </div>
        </div>

        <h1>{task.title}</h1>
        <p className="detail-due">
          <strong>Due Date:</strong> {task.dueDate}
        </p>

        <section className="detail-notes">
          <h2>Notes</h2>
          <p>{task.notes}</p>
        </section>

        <div className="detail-actions">
          <Link to="/tasks" className="btn btn-secondary">
            Back to List
          </Link>
          <Link to={`/tasks/${task.id}/edit`} className="btn btn-primary">
            Edit Task
          </Link>
          <button
            type="button"
            className="btn btn-danger"
            onClick={() => setIsConfirmOpen(true)}
          >
            Delete Task
          </button>
        </div>
      </div>

      <ConfirmModal
        isOpen={isConfirmOpen}
        title="Delete Task"
        message={`Are you sure you want to delete "${task.title}"?`}
        confirmLabel="Delete"
        onConfirm={() => void handleDelete()}
        onCancel={() => setIsConfirmOpen(false)}
      />
    </main>
  );
}