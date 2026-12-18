import type { NewTaskItem, TaskItem } from '../types/task';

// Single centralized path constant (works both locally and on GitHub Pages)
const TASKS_DATA_URL = `${import.meta.env.BASE_URL}data/tasks.json`;

// Helper to simulate network latency for realistic loading states
const simulateDelay = (ms = 350): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms));

export const taskService = {
  /**
   * Fetch initial tasks from public/data/tasks.json
   */
  async fetchTasks(): Promise<TaskItem[]> {
    await simulateDelay(400);

    const response = await fetch(TASKS_DATA_URL);
    if (!response.ok) {
      throw new Error(`Failed to load tasks (HTTP ${response.status}).`);
    }

    const data: unknown = await response.json();
    if (!Array.isArray(data)) {
      throw new Error('Invalid task data format received from server.');
    }

    return data as TaskItem[];
  },

  /**
   * Simulate creating a new task via an API
   */
  async createTask(payload: NewTaskItem): Promise<TaskItem> {
    await simulateDelay(250);
    return {
      ...payload,
      id: `tsk-${Date.now()}`,
    };
  },

  /**
   * Simulate updating an existing task via an API
   */
  async updateTask(updatedTask: TaskItem): Promise<TaskItem> {
    await simulateDelay(250);
    return updatedTask;
  },

  /**
   * Simulate deleting a task via an API
   */
  async deleteTask(taskId: string): Promise<string> {
    await simulateDelay(250);
    return taskId;
  },
};