#!/usr/bin/env node

/**
 * LOG ACTIVITY SKILL
 *
 * Quickly log time entries from chat
 * Usage: /log-activity "physics 2:00pm-3:30pm"
 *        /log-activity "work, email 10:00-11:30"
 *        /log-activity "exercise 5:30pm-6:15pm"
 *
 * Formats:
 * - "activity start-end"
 * - "activity1, activity2 start-end"
 * - Supports both 12-hour (2:00pm) and 24-hour (14:00) formats
 * - Auto-uses today's date
 */

import * as path from 'path';
import * as os from 'os';
import {
  readLogs,
  writeLogs,
  readConfig,
  createEntry,
  getTodayDate,
  formatTime12Hour,
} from './time-tracker-utils';

interface ParsedInput {
  activities: string[];
  startTime: string;
  endTime: string;
  isValid: boolean;
  error?: string;
}

function parseInput(input: string): ParsedInput {
  // Remove quotes if present
  input = input.trim().replace(/^["']|["']$/g, '');

  // Try to extract time range at the end
  // Supports: "activity HH:MM-HH:MM" or "activity H:MMam-H:MMpm" etc
  const timeRegex =
    /\s+((?:\d{1,2}):(?:\d{2})(?:am|pm)?|(?:\d{1,2}):(?:\d{2}))\s*-\s*((?:\d{1,2}):(?:\d{2})(?:am|pm)?|(?:\d{1,2}):(?:\d{2})(?:am|pm)?)\s*$/i;

  const match = input.match(timeRegex);

  if (!match) {
    return {
      activities: [],
      startTime: '',
      endTime: '',
      isValid: false,
      error: 'Could not parse time range. Use format: "activity 2:00pm-3:30pm"',
    };
  }

  let startTime = match[1].toLowerCase();
  let endTime = match[2].toLowerCase();

  // Normalize times to 24-hour format
  try {
    startTime = normalizeTo24Hour(startTime);
    endTime = normalizeTo24Hour(endTime);
  } catch (error) {
    return {
      activities: [],
      startTime: '',
      endTime: '',
      isValid: false,
      error: `Invalid time format: ${error}`,
    };
  }

  // Extract activities (everything before the time)
  const activitiesStr = input.substring(0, match.index).trim();
  const activities = activitiesStr
    .split(',')
    .map((a) => a.trim())
    .filter((a) => a.length > 0);

  if (activities.length === 0) {
    return {
      activities: [],
      startTime: '',
      endTime: '',
      isValid: false,
      error: 'No activities specified',
    };
  }

  return {
    activities,
    startTime,
    endTime,
    isValid: true,
  };
}

function normalizeTo24Hour(time: string): string {
  time = time.toLowerCase().trim();

  // Check if it has am/pm
  const isPm = time.includes('pm');
  const isAm = time.includes('am');
  const timeWithoutPeriod = time.replace(/\s*(am|pm)/i, '');

  const [hourStr, minStr] = timeWithoutPeriod.split(':');
  let hour = parseInt(hourStr, 10);
  const min = parseInt(minStr || '0', 10);

  if (isNaN(hour) || isNaN(min)) {
    throw new Error(`Invalid time: ${time}`);
  }

  if (min > 59) {
    throw new Error(`Invalid minutes: ${min}`);
  }

  // Convert to 24-hour format
  if (isPm && hour !== 12) {
    hour += 12;
  } else if (isAm && hour === 12) {
    hour = 0;
  }

  // If no am/pm specified, assume 24-hour format
  if (!isPm && !isAm && hour > 23) {
    throw new Error(`Invalid 24-hour time: ${time}`);
  }

  return `${hour.toString().padStart(2, '0')}:${min.toString().padStart(2, '0')}`;
}

async function logActivity(input: string): Promise<void> {
  try {
    // Parse input
    const parsed = parseInput(input);

    if (!parsed.isValid) {
      console.log('ERROR: ' + parsed.error);
      console.log();
      console.log('Usage: /log-activity "activity1, activity2 start_time-end_time"');
      console.log('Examples:');
      console.log('  /log-activity "physics 2:00pm-3:30pm"');
      console.log('  /log-activity "work, email 10:00-11:30"');
      console.log('  /log-activity "exercise 5:30pm-6:45pm"');
      return;
    }

    // Get config
    const baseDir = path.join(os.homedir(), 'nanoclaw-data', 'time-tracker');
    const configPath = path.join(baseDir, 'config.json');
    const config = readConfig(configPath);

    if (!config) {
      console.log('ERROR: Time tracker not configured');
      console.log('Run /setup-time-tracker first');
      return;
    }

    // Read logs
    const logs = readLogs(config.logsPath);
    if (!logs) {
      console.log('ERROR: Could not read logs');
      return;
    }

    // Create entry
    const today = getTodayDate();
    const entry = createEntry(
      today,
      parsed.startTime,
      parsed.endTime,
      parsed.activities,
      'chat'
    );

    // Add to logs
    logs.entries.push(entry);
    writeLogs(config.logsPath, logs);

    // Display confirmation
    console.log('✓ Activity logged!');
    console.log();
    console.log(`Date: ${entry.date}`);
    console.log(`Time: ${formatTime12Hour(entry.start_time)} - ${formatTime12Hour(entry.end_time)}`);
    console.log(`Duration: ${entry.duration_minutes} minutes`);
    console.log(`Activities: ${entry.activities.join(', ')}`);
    console.log();
    console.log(`Total time today: ${logs.statistics.total_hours.toFixed(1)} hours`);
  } catch (error) {
    console.log('ERROR: ' + (error instanceof Error ? error.message : String(error)));
  }
}

// Get input from command line or environment
const input = process.argv[2] || process.env.ACTIVITY_INPUT || '';

if (!input) {
  console.log('Usage: /log-activity "activity start_time-end_time"');
  console.log('Example: /log-activity "physics 2:00pm-3:30pm"');
  process.exit(1);
}

logActivity(input).catch((error) => {
  console.error('Fatal error:', error);
  process.exit(1);
});
