import { TaskService } from '../src/services/task.service';

// Mock the storage service
jest.mock('../src/services/storage.service', () => {
  let store = { tasks: [], lastId: 0 };
  return {
    readStore: () => JSON.parse(JSON.stringify(store)),
    writeStore: (s: any) => { store = JSON.parse(JSON.stringify(s)); },
    getStorePath: () => '/mock/path',
  };
});

const service = new TaskService();

describe('TaskService', () => {
  beforeEach(() => {
    // Clear all tasks before each test
    const all = service.getAll();
    all.forEach(t => service.delete(t.id));
  });

  test('creates a task with defaults', () => {
    const task = service.create({ title: 'Test task' });
    expect(task.title).toBe('Test task');
    expect(task.status).toBe('todo');
    expect(task.priority).toBe('medium');
    expect(task.tags).toEqual([]);
    expect(task.id).toBeDefined();
  });

  test('creates a task with all fields', () => {
    const task = service.create({
      title: 'Full task', description: 'A description',
      priority: 'high', tags: ['work', 'urgent'], dueDate: '2025-12-31',
    });
    expect(task.priority).toBe('high');
    expect(task.tags).toEqual(['work', 'urgent']);
    expect(task.description).toBe('A description');
  });

  test('lists all tasks', () => {
    service.create({ title: 'Task 1' });
    service.create({ title: 'Task 2' });
    expect(service.getAll()).toHaveLength(2);
  });

  test('filters by status', () => {
    const t1 = service.create({ title: 'Task 1' });
    service.create({ title: 'Task 2' });
    service.complete(t1.id);
    expect(service.getAll({ status: 'done' })).toHaveLength(1);
    expect(service.getAll({ status: 'todo' })).toHaveLength(1);
  });

  test('filters by priority', () => {
    service.create({ title: 'Low task', priority: 'low' });
    service.create({ title: 'High task', priority: 'high' });
    expect(service.getAll({ priority: 'high' })).toHaveLength(1);
  });

  test('filters by tag', () => {
    service.create({ title: 'Work task', tags: ['work'] });
    service.create({ title: 'Personal task', tags: ['personal'] });
    expect(service.getAll({ tag: 'work' })).toHaveLength(1);
  });

  test('gets task by id', () => {
    const created = service.create({ title: 'Find me' });
    const found = service.getById(created.id);
    expect(found?.title).toBe('Find me');
  });

  test('returns undefined for unknown id', () => {
    expect(service.getById('unknown')).toBeUndefined();
  });

  test('updates a task', () => {
    const task = service.create({ title: 'Original' });
    const updated = service.update(task.id, { title: 'Updated', status: 'in-progress' });
    expect(updated?.title).toBe('Updated');
    expect(updated?.status).toBe('in-progress');
  });

  test('completes a task', () => {
    const task = service.create({ title: 'Do this' });
    const completed = service.complete(task.id);
    expect(completed?.status).toBe('done');
  });

  test('deletes a task', () => {
    const task = service.create({ title: 'Delete me' });
    expect(service.delete(task.id)).toBe(true);
    expect(service.getById(task.id)).toBeUndefined();
  });

  test('returns false when deleting unknown task', () => {
    expect(service.delete('unknown')).toBe(false);
  });

  test('returns correct stats', () => {
    const t1 = service.create({ title: 'Task 1' });
    const t2 = service.create({ title: 'Task 2', priority: 'critical' });
    service.complete(t1.id);
    const stats = service.getStats();
    expect(stats.total).toBe(2);
    expect(stats.done).toBe(1);
    expect(stats.todo).toBe(1);
    expect(stats.critical).toBe(1);
  });
});
