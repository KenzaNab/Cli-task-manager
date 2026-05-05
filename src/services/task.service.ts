import { v4 as uuidv4 } from 'uuid';
import { Task, Priority, Status } from '../models/task.model';
import { readStore, writeStore } from './storage.service';

export interface CreateTaskInput {
  title: string;
  description?: string;
  priority?: Priority;
  tags?: string[];
  dueDate?: string;
}

export interface UpdateTaskInput {
  title?: string;
  description?: string;
  priority?: Priority;
  status?: Status;
  tags?: string[];
  dueDate?: string;
}

export class TaskService {
  create(input: CreateTaskInput): Task {
    const store = readStore();
    const now = new Date().toISOString();
    const task: Task = {
      id: uuidv4().split('-')[0],
      title: input.title,
      description: input.description,
      priority: input.priority || 'medium',
      status: 'todo',
      tags: input.tags || [],
      dueDate: input.dueDate,
      createdAt: now,
      updatedAt: now,
    };
    store.tasks.push(task);
    writeStore(store);
    return task;
  }

  getAll(filters?: { status?: Status; priority?: Priority; tag?: string }): Task[] {
    const { tasks } = readStore();
    return tasks.filter(t => {
      if (filters?.status && t.status !== filters.status) return false;
      if (filters?.priority && t.priority !== filters.priority) return false;
      if (filters?.tag && !t.tags.includes(filters.tag)) return false;
      return true;
    });
  }

  getById(id: string): Task | undefined {
    return readStore().tasks.find(t => t.id === id);
  }

  update(id: string, input: UpdateTaskInput): Task | null {
    const store = readStore();
    const idx = store.tasks.findIndex(t => t.id === id);
    if (idx === -1) return null;
    store.tasks[idx] = { ...store.tasks[idx], ...input, updatedAt: new Date().toISOString() };
    writeStore(store);
    return store.tasks[idx];
  }

  complete(id: string): Task | null {
    return this.update(id, { status: 'done' });
  }

  delete(id: string): boolean {
    const store = readStore();
    const before = store.tasks.length;
    store.tasks = store.tasks.filter(t => t.id !== id);
    writeStore(store);
    return store.tasks.length < before;
  }

  getStats() {
    const tasks = readStore().tasks;
    return {
      total: tasks.length,
      todo: tasks.filter(t => t.status === 'todo').length,
      inProgress: tasks.filter(t => t.status === 'in-progress').length,
      done: tasks.filter(t => t.status === 'done').length,
      critical: tasks.filter(t => t.priority === 'critical').length,
      overdue: tasks.filter(t => t.dueDate && new Date(t.dueDate) < new Date() && t.status !== 'done').length,
    };
  }
}

export const taskService = new TaskService();
