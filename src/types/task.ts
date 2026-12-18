export type TaskPriority = 'Low' | 'Medium' | 'High';
export type TaskStatus = 'Todo' | 'In Progress' | 'Completed';
export type TaskCategory = 'Study' | 'Work' | 'Personal' | 'Health';

export interface TaskItem {
  id: string;
  title: string;
  category: TaskCategory;
  priority: TaskPriority;
  status: TaskStatus;
  dueDate: string;
  notes: string;
}

export type NewTaskItem = Omit<TaskItem, 'id'>;

export interface UserSession {
  username: string;
  token: string;
}