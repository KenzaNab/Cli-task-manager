# CLI Task Manager

A beautiful command-line task manager built with TypeScript, Commander.js and Inquirer.

> TypeScript · Commander.js · Inquirer.js · Chalk · cli-table3 · Jest

## Features
- Interactive `add` command with prompts
- Colored table display (priority + status colors)
- Filter tasks by status, priority or tag
- Progress bar in stats
- Overdue task detection
- Tasks stored in `~/.cli-task-manager/tasks.json`
- 12 Jest unit tests with mocked storage

## Quick start
```bash
npm install
npm run build
node dist/index.js --help
```

Or run in dev mode:
```bash
npm run dev -- --help
```

## Commands

```bash
# Add a task (interactive)
tasks add

# List all tasks
tasks list
tasks ls

# Filter tasks
tasks list --status todo
tasks list --priority high
tasks list --tag work

# View task details
tasks view <id>

# Mark as done
tasks done <id>

# Update a task
tasks update <id> --status in-progress --priority critical

# Delete a task
tasks delete <id>
tasks rm <id>

# Statistics with progress bar
tasks stats
```

## Example output
```
┌──────────┬──────────────────────┬────────────┬─────────────┬───────────┐
│ ID       │ Title                │ Priority   │ Status      │ Tags      │
├──────────┼──────────────────────┼────────────┼─────────────┼───────────┤
│ a3f2     │ Fix login bug        │ ⚠ critical │ in-progress │ work, bug │
│ b1e9     │ Write unit tests     │ ● high     │ todo        │ work      │
│ c7d4     │ Buy groceries        │ ◑ medium   │ done        │ personal  │
└──────────┴──────────────────────┴────────────┴─────────────┴───────────┘
```

## Run tests
```bash
npm test
```

## License
MIT — Kenza Nabaghi
