import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { AlertBanner } from '../components/AlertBanner';
import { useTaskStore } from '../store/useTaskStore';

interface LocationState {
  from?: string;
}

export function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [touched, setTouched] = useState(false);

  const login = useTaskStore((state) => state.login);
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as LocationState | null)?.from ?? '/tasks';

  const usernameError =
    username.trim().length < 3 ? 'Username must be at least 3 characters.' : '';
  const passwordError =
    password.trim().length < 4 ? 'Password must be at least 4 characters.' : '';
  const isFormValid = !usernameError && !passwordError;

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setTouched(true);
    if (!isFormValid) return;

    login(username);
    navigate(from, { replace: true });
  };

  return (
    <main className="container page-content">
      <section className="form-card" aria-labelledby="login-heading">
        <h1 id="login-heading">Sign In</h1>
        <p className="muted-text">
          Demo authentication only. Enter any username (3+ chars) and password (4+ chars).
        </p>

        <AlertBanner
          type="info"
          message="Security note: Do not use a real password. This client-side login stores a simulated token in localStorage for demonstration."
        />

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label htmlFor="username">Username</label>
            <input
              id="username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              onBlur={() => setTouched(true)}
              aria-invalid={touched && Boolean(usernameError)}
              placeholder="e.g. student_w2181800"
            />
            {touched && usernameError && (
              <span className="field-error" role="alert">
                {usernameError}
              </span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onBlur={() => setTouched(true)}
              aria-invalid={touched && Boolean(passwordError)}
              placeholder="Any 4+ characters"
            />
            {touched && passwordError && (
              <span className="field-error" role="alert">
                {passwordError}
              </span>
            )}
          </div>

          <button type="submit" className="btn btn-primary btn-full" disabled={!isFormValid}>
            Login
          </button>
        </form>
      </section>
    </main>
  );
}