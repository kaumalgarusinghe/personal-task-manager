import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AlertBanner } from '../components/AlertBanner';
import { useTaskStore } from '../store/useTaskStore';
import type { TaskCategory, TaskPriority, TaskStatus } from '../types/task';

interface FormErrors {
  title?: string;
  dueDate?: string;
  notes?: string;
  category?: string;
}

export function TaskFormPage() {
  const { id } = useParams<{ id: string }>();
  const isEditing = Boolean(id);
  const navigate = useNavigate();

  const tasks = useTaskStore((state) => state.tasks);
  const loadTasks = useTaskStore((state) => state.loadTasks);
  const addTask = useTaskStore((state) => state.addTask);
  const updateTask = useTaskStore((state) => state.updateTask);

  const existingTask = isEditing ? tasks.find((task) => task.id === id) : undefined;

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<TaskCategory>('Study');
  const [priority, setPriority] = useState<TaskPriority>('Medium');
  const [status, setStatus] = useState<TaskStatus>('Todo');
  const [dueDate, setDueDate] = useState('2026-12-30');
  const [notes, setNotes] = useState('');
  const [touched, setTouched] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    void loadTasks();
  }, [loadTasks]);

  useEffect(() => {
    if (existingTask) {
      setTitle(existingTask.title);
      setCategory(existingTask.category);
      setPriority(existingTask.priority);
      setStatus(existingTask.status);
      setDueDate(existingTask.dueDate);
      setNotes(existingTask.notes);
    }
  }, [existingTask]);

  // Four clear validation rules
  const errors: FormErrors = {};
  if (title.trim().length < 3 || title.trim().length > 80) {
    errors.title = 'Title must be between 3 and 80 characters.';
  }
  if (!category) {
    errors.category = 'Please select a category.';
  }
  if (!dueDate) {
    errors.dueDate = 'Please choose a due date.';
  }
  if (notes.trim().length < 10) {
    errors.notes = 'Notes must be at least 10 characters long.';
  } else if (notes.trim().length > 300) {
    errors.notes = 'Notes must be 300 characters or fewer.';
  }

  const isValid = Object.keys(errors).length === 0;

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setTouched(true);
    setSubmitError(null);
    if (!isValid) return;

    setIsSubmitting(true);
    try {
      if (isEditing && existingTask) {
        await updateTask({
          id: existingTask.id,
          title: title.trim(),
          category,
          priority,
          status,
          dueDate,
          notes: notes.trim(),
        });
      } else {
        await addTask({
          title: title.trim(),
          category,
          priority,
          status,
          dueDate,
          notes: notes.trim(),
        });
      }
      navigate('/tasks');
    } catch {
      setSubmitError('Could not save task. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isEditing && !existingTask) {
    return (
      <main className="container page-content">
        <AlertBanner type="error" message="Task to edit could not be found." />
        <Link to="/tasks" className="btn btn-secondary">
          Back to My Tasks
        </Link>
      </main>
    );
  }

  return (
    <main className="container page-content">
      <section className="form-card" aria-labelledby="task-form-heading">
        <h1 id="task-form-heading">{isEditing ? 'Edit Task' : 'Create New Task'}</h1>
        {submitError && <AlertBanner type="error" message={submitError} />}

        <form onSubmit={(e) => void handleSubmit(e)} noValidate>
          <div className="form-group">
            <label htmlFor="task-title">Title</label>
            <input
              id="task-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              onBlur={() => setTouched(true)}
              aria-invalid={touched && Boolean(errors.title)}
              placeholder="e.g. Finish coursework report"
            />
            {touched && errors.title && (
              <span className="field-error" role="alert">
                {errors.title}
              </span>
            )}
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="task-category">Category</label>
              <select
                id="task-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as TaskCategory)}
              >
                <option value="Study">Study</option>
                <option value="Work">Work</option>
                <option value="Personal">Personal</option>
                <option value="Health">Health</option>
              </select>
              {touched && errors.category && (
                <span className="field-error" role="alert">
                  {errors.category}
                </span>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="task-priority">Priority</label>
              <select
                id="task-priority"
                value={priority}
                onChange={(e) => setPriority(e.target.value as TaskPriority)}
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="task-status">Status</label>
              <select
                id="task-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as TaskStatus)}
              >
                <option value="Todo">Todo</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="task-due-date">Due Date</label>
              <input
                id="task-due-date"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                onBlur={() => setTouched(true)}
                aria-invalid={touched && Boolean(errors.dueDate)}
              />
              {touched && errors.dueDate && (
                <span className="field-error" role="alert">
                  {errors.dueDate}
                </span>
              )}
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="task-notes">Notes ({notes.trim().length}/300)</label>
            <textarea
              id="task-notes"
              rows={4}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              onBlur={() => setTouched(true)}
              aria-invalid={touched && Boolean(errors.notes)}
              placeholder="Add clear details about this task..."
            />
            {touched && errors.notes && (
              <span className="field-error" role="alert">
                {errors.notes}
              </span>
            )}
          </div>

          <div className="form-actions">
            <Link to="/tasks" className="btn btn-secondary">
              Cancel
            </Link>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={!isValid || isSubmitting}
            >
              {isSubmitting ? 'Saving...' : isEditing ? 'Save Changes' : 'Create Task'}
            </button>
          </div>
        </form>
      </section>
    </main>
  );
}