import { Link } from 'react-router-dom';
import { useTaskStore } from '../store/useTaskStore';

export function HomePage() {
  const user = useTaskStore((state) => state.user);

  return (
    <main className="container page-content">
      <section className="hero-card">
        <h1>Organize your work with TaskFlow</h1>
        <p>
          A responsive Personal Task Manager built with React, TypeScript, React Router, and
          Zustand. Track priorities, filter tasks, and manage deadlines from any screen.
        </p>

        <div className="hero-actions">
          {user ? (
            <Link to="/tasks" className="btn btn-primary">
              Go to My Tasks
            </Link>
          ) : (
            <Link to="/login" className="btn btn-primary">
              Sign In to Manage Tasks
            </Link>
          )}
        </div>
      </section>

      <section className="features-grid" aria-label="Application features">
        <article className="feature-card">
          <h2>Full CRUD Workflow</h2>
          <p>Create, view, edit with pre-populated forms, and delete tasks with confirmation.</p>
        </article>
        <article className="feature-card">
          <h2>Search &amp; Filter</h2>
          <p>Quickly narrow down tasks by keyword, category, or completion status.</p>
        </article>
        <article className="feature-card">
          <h2>Accessible &amp; Responsive</h2>
          <p>Designed with semantic HTML, keyboard focus, and mobile-first layouts.</p>
        </article>
      </section>
    </main>
  );
}