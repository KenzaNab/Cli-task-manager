export type Priority = 'low' | 'medium' | 'high' | 'critical';
export type Status = 'todo' | 'in-progress' | 'done' | 'cancelled';

export interface Task {
  id: string;
  title: string;
  description?: string;
  priority: Priority;
  status: Status;
  tags: string[];
  dueDate?: string;
  createdAt: string;
  updatedAt: string;
}

export interface TaskStore {
  tasks: Task[];
  lastId: number;
}
