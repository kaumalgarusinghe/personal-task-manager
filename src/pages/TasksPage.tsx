import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertBanner } from '../components/AlertBanner';
import { ConfirmModal } from '../components/ConfirmModal';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { TaskCard } from '../components/TaskCard';
import { useTaskStore } from '../store/useTaskStore';
import type { TaskCategory, TaskItem, TaskStatus } from '../types/task';

export function TasksPage() {
  const tasks = useTaskStore((state) => state.tasks);
  const isLoading = useTaskStore((state) => state.isLoading);
  const error = useTaskStore((state) => state.error);
  const loadTasks = useTaskStore((state) => state.loadTasks);
  const deleteTask = useTaskStore((state) => state.deleteTask);
  const clearError = useTaskStore((state) => state.clearError);

  // Local UI state (kept out of global store deliberately)
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'All' | TaskCategory>('All');
  const [statusFilter, setStatusFilter] = useState<'All' | TaskStatus>('All');
  const [taskToDelete, setTaskToDelete] = useState<TaskItem | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    void loadTasks();
  }, [loadTasks]);

  const filteredTasks = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return tasks.filter((task) => {
      const matchesQuery =
        !query ||
        task.title.toLowerCase().includes(query) ||
        task.notes.toLowerCase().includes(query);
      const matchesCategory = categoryFilter === 'All' || task.category === categoryFilter;
      const matchesStatus = statusFilter === 'All' || task.status === statusFilter;
      return matchesQuery && matchesCategory && matchesStatus;
    });
  }, [tasks, searchQuery, categoryFilter, statusFilter]);

  const handleConfirmDelete = async () => {
    if (!taskToDelete) return;
    try {
      await deleteTask(taskToDelete.id);
      setFeedback(`Deleted "${taskToDelete.title}".`);
    } finally {
      setTaskToDelete(null);
    }
  };

  return (
    <main className="container page-content">
      <div className="page-header">
        <div>
          <h1>My Tasks</h1>
          <p className="muted-text">
            Showing {filteredTasks.length} of {tasks.length} tasks
          </p>
        </div>
        <Link to="/tasks/new" className="btn btn-primary">
          + Add Task
        </Link>
      </div>

      <AlertBanner
        type="warning"
        message="Static hosting notice: Changes made via create, edit, or delete are stored in client-side state and reset if you refresh the page."
      />

      {feedback && (
        <AlertBanner
          type="info"
          message={feedback}
          onDismiss={() => setFeedback(null)}
        />
      )}

      {error && <AlertBanner type="error" message={error} onDismiss={clearError} />}

      <section className="filter-bar" aria-label="Filter tasks">
        <div className="form-group">
          <label htmlFor="search-tasks">Search</label>
          <input
            id="search-tasks"
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by title or notes..."
          />
        </div>

        <div className="form-group">
          <label htmlFor="filter-category">Category</label>
          <select
            id="filter-category"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value as 'All' | TaskCategory)}
          >
            <option value="All">All Categories</option>
            <option value="Study">Study</option>
            <option value="Work">Work</option>
            <option value="Personal">Personal</option>
            <option value="Health">Health</option>
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="filter-status">Status</label>
          <select
            id="filter-status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'All' | TaskStatus)}
          >
            <option value="All">All Statuses</option>
            <option value="Todo">Todo</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
          </select>
        </div>
      </section>

      {isLoading ? (
        <LoadingSpinner message="Loading your tasks..." />
      ) : filteredTasks.length === 0 ? (
        <section className="empty-state">
          <h2>No matching tasks found</h2>
          <p>Try adjusting your search/filters or add a new task.</p>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => {
              setSearchQuery('');
              setCategoryFilter('All');
              setStatusFilter('All');
            }}
          >
            Clear Filters
          </button>
        </section>
      ) : (
        <section className="tasks-grid" aria-label="Task list">
          {filteredTasks.map((task) => (
            <TaskCard key={task.id} task={task} onDeleteRequest={setTaskToDelete} />
          ))}
        </section>
      )}

      <ConfirmModal
        isOpen={Boolean(taskToDelete)}
        title="Delete Task"
        message={`Are you sure you want to delete "${taskToDelete?.title ?? ''}"? This cannot be undone.`}
        confirmLabel="Delete"
        onConfirm={() => void handleConfirmDelete()}
        onCancel={() => setTaskToDelete(null)}
      />
    </main>
  );
}