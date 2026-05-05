import fs from 'fs';
import path from 'path';
import os from 'os';
import { Task, TaskStore } from '../models/task.model';

const STORE_DIR = path.join(os.homedir(), '.cli-task-manager');
const STORE_FILE = path.join(STORE_DIR, 'tasks.json');

function ensureStore(): void {
  if (!fs.existsSync(STORE_DIR)) fs.mkdirSync(STORE_DIR, { recursive: true });
  if (!fs.existsSync(STORE_FILE)) {
    fs.writeFileSync(STORE_FILE, JSON.stringify({ tasks: [], lastId: 0 }, null, 2));
  }
}

export function readStore(): TaskStore {
  ensureStore();
  return JSON.parse(fs.readFileSync(STORE_FILE, 'utf-8'));
}

export function writeStore(store: TaskStore): void {
  ensureStore();
  fs.writeFileSync(STORE_FILE, JSON.stringify(store, null, 2));
}

export function getStorePath(): string {
  return STORE_FILE;
}
