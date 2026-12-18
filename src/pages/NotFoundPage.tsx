import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <main className="container page-content">
      <section className="empty-state">
        <h1>404 - Page Not Found</h1>
        <p>The page you are looking for does not exist or has been moved.</p>
        <Link to="/" className="btn btn-primary">
          Return Home
        </Link>
      </section>
    </main>
  );
}