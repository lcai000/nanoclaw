#!/usr/bin/env node

/**
 * TIME SUMMARY SKILL
 *
 * View time tracking summaries
 * Usage: /time-summary [daily|weekly|monthly]
 *        /time-summary
 *
 * Shows:
 * - Time spent per activity
 * - Breakdown by category
 * - Goals progress
 * - Productivity insights
 */

import * as path from 'path';
import * as os from 'os';
import { readLogs, readGoals, readConfig, getTodayDate, formatTime12Hour } from './time-tracker-utils';

interface ActivitySummary {
  name: string;
  totalMinutes: number;
  totalHours: number;
  entryCount: number;
}

interface DaySummary {
  date: string;
  totalMinutes: number;
  totalHours: number;
  activities: ActivitySummary[];
}

function getDaySummary(
  date: string,
  entries: any[]
): DaySummary {
  const dayEntries = entries.filter((e) => e.date === date);

  const activityMap: { [key: string]: ActivitySummary } = {};

  dayEntries.forEach((entry) => {
    entry.activities.forEach((activity: string) => {
      if (!activityMap[activity]) {
        activityMap[activity] = {
          name: activity,
          totalMinutes: 0,
          totalHours: 0,
          entryCount: 0,
        };
      }
      activityMap[activity].totalMinutes += entry.duration_minutes;
      activityMap[activity].entryCount += 1;
    });
  });

  const activities = Object.values(activityMap);
  activities.forEach((a) => {
    a.totalHours = a.totalMinutes / 60;
  });

  const totalMinutes = dayEntries.reduce((sum, e) => sum + e.duration_minutes, 0);

  return {
    date,
    totalMinutes,
    totalHours: totalMinutes / 60,
    activities: activities.sort((a, b) => b.totalMinutes - a.totalMinutes),
  };
}

function getWeeklySummary(entries: any[]): any {
  const today = new Date();
  const startOfWeek = new Date(today);
  startOfWeek.setDate(today.getDate() - today.getDay());

  const weekEntries: DaySummary[] = [];
  for (let i = 0; i < 7; i++) {
    const date = new Date(startOfWeek);
    date.setDate(startOfWeek.getDate() + i);
    const dateStr = date.toISOString().split('T')[0];
    weekEntries.push(getDaySummary(dateStr, entries));
  }

  return {
    period: 'Weekly',
    startDate: weekEntries[0].date,
    endDate: weekEntries[6].date,
    days: weekEntries,
    totalMinutes: weekEntries.reduce((sum, d) => sum + d.totalMinutes, 0),
  };
}

function getMonthlySummary(entries: any[]): any {
  const today = new Date();
  const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
  const monthEnd = new Date(today.getFullYear(), today.getMonth() + 1, 0);

  const monthEntries: DaySummary[] = [];
  const current = new Date(monthStart);

  while (current <= monthEnd) {
    const dateStr = current.toISOString().split('T')[0];
    monthEntries.push(getDaySummary(dateStr, entries));
    current.setDate(current.getDate() + 1);
  }

  return {
    period: 'Monthly',
    month: today.toLocaleString('default', { month: 'long', year: 'numeric' }),
    days: monthEntries,
    totalMinutes: monthEntries.reduce((sum, d) => sum + d.totalMinutes, 0),
  };
}

function formatSummary(type: string, data: any): void {
  console.log('='.repeat(60));
  console.log(`${data.period || type.toUpperCase()} SUMMARY`);
  console.log('='.repeat(60));
  console.log();

  if (type === 'daily') {
    console.log(`Date: ${data.date}`);
    console.log(`Total Time: ${data.totalHours.toFixed(1)} hours (${data.totalMinutes} min)`);
    console.log();
    console.log('Activities:');
    data.activities.forEach((a: ActivitySummary) => {
      console.log(`  • ${a.name}: ${a.totalHours.toFixed(1)}h (${a.totalMinutes}m)`);
    });
  } else if (type === 'weekly') {
    console.log(`Week: ${data.startDate} to ${data.endDate}`);
    console.log(`Total Time: ${(data.totalMinutes / 60).toFixed(1)} hours`);
    console.log();
    console.log('Daily Breakdown:');
    data.days.forEach((day: DaySummary) => {
      const dayName = new Date(day.date + 'T00:00:00').toLocaleDateString('en-US', {
        weekday: 'short',
      });
      console.log(`  ${dayName} ${day.date}: ${day.totalHours.toFixed(1)}h`);
    });
  } else if (type === 'monthly') {
    console.log(`${data.month}`);
    console.log(`Total Time: ${(data.totalMinutes / 60).toFixed(1)} hours`);
    console.log();
    console.log('Daily Summary:');
    data.days.forEach((day: DaySummary) => {
      if (day.totalMinutes > 0) {
        console.log(`  ${day.date}: ${day.totalHours.toFixed(1)}h`);
      }
    });
  }

  console.log();
}

async function timeSummary(type: string = 'daily'): Promise<void> {
  try {
    const baseDir = path.join(os.homedir(), 'nanoclaw-data', 'time-tracker');
    const configPath = path.join(baseDir, 'config.json');
    const config = readConfig(configPath);

    if (!config) {
      console.log('ERROR: Time tracker not configured');
      console.log('Run /setup-time-tracker first');
      return;
    }

    const logs = readLogs(config.logsPath);
    if (!logs || logs.entries.length === 0) {
      console.log('No entries found');
      return;
    }

    let summary;

    switch (type.toLowerCase()) {
      case 'weekly':
        summary = getWeeklySummary(logs.entries);
        formatSummary('weekly', summary);
        break;

      case 'monthly':
        summary = getMonthlySummary(logs.entries);
        formatSummary('monthly', summary);
        break;

      case 'daily':
      default:
        const today = getTodayDate();
        summary = getDaySummary(today, logs.entries);
        formatSummary('daily', summary);
        break;
    }
  } catch (error) {
    console.log('ERROR: ' + (error instanceof Error ? error.message : String(error)));
  }
}

// Get input from command line or environment
const summaryType = process.argv[2] || process.env.SUMMARY_TYPE || 'daily';

timeSummary(summaryType).catch((error) => {
  console.error('Fatal error:', error);
  process.exit(1);
});
