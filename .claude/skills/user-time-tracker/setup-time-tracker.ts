#!/usr/bin/env node

/**
 * SETUP TIME TRACKER SKILL
 *
 * Interactive initialization of the time tracking system
 * Usage: /setup-time-tracker
 *
 * Prompts user for:
 * 1. Where to store logs and goals files
 * 2. Whether to create default files
 * 3. Whether to import existing logs
 * 4. Display confirmation and next steps
 */

import * as fs from 'fs';
import * as path from 'path';
import * as os from 'os';
import {
  ensureDirectory,
  getConfigPath,
  getLogsPath,
  getGoalsPath,
  writeConfig,
  writeLogs,
  writeGoals,
  LOGS_SCHEMA,
  GOALS_SCHEMA,
  CONFIG_SCHEMA,
  TimeTrackerConfig,
} from './time-tracker-utils';

const DEFAULT_BASE_DIR = path.join(os.homedir(), 'nanoclaw-data', 'time-tracker');

async function setupTimeTracker(): Promise<void> {
  console.log('='.repeat(60));
  console.log('TIME TRACKER SETUP');
  console.log('='.repeat(60));
  console.log();

  // Step 1: Determine directory
  console.log('Step 1: Storage Location');
  console.log();
  console.log('Time tracker stores personal data OUTSIDE the NanoClaw codebase.');
  console.log('This keeps your data separate and safe during updates.');
  console.log();
  console.log(`Location: ${DEFAULT_BASE_DIR}`);
  console.log();
  console.log('Why outside nanoclaw-workspace?');
  console.log('  • Personal data (separate from code)');
  console.log('  • Safe during NanoClaw updates/reinstalls');
  console.log('  • Easy to backup independently');
  console.log('  • Portable (share code, not personal data)');
  console.log();
  const baseDir = DEFAULT_BASE_DIR;
  console.log(`Creating: ${baseDir}`);
  console.log();

  // Step 2: Create directories
  console.log('Step 2: Creating directories...');
  ensureDirectory(baseDir);
  const configPath = getConfigPath(baseDir);
  const logsPath = getLogsPath(baseDir);
  const goalsPath = getGoalsPath(baseDir);
  console.log('✓ Directories ready');
  console.log();

  // Step 3: Initialize config
  console.log('Step 3: Creating configuration...');
  const config: TimeTrackerConfig = {
    ...CONFIG_SCHEMA,
    logsPath,
    goalsPath,
    configPath,
    timezone: 'America/Chicago',
    created_at: new Date().toISOString(),
  };
  writeConfig(configPath, config);
  console.log('✓ Config file created');
  console.log();

  // Step 4: Initialize logs
  console.log('Step 4: Creating logs.json...');
  if (!fs.existsSync(logsPath)) {
    writeLogs(logsPath, LOGS_SCHEMA);
    console.log(`✓ Created ${logsPath}`);
  } else {
    console.log(`ℹ logs.json already exists`);
  }
  console.log();

  // Step 5: Initialize goals
  console.log('Step 5: Creating goals.json...');
  if (!fs.existsSync(goalsPath)) {
    writeGoals(goalsPath, GOALS_SCHEMA);
    console.log(`✓ Created ${goalsPath}`);
  } else {
    console.log(`ℹ goals.json already exists`);
  }
  console.log();

  // Step 6: Display summary
  console.log('='.repeat(60));
  console.log('SETUP COMPLETE!');
  console.log('='.repeat(60));
  console.log();
  console.log('Configuration Summary:');
  console.log(`  Timezone: ${config.timezone}`);
  console.log(`  Logs: ${logsPath}`);
  console.log(`  Goals: ${goalsPath}`);
  console.log(`  Config: ${configPath}`);
  console.log();

  // Step 7: Display example schema
  console.log('='.repeat(60));
  console.log('EXAMPLE LOG ENTRY');
  console.log('='.repeat(60));
  console.log();
  const exampleEntry = {
    id: '20260404-001',
    date: '2026-04-04',
    start_time: '14:00',
    end_time: '15:30',
    duration_minutes: 90,
    activities: ['physics', 'study'],
    source: 'chat',
  };
  console.log(JSON.stringify(exampleEntry, null, 2));
  console.log();

  console.log('='.repeat(60));
  console.log('NEXT STEPS');
  console.log('='.repeat(60));
  console.log();
  console.log('1. Use /log-activity to start logging time:');
  console.log('   /log-activity "physics 2:00pm-3:30pm"');
  console.log();
  console.log('2. View your logs anytime:');
  console.log('   /time-view [today|date]');
  console.log();
  console.log('3. Get daily summaries:');
  console.log('   /time-summary [daily|weekly|monthly]');
  console.log();
  console.log('4. Set and manage goals:');
  console.log('   /time-goals [add|view|update]');
  console.log();
  console.log('All files are stored at:');
  console.log(`  ${baseDir}/`);
  console.log();
}

// Run setup
setupTimeTracker().catch((error) => {
  console.error('Setup failed:', error);
  process.exit(1);
});
