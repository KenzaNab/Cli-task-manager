import chalk from 'chalk';
import Table from 'cli-table3';
import { Task, Priority, Status } from '../models/task.model';

const PRIORITY_COLORS: Record<Priority, chalk.Chalk> = {
  low: chalk.gray,
  medium: chalk.blue,
  high: chalk.yellow,
  critical: chalk.red.bold,
};

const STATUS_COLORS: Record<Status, chalk.Chalk> = {
  'todo': chalk.white,
  'in-progress': chalk.cyan,
  'done': chalk.green,
  'cancelled': chalk.gray.strikethrough,
};

const PRIORITY_ICONS: Record<Priority, string> = {
  low: '○',
  medium: '◑',
  high: '●',
  critical: '⚠',
};

export function displayTasks(tasks: Task[]): void {
  if (tasks.length === 0) {
    console.log(chalk.yellow('\n  No tasks found.\n'));
    return;
  }

  const table = new Table({
    head: [
      chalk.bold('ID'),
      chalk.bold('Title'),
      chalk.bold('Priority'),
      chalk.bold('Status'),
      chalk.bold('Tags'),
      chalk.bold('Due'),
    ],
    style: { head: [], border: [] },
  });

  tasks.forEach(t => {
    const priorityFn = PRIORITY_COLORS[t.priority];
    const statusFn = STATUS_COLORS[t.status];
    table.push([
      chalk.dim(t.id),
      statusFn(t.title.length > 40 ? t.title.substring(0, 37) + '...' : t.title),
      priorityFn(`${PRIORITY_ICONS[t.priority]} ${t.priority}`),
      statusFn(t.status),
      t.tags.length > 0 ? chalk.dim(t.tags.join(', ')) : chalk.dim('—'),
      t.dueDate ? (new Date(t.dueDate) < new Date() && t.status !== 'done' ? chalk.red(t.dueDate.split('T')[0]) : chalk.dim(t.dueDate.split('T')[0])) : chalk.dim('—'),
    ]);
  });

  console.log(table.toString());
  console.log(chalk.dim(`\n  ${tasks.length} task(s) found\n`));
}

export function displayTask(task: Task): void {
  const priorityFn = PRIORITY_COLORS[task.priority];
  const statusFn = STATUS_COLORS[task.status];

  console.log('\n' + chalk.bold.underline('Task Details'));
  console.log(chalk.dim('─'.repeat(40)));
  console.log(`${chalk.bold('ID:')}          ${chalk.dim(task.id)}`);
  console.log(`${chalk.bold('Title:')}       ${task.title}`);
  if (task.description) console.log(`${chalk.bold('Description:')} ${task.description}`);
  console.log(`${chalk.bold('Priority:')}    ${priorityFn(`${PRIORITY_ICONS[task.priority]} ${task.priority}`)}`);
  console.log(`${chalk.bold('Status:')}      ${statusFn(task.status)}`);
  if (task.tags.length > 0) console.log(`${chalk.bold('Tags:')}        ${chalk.cyan(task.tags.join(', '))}`);
  if (task.dueDate) console.log(`${chalk.bold('Due:')}         ${task.dueDate.split('T')[0]}`);
  console.log(`${chalk.bold('Created:')}     ${chalk.dim(new Date(task.createdAt).toLocaleString())}`);
  console.log();
}

export function displayStats(stats: Record<string, number>): void {
  console.log('\n' + chalk.bold.underline('Task Statistics'));
  console.log(chalk.dim('─'.repeat(30)));
  console.log(`${chalk.bold('Total:')}      ${stats.total}`);
  console.log(`${chalk.white('Todo:')}       ${stats.todo}`);
  console.log(`${chalk.cyan('In Progress:')} ${stats.inProgress}`);
  console.log(`${chalk.green('Done:')}       ${stats.done}`);
  console.log(`${chalk.red('Critical:')}   ${stats.critical}`);
  if (stats.overdue > 0) console.log(`${chalk.red.bold('Overdue:')}    ${stats.overdue}`);
  const pct = stats.total > 0 ? Math.round((stats.done / stats.total) * 100) : 0;
  console.log(`\n${chalk.bold('Progress:')}   ${chalk.green('█'.repeat(Math.floor(pct / 5)))}${chalk.dim('░'.repeat(20 - Math.floor(pct / 5)))} ${pct}%\n`);
}
