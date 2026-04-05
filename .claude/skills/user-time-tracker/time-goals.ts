#!/usr/bin/env node

/**
 * TIME GOALS SKILL
 *
 * Manage short-term and long-term goals
 * Usage: /time-goals [add|view|update|delete]
 *        /time-goals view
 *        /time-goals add "Learn React"
 */

import * as path from 'path';
import * as os from 'os';
import { readGoals, writeGoals, readConfig, Goal } from './time-tracker-utils';
import * as crypto from 'crypto';

function generateId(): string {
  return 'goal-' + crypto.randomBytes(6).toString('hex');
}

function formatGoal(goal: Goal): void {
  const deadline = new Date(goal.deadline);
  const deadlineStr = deadline.toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  console.log(`${goal.title}`);
  console.log(`  Target: ${goal.target}`);
  console.log(`  Category: ${goal.category}`);
  console.log(`  Deadline: ${deadlineStr}`);
  console.log(`  Status: ${goal.status}`);
  console.log();
}

function viewGoals(goals: any): void {
  if (goals.shortTerm.length === 0 && goals.longTerm.length === 0) {
    console.log('No goals found');
    console.log();
    console.log('Use /time-goals add to create one!');
    console.log();
    return;
  }

  if (goals.shortTerm.length > 0) {
    console.log('SHORT-TERM GOALS (0-3 months)');
    console.log('='.repeat(60));
    console.log();
    goals.shortTerm.forEach((goal: Goal, index: number) => {
      console.log(`${index + 1}. `, '');
      formatGoal(goal);
    });
  }

  if (goals.longTerm.length > 0) {
    console.log('LONG-TERM GOALS (6-12 months)');
    console.log('='.repeat(60));
    console.log();
    goals.longTerm.forEach((goal: Goal, index: number) => {
      console.log(`${index + 1}. `, '');
      formatGoal(goal);
    });
  }
}

function addGoalInteractive(): any {
  // In a real implementation with NanoClaw, this would be interactive
  // For now, return a template
  return {
    id: generateId(),
    title: '',
    description: '',
    category: 'learning',
    target: '10 hours/week',
    deadline: '',
    status: 'active',
  };
}

function addGoal(goals: any, title: string): void {
  if (!title) {
    console.log('ERROR: Goal title required');
    return;
  }

  // Determine if short-term or long-term based on title
  const isShortTerm = title.toLowerCase().includes('short-term') === false;

  const newGoal: Goal = {
    id: generateId(),
    title,
    description: '',
    category: 'learning',
    target: '10 hours/week',
    deadline: calculateDeadline(isShortTerm ? 90 : 180),
    status: 'active',
  };

  if (isShortTerm) {
    goals.shortTerm.push(newGoal);
  } else {
    goals.longTerm.push(newGoal);
  }

  writeGoals(path.join(os.homedir(), 'nanoclaw-data', 'time-tracker', 'goals.json'), goals);

  console.log('✓ Goal added!');
  console.log();
  formatGoal(newGoal);
}

function calculateDeadline(daysFromNow: number): string {
  const date = new Date();
  date.setDate(date.getDate() + daysFromNow);
  return date.toISOString().split('T')[0];
}

function listGoals(goals: any): void {
  const allGoals = [...goals.shortTerm, ...goals.longTerm];

  if (allGoals.length === 0) {
    console.log('No goals found');
    console.log();
    return;
  }

  console.log('ALL GOALS');
  console.log('='.repeat(60));
  console.log();

  allGoals.forEach((goal: Goal, index: number) => {
    console.log(`${index + 1}. ${goal.title} (${goal.category})`);
    console.log(`   Target: ${goal.target}`);
    console.log(`   Status: ${goal.status}`);
    console.log();
  });
}

async function timeGoals(action: string = 'view', ...args: string[]): Promise<void> {
  try {
    const baseDir = path.join(os.homedir(), 'nanoclaw-data', 'time-tracker');
    const configPath = path.join(baseDir, 'config.json');
    const config = readConfig(configPath);

    if (!config) {
      console.log('ERROR: Time tracker not configured');
      console.log('Run /setup-time-tracker first');
      return;
    }

    const goals = readGoals(config.goalsPath);
    if (!goals) {
      console.log('ERROR: Could not read goals');
      return;
    }

    switch (action.toLowerCase()) {
      case 'view':
        viewGoals(goals);
        break;

      case 'add':
        if (args.length > 0) {
          addGoal(goals, args.join(' '));
        } else {
          console.log('Usage: /time-goals add "Goal title"');
          console.log('Example: /time-goals add "Master React in 3 months"');
        }
        break;

      case 'list':
        listGoals(goals);
        break;

      case 'delete':
        if (args.length > 0) {
          const index = parseInt(args[0], 10) - 1;
          const allGoals = [...goals.shortTerm, ...goals.longTerm];
          if (index >= 0 && index < allGoals.length) {
            console.log(`Deleted: ${allGoals[index].title}`);
            // Remove from appropriate array
            const goal = allGoals[index];
            goals.shortTerm = goals.shortTerm.filter((g: Goal) => g.id !== goal.id);
            goals.longTerm = goals.longTerm.filter((g: Goal) => g.id !== goal.id);
            writeGoals(config.goalsPath, goals);
            console.log('✓ Goal deleted');
          } else {
            console.log('ERROR: Invalid goal number');
          }
        } else {
          console.log('Usage: /time-goals delete <number>');
        }
        break;

      default:
        console.log('Usage: /time-goals [view|add|list|delete]');
        console.log();
        console.log('Examples:');
        console.log('  /time-goals view');
        console.log('  /time-goals add "Learn React"');
        console.log('  /time-goals list');
        console.log('  /time-goals delete 1');
    }
  } catch (error) {
    console.log('ERROR: ' + (error instanceof Error ? error.message : String(error)));
  }
}

// Get input from command line or environment
const action = process.argv[2] || process.env.GOAL_ACTION || 'view';
const args = process.argv.slice(3);

timeGoals(action, ...args).catch((error) => {
  console.error('Fatal error:', error);
  process.exit(1);
});
