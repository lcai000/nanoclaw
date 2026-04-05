import * as fs from 'fs';
import * as path from 'path';

// Types
export interface TimeEntry {
  id: string;
  date: string; // YYYY-MM-DD
  start_time: string; // HH:MM (24-hour)
  end_time: string;
  duration_minutes: number;
  activities: string[];
  source: 'manual' | 'import' | 'chat';
}

export interface LogsFile {
  version: string;
  last_updated: string;
  total_entries: number;
  statistics: {
    total_minutes: number;
    total_hours: number;
  };
  entries: TimeEntry[];
}

export interface GoalsFile {
  shortTerm: Goal[];
  longTerm: Goal[];
  last_updated: string;
}

export interface Goal {
  id: string;
  title: string;
  description: string;
  category: string; // e.g., "health", "learning", "work"
  target: string; // e.g., "10 hours/week"
  deadline: string; // YYYY-MM-DD
  status: 'active' | 'completed' | 'paused';
}

export interface TimeTrackerConfig {
  logsPath: string;
  goalsPath: string;
  configPath: string;
  timezone: string;
  created_at: string;
}

// Helper Functions
export function ensureDirectory(dirPath: string): void {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
}

export function getConfigPath(baseDir: string): string {
  return path.join(baseDir, 'config.json');
}

export function getLogsPath(baseDir: string): string {
  return path.join(baseDir, 'logs.json');
}

export function getGoalsPath(baseDir: string): string {
  return path.join(baseDir, 'goals.json');
}

export function readConfig(configPath: string): TimeTrackerConfig | null {
  try {
    if (fs.existsSync(configPath)) {
      const content = fs.readFileSync(configPath, 'utf-8');
      return JSON.parse(content);
    }
  } catch (error) {
    console.error('Error reading config:', error);
  }
  return null;
}

export function writeConfig(configPath: string, config: TimeTrackerConfig): void {
  fs.writeFileSync(configPath, JSON.stringify(config, null, 2));
}

export function readLogs(logsPath: string): LogsFile | null {
  try {
    if (fs.existsSync(logsPath)) {
      const content = fs.readFileSync(logsPath, 'utf-8');
      return JSON.parse(content);
    }
  } catch (error) {
    console.error('Error reading logs:', error);
  }
  return null;
}

export function writeLogs(logsPath: string, logs: LogsFile): void {
  logs.last_updated = new Date().toISOString();
  logs.total_entries = logs.entries.length;
  logs.statistics = {
    total_minutes: logs.entries.reduce((sum, e) => sum + e.duration_minutes, 0),
    total_hours: logs.entries.reduce((sum, e) => sum + e.duration_minutes, 0) / 60,
  };
  fs.writeFileSync(logsPath, JSON.stringify(logs, null, 2));
}

export function readGoals(goalsPath: string): GoalsFile | null {
  try {
    if (fs.existsSync(goalsPath)) {
      const content = fs.readFileSync(goalsPath, 'utf-8');
      return JSON.parse(content);
    }
  } catch (error) {
    console.error('Error reading goals:', error);
  }
  return null;
}

export function writeGoals(goalsPath: string, goals: GoalsFile): void {
  goals.last_updated = new Date().toISOString();
  fs.writeFileSync(goalsPath, JSON.stringify(goals, null, 2));
}

// Entry creation and management
export function createEntry(
  date: string,
  startTime: string,
  endTime: string,
  activities: string[],
  source: 'manual' | 'import' | 'chat' = 'chat'
): TimeEntry {
  const durationMinutes = calculateDuration(startTime, endTime);
  const id = `${date.replace(/-/g, '')}-${Date.now()}`;

  return {
    id,
    date,
    start_time: startTime,
    end_time: endTime,
    duration_minutes: durationMinutes,
    activities,
    source,
  };
}

export function calculateDuration(startTime: string, endTime: string): number {
  const [startH, startM] = startTime.split(':').map(Number);
  const [endH, endM] = endTime.split(':').map(Number);
  const startMinutes = startH * 60 + startM;
  const endMinutes = endH * 60 + endM;
  return endMinutes - startMinutes;
}

export function formatTime12Hour(time24: string): string {
  const [h, m] = time24.split(':').map(Number);
  const period = h >= 12 ? 'PM' : 'AM';
  const hour = h > 12 ? h - 12 : h === 0 ? 12 : h;
  return `${hour}:${m.toString().padStart(2, '0')} ${period}`;
}

export function getTodayDate(): string {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getBaseDir(): string {
  // Time tracker stores data OUTSIDE nanoclaw-workspace
  // in ~/nanoclaw-data/ to keep personal data separate from codebase
  return path.join(os.homedir(), 'nanoclaw-data', 'time-tracker');
}

// Schema definitions
export const LOGS_SCHEMA: LogsFile = {
  version: '1.0',
  last_updated: new Date().toISOString(),
  total_entries: 0,
  statistics: {
    total_minutes: 0,
    total_hours: 0,
  },
  entries: [],
};

export const GOALS_SCHEMA: GoalsFile = {
  shortTerm: [],
  longTerm: [],
  last_updated: new Date().toISOString(),
};

export const CONFIG_SCHEMA: TimeTrackerConfig = {
  logsPath: '',
  goalsPath: '',
  configPath: '',
  timezone: 'America/Chicago',
  created_at: new Date().toISOString(),
};
