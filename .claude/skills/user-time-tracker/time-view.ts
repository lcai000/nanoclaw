#!/usr/bin/env node

/**
 * TIME VIEW SKILL
 *
 * View time entries for specific dates
 * Usage: /time-view [today|date]
 *        /time-view 2026-04-04
 *        /time-view
 */

import * as path from 'path';
import * as os from 'os';
import { readLogs, readConfig, getTodayDate, formatTime12Hour } from './time-tracker-utils';

interface ViewOptions {
  date: string;
  isValid: boolean;
  error?: string;
}

function parseDate(input: string): ViewOptions {
  if (!input || input.toLowerCase() === 'today') {
    return {
      date: getTodayDate(),
      isValid: true,
    };
  }

  // Check if it's YYYY-MM-DD format
  if (/^\d{4}-\d{2}-\d{2}$/.test(input)) {
    return {
      date: input,
      isValid: true,
    };
  }

  // Try to parse as MM/DD or MM-DD
  const mmddMatch = input.match(/^(\d{1,2})[/-](\d{1,2})$/);
  if (mmddMatch) {
    const month = parseInt(mmddMatch[1], 10);
    const day = parseInt(mmddMatch[2], 10);

    if (month < 1 || month > 12 || day < 1 || day > 31) {
      return {
        date: '',
        isValid: false,
        error: 'Invalid month/day',
      };
    }

    const today = new Date();
    const year = today.getFullYear();
    const dateObj = new Date(year, month - 1, day);

    if (dateObj > today) {
      // If future date, it might be from last year
      dateObj.setFullYear(year - 1);
    }

    const dateStr = dateObj.toISOString().split('T')[0];
    return {
      date: dateStr,
      isValid: true,
    };
  }

  return {
    date: '',
    isValid: false,
    error: `Invalid date format: "${input}". Use "today", "YYYY-MM-DD", or "MM/DD"`,
  };
}

async function timeView(dateInput: string = ''): Promise<void> {
  try {
    const options = parseDate(dateInput);

    if (!options.isValid) {
      console.log('ERROR: ' + options.error);
      console.log();
      console.log('Usage: /time-view [today|date]');
      console.log('Examples:');
      console.log('  /time-view today');
      console.log('  /time-view 2026-04-04');
      console.log('  /time-view 04/04');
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

    // Filter entries for the date
    const dayEntries = logs.entries.filter((e) => e.date === options.date);

    // Display results
    console.log(`ENTRIES FOR ${options.date}`);
    console.log('='.repeat(60));
    console.log();

    if (dayEntries.length === 0) {
      console.log('No entries found for this date');
      console.log();
      return;
    }

    // Sort by start time
    dayEntries.sort(
      (a, b) =>
        a.start_time.localeCompare(b.start_time)
    );

    let totalMinutes = 0;

    dayEntries.forEach((entry) => {
      const startTime = formatTime12Hour(entry.start_time);
      const endTime = formatTime12Hour(entry.end_time);
      const hours = Math.floor(entry.duration_minutes / 60);
      const minutes = entry.duration_minutes % 60;

      let duration = '';
      if (hours > 0 && minutes > 0) {
        duration = `${hours}h ${minutes}m`;
      } else if (hours > 0) {
        duration = `${hours}h`;
      } else {
        duration = `${minutes}m`;
      }

      console.log(`${startTime} - ${endTime}: ${entry.activities.join(', ')} (${duration})`);
      totalMinutes += entry.duration_minutes;
    });

    console.log();
    const totalHours = totalMinutes / 60;
    const hours = Math.floor(totalHours);
    const minutes = totalMinutes % 60;

    if (hours > 0 && minutes > 0) {
      console.log(`Total: ${hours}h ${minutes}m`);
    } else if (hours > 0) {
      console.log(`Total: ${hours}h`);
    } else {
      console.log(`Total: ${minutes}m`);
    }

    console.log();
  } catch (error) {
    console.log('ERROR: ' + (error instanceof Error ? error.message : String(error)));
  }
}

// Get input from command line or environment
const dateInput = process.argv[2] || process.env.DATE_INPUT || '';

timeView(dateInput).catch((error) => {
  console.error('Fatal error:', error);
  process.exit(1);
});
