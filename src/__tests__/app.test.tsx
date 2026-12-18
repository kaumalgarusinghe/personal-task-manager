import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ConfirmModal } from '../components/ConfirmModal';
import { ProtectedRoute } from '../components/ProtectedRoute';
import { StatusBadge } from '../components/StatusBadge';
import { LoginPage } from '../pages/LoginPage';
import { taskService } from '../services/taskService';
import { useTaskStore } from '../store/useTaskStore';

afterEach(() => {
  useTaskStore.setState({ user: null, tasks: [], error: null, hasFetched: false });
  localStorage.clear();
  vi.restoreAllMocks();
});

describe('Personal Task Manager - Core Tests', () => {
  it('1. StatusBadge renders the provided label', () => {
    render(<StatusBadge label="High" variant="priority" />);
    expect(screen.getByRole('status')).toHaveTextContent('High');
  });

  it('2. ConfirmModal displays message and fires confirm/cancel callbacks', async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();
    const onCancel = vi.fn();

    render(
      <ConfirmModal
        isOpen={true}
        title="Delete Task"
        message="Are you sure?"
        confirmLabel="Delete"
        onConfirm={onConfirm}
        onCancel={onCancel}
      />
    );

    expect(screen.getByText('Are you sure?')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Delete' }));
    expect(onConfirm).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  it('3. ProtectedRoute redirects unauthenticated users to Login', () => {
    render(
      <MemoryRouter initialEntries={['/tasks']}>
        <Routes>
          <Route
            path="/tasks"
            element={
              <ProtectedRoute>
                <div>Private Tasks Area</div>
              </ProtectedRoute>
            }
          />
          <Route path="/login" element={<div>Login Screen</div>} />
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByText('Login Screen')).toBeInTheDocument();
    expect(screen.queryByText('Private Tasks Area')).not.toBeInTheDocument();
  });

  it('4. LoginPage disables submit until valid credentials are entered', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/login']}>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/tasks" element={<div>Tasks Dashboard</div>} />
        </Routes>
      </MemoryRouter>
    );

    const submitButton = screen.getByRole('button', { name: 'Login' });
    expect(submitButton).toBeDisabled();

    await user.type(screen.getByLabelText('Username'), 'student_w2181800');
    await user.type(screen.getByLabelText('Password'), 'pass1234');
    expect(submitButton).toBeEnabled();

    await user.click(submitButton);
    expect(screen.getByText('Tasks Dashboard')).toBeInTheDocument();
  });

  it('5. taskService.fetchTasks returns task data when fetch succeeds', async () => {
    const mockTasks = [
      {
        id: 'tsk-1',
        title: 'Test Task',
        category: 'Study',
        priority: 'High',
        status: 'Todo',
        dueDate: '2026-12-30',
        notes: 'Mock task for unit testing.',
      },
    ];

    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: true,
      json: async () => mockTasks,
    } as Response);

    const result = await taskService.fetchTasks();
    expect(result).toHaveLength(1);
    expect(result[0].title).toBe('Test Task');
  });

  it('6. taskService.fetchTasks throws an error on failed HTTP response', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: false,
      status: 404,
    } as Response);

    await expect(taskService.fetchTasks()).rejects.toThrow('Failed to load tasks (HTTP 404).');
  });
});