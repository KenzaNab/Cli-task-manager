#!/usr/bin/env node
import 'dotenv/config';
import { Command } from 'commander';
import chalk from 'chalk';
import inquirer from 'inquirer';
import { taskService } from './services/task.service';
import { displayTasks, displayTask, displayStats } from './utils/display';
import { Priority, Status } from './models/task.model';

const program = new Command();

program
  .name('tasks')
  .description(chalk.bold.cyan('CLI Task Manager') + ' — Manage your tasks from the terminal')
  .version('1.0.0');

// ── Add ──────────────────────────────────────────────────────────────────────
program
  .command('add')
  .description('Add a new task interactively')
  .action(async () => {
    const answers = await inquirer.prompt([
      { type: 'input', name: 'title', message: 'Task title:', validate: v => v.length > 0 || 'Title is required' },
      { type: 'input', name: 'description', message: 'Description (optional):' },
      { type: 'list', name: 'priority', message: 'Priority:', choices: ['low', 'medium', 'high', 'critical'], default: 'medium' },
      { type: 'input', name: 'tags', message: 'Tags (comma-separated, optional):' },
      { type: 'input', name: 'dueDate', message: 'Due date (YYYY-MM-DD, optional):' },
    ]);

    const task = taskService.create({
      title: answers.title,
      description: answers.description || undefined,
      priority: answers.priority as Priority,
      tags: answers.tags ? answers.tags.split(',').map((t: string) => t.trim()) : [],
      dueDate: answers.dueDate || undefined,
    });

    console.log(chalk.green(`\n✓ Task created: ${chalk.bold(task.id)} — ${task.title}\n`));
  });

// ── List ─────────────────────────────────────────────────────────────────────
program
  .command('list')
  .alias('ls')
  .description('List all tasks')
  .option('-s, --status <status>', 'Filter by status (todo|in-progress|done|cancelled)')
  .option('-p, --priority <priority>', 'Filter by priority (low|medium|high|critical)')
  .option('-t, --tag <tag>', 'Filter by tag')
  .action((options) => {
    const tasks = taskService.getAll({
      status: options.status as Status | undefined,
      priority: options.priority as Priority | undefined,
      tag: options.tag,
    });
    displayTasks(tasks);
  });

// ── View ─────────────────────────────────────────────────────────────────────
program
  .command('view <id>')
  .description('View task details')
  .action((id: string) => {
    const task = taskService.getById(id);
    if (!task) { console.log(chalk.red(`\n✗ Task not found: ${id}\n`)); return; }
    displayTask(task);
  });

// ── Done ─────────────────────────────────────────────────────────────────────
program
  .command('done <id>')
  .description('Mark a task as done')
  .action((id: string) => {
    const task = taskService.complete(id);
    if (!task) { console.log(chalk.red(`\n✗ Task not found: ${id}\n`)); return; }
    console.log(chalk.green(`\n✓ Task completed: ${chalk.bold(task.title)}\n`));
  });

// ── Update ───────────────────────────────────────────────────────────────────
program
  .command('update <id>')
  .description('Update a task')
  .option('-t, --title <title>', 'New title')
  .option('-s, --status <status>', 'New status')
  .option('-p, --priority <priority>', 'New priority')
  .action((id: string, options) => {
    const task = taskService.update(id, {
      title: options.title,
      status: options.status as Status | undefined,
      priority: options.priority as Priority | undefined,
    });
    if (!task) { console.log(chalk.red(`\n✗ Task not found: ${id}\n`)); return; }
    console.log(chalk.green(`\n✓ Task updated: ${chalk.bold(task.title)}\n`));
  });

// ── Delete ───────────────────────────────────────────────────────────────────
program
  .command('delete <id>')
  .alias('rm')
  .description('Delete a task')
  .action(async (id: string) => {
    const task = taskService.getById(id);
    if (!task) { console.log(chalk.red(`\n✗ Task not found: ${id}\n`)); return; }
    const { confirm } = await inquirer.prompt([{
      type: 'confirm', name: 'confirm',
      message: `Delete "${task.title}"?`, default: false,
    }]);
    if (!confirm) { console.log(chalk.dim('\nCancelled.\n')); return; }
    taskService.delete(id);
    console.log(chalk.green(`\n✓ Task deleted.\n`));
  });

// ── Stats ────────────────────────────────────────────────────────────────────
program
  .command('stats')
  .description('Show task statistics')
  .action(() => { displayStats(taskService.getStats()); });

program.parse(process.argv);
if (!process.argv.slice(2).length) program.outputHelp();
