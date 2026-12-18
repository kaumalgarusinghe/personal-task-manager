import { Link, useNavigate } from 'react-router-dom';
import { useTaskStore } from '../store/useTaskStore';

export function Navbar() {
  const user = useTaskStore((state) => state.user);
  const logout = useTaskStore((state) => state.logout);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="navbar-brand">
          TaskFlow
        </Link>

        <nav aria-label="Main navigation" className="navbar-links">
          <Link to="/">Home</Link>
          {user ? (
            <>
              <Link to="/tasks">My Tasks</Link>
              <Link to="/tasks/new">Add Task</Link>
              <span className="navbar-user" aria-label={`Logged in as ${user.username}`}>
                {user.username}
              </span>
              <button type="button" className="btn btn-outline" onClick={handleLogout}>
                Logout
              </button>
            </>
          ) : (
            <Link to="/login" className="btn btn-primary">
              Login
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}