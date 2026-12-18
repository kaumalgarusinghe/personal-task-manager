import { create } from 'zustand';
import { taskService } from '../services/taskService';
import type { NewTaskItem, TaskItem, UserSession } from '../types/task';

interface TaskStoreState {
  // Authentication state (global)
  user: UserSession | null;
  login: (username: string) => void;
  logout: () => void;

  // Task data state (simulated server state)
  tasks: TaskItem[];
  isLoading: boolean;
  error: string | null;
  hasFetched: boolean;

  // Actions
  loadTasks: () => Promise<void>;
  addTask: (newTask: NewTaskItem) => Promise<void>;
  updateTask: (updatedTask: TaskItem) => Promise<void>;
  deleteTask: (taskId: string) => Promise<void>;
  clearError: () => void;
}

const TOKEN_STORAGE_KEY = 'ptm_session';

const readStoredSession = (): UserSession | null => {
  try {
    const raw = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (
      typeof parsed === 'object' &&
      parsed !== null &&
      'username' in parsed &&
      'token' in parsed &&
      typeof parsed.username === 'string' &&
      typeof parsed.token === 'string'
    ) {
      return { username: parsed.username, token: parsed.token };
    }
    return null;
  } catch {
    return null;
  }
};

export const useTaskStore = create<TaskStoreState>((set, get) => ({
  user: readStoredSession(),

  login: (username: string) => {
    const simulatedToken = `demo-token-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const session: UserSession = { username: username.trim(), token: simulatedToken };
    localStorage.setItem(TOKEN_STORAGE_KEY, JSON.stringify(session));
    set({ user: session });
  },

  logout: () => {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    set({ user: null });
  },

  tasks: [],
  isLoading: false,
  error: null,
  hasFetched: false,

  loadTasks: async () => {
    if (get().hasFetched) return;
    set({ isLoading: true, error: null });
    try {
      const data = await taskService.fetchTasks();
      set({ tasks: data, isLoading: false, hasFetched: true });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'An unexpected error occurred while loading tasks.';
      set({ error: message, isLoading: false });
    }
  },

  addTask: async (newTask: NewTaskItem) => {
    set({ error: null });
    try {
      const created = await taskService.createTask(newTask);
      set((state) => ({ tasks: [created, ...state.tasks] }));
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to create task.';
      set({ error: message });
      throw err;
    }
  },

  updateTask: async (updatedTask: TaskItem) => {
    set({ error: null });
    try {
      const saved = await taskService.updateTask(updatedTask);
      set((state) => ({
        tasks: state.tasks.map((task) => (task.id === saved.id ? saved : task)),
      }));
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to update task.';
      set({ error: message });
      throw err;
    }
  },

  deleteTask: async (taskId: string) => {
    set({ error: null });
    try {
      await taskService.deleteTask(taskId);
      set((state) => ({
        tasks: state.tasks.filter((task) => task.id !== taskId),
      }));
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to delete task.';
      set({ error: message });
      throw err;
    }
  },

  clearError: () => set({ error: null }),
}));