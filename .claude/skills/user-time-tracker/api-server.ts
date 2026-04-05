import express, { Request, Response } from 'express';
import cors from 'cors';
import * as path from 'path';
import * as os from 'os';
import {
  readLogs,
  writeLogs,
  readConfig,
  createEntry,
  getTodayDate,
  TimeEntry,
} from './time-tracker-utils';

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Base directory for time tracker data
const BASE_DIR = path.join(os.homedir(), 'nanoclaw-data', 'time-tracker');
const CONFIG_PATH = path.join(BASE_DIR, 'config.json');

// Helper to get config and logs
function getLogsPath(): string {
  const config = readConfig(CONFIG_PATH);
  if (!config) {
    throw new Error('Time tracker not configured. Run /setup-time-tracker first.');
  }
  return config.logsPath;
}

// Health check
app.get('/health', (req: Request, res: Response) => {
  try {
    const config = readConfig(CONFIG_PATH);
    if (!config) {
      return res.status(503).json({ status: 'unconfigured', message: 'Run /setup-time-tracker first' });
    }
    const logs = readLogs(config.logsPath);
    res.json({
      status: 'ok',
      baseDir: BASE_DIR,
      entriesCount: logs?.entries.length || 0,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
});

// GET /entries - Get all entries or filter by date/activity
app.get('/entries', (req: Request, res: Response) => {
  try {
    const logsPath = getLogsPath();
    const logs = readLogs(logsPath);

    if (!logs) {
      return res.status(404).json({ error: 'No logs found' });
    }

    let entries = logs.entries;

    // Filter by date if provided
    if (req.query.date) {
      entries = entries.filter((e) => e.date === req.query.date);
    }

    // Filter by activity if provided
    if (req.query.activity) {
      const activityLower = (req.query.activity as string).toLowerCase();
      entries = entries.filter((e) =>
        e.activities.some((a) => a.toLowerCase().includes(activityLower))
      );
    }

    res.json({
      count: entries.length,
      entries: entries.sort((a, b) => b.date.localeCompare(a.date)),
    });
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
});

// GET /entries/:date - Get entries for specific date
app.get('/entries/:date', (req: Request, res: Response) => {
  try {
    const logsPath = getLogsPath();
    const logs = readLogs(logsPath);

    if (!logs) {
      return res.status(404).json({ error: 'No logs found' });
    }

    const dateEntries = logs.entries.filter((e) => e.date === req.params.date);

    res.json({
      date: req.params.date,
      count: dateEntries.length,
      entries: dateEntries.sort((a, b) => a.start_time.localeCompare(b.start_time)),
      totalMinutes: dateEntries.reduce((sum, e) => sum + e.duration_minutes, 0),
    });
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
});

// POST /entries - Add new entry
app.post('/entries', (req: Request, res: Response) => {
  try {
    const { date, start_time, end_time, activities } = req.body;

    if (!date || !start_time || !end_time || !activities) {
      return res.status(400).json({
        error: 'Missing required fields: date, start_time, end_time, activities',
      });
    }

    const logsPath = getLogsPath();
    const logs = readLogs(logsPath);

    if (!logs) {
      return res.status(404).json({ error: 'Logs not found' });
    }

    // Create new entry
    const entry = createEntry(date, start_time, end_time, activities, 'chat');

    // Add to logs
    logs.entries.push(entry);
    writeLogs(logsPath, logs);

    res.status(201).json({
      message: 'Entry created',
      entry,
      totalEntries: logs.entries.length,
    });
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
});

// PUT /entries/:id - Update entry
app.put('/entries/:id', (req: Request, res: Response) => {
  try {
    const { start_time, end_time, activities } = req.body;

    const logsPath = getLogsPath();
    const logs = readLogs(logsPath);

    if (!logs) {
      return res.status(404).json({ error: 'Logs not found' });
    }

    // Find entry
    const entryIndex = logs.entries.findIndex((e) => e.id === req.params.id);

    if (entryIndex === -1) {
      return res.status(404).json({ error: 'Entry not found' });
    }

    // Update fields
    if (start_time) logs.entries[entryIndex].start_time = start_time;
    if (end_time) logs.entries[entryIndex].end_time = end_time;
    if (activities) logs.entries[entryIndex].activities = activities;

    // Recalculate duration if times changed
    if (start_time || end_time) {
      const entry = logs.entries[entryIndex];
      const startH = parseInt(entry.start_time.split(':')[0]);
      const startM = parseInt(entry.start_time.split(':')[1]);
      const endH = parseInt(entry.end_time.split(':')[0]);
      const endM = parseInt(entry.end_time.split(':')[1]);
      entry.duration_minutes = (endH * 60 + endM) - (startH * 60 + startM);
    }

    writeLogs(logsPath, logs);

    res.json({
      message: 'Entry updated',
      entry: logs.entries[entryIndex],
    });
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
});

// DELETE /entries/:id - Delete entry
app.delete('/entries/:id', (req: Request, res: Response) => {
  try {
    const logsPath = getLogsPath();
    const logs = readLogs(logsPath);

    if (!logs) {
      return res.status(404).json({ error: 'Logs not found' });
    }

    const entryIndex = logs.entries.findIndex((e) => e.id === req.params.id);

    if (entryIndex === -1) {
      return res.status(404).json({ error: 'Entry not found' });
    }

    const deleted = logs.entries.splice(entryIndex, 1)[0];
    writeLogs(logsPath, logs);

    res.json({
      message: 'Entry deleted',
      entry: deleted,
      totalEntries: logs.entries.length,
    });
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
});

// GET /summary/:period - Get summary for period
app.get('/summary/:period', (req: Request, res: Response) => {
  try {
    const logsPath = getLogsPath();
    const logs = readLogs(logsPath);

    if (!logs) {
      return res.status(404).json({ error: 'No logs found' });
    }

    const period = req.params.period.toLowerCase();
    let filteredEntries = logs.entries;

    if (period === 'today') {
      const today = getTodayDate();
      filteredEntries = logs.entries.filter((e) => e.date === today);
    } else if (period === 'weekly') {
      const today = new Date();
      const weekStart = new Date(today);
      weekStart.setDate(today.getDate() - today.getDay());

      filteredEntries = logs.entries.filter((e) => {
        const entryDate = new Date(e.date);
        return entryDate >= weekStart && entryDate <= today;
      });
    } else if (period === 'monthly') {
      const today = new Date();
      const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);

      filteredEntries = logs.entries.filter((e) => {
        const entryDate = new Date(e.date);
        return entryDate >= monthStart && entryDate <= today;
      });
    }

    // Group by activity
    const activityMap: { [key: string]: { minutes: number; count: number } } = {};
    filteredEntries.forEach((e) => {
      e.activities.forEach((activity) => {
        if (!activityMap[activity]) {
          activityMap[activity] = { minutes: 0, count: 0 };
        }
        activityMap[activity].minutes += e.duration_minutes;
        activityMap[activity].count += 1;
      });
    });

    const totalMinutes = filteredEntries.reduce((sum, e) => sum + e.duration_minutes, 0);

    res.json({
      period,
      totalMinutes,
      totalHours: (totalMinutes / 60).toFixed(2),
      entryCount: filteredEntries.length,
      byActivity: activityMap,
    });
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
});

// GET /stats - Get overall statistics
app.get('/stats', (req: Request, res: Response) => {
  try {
    const logsPath = getLogsPath();
    const logs = readLogs(logsPath);

    if (!logs) {
      return res.status(404).json({ error: 'No logs found' });
    }

    res.json({
      totalEntries: logs.entries.length,
      totalMinutes: logs.statistics.total_minutes,
      totalHours: logs.statistics.total_hours.toFixed(2),
      dateRange: {
        earliest: logs.entries.length > 0 ? logs.entries[0].date : null,
        latest:
          logs.entries.length > 0
            ? logs.entries[logs.entries.length - 1].date
            : null,
      },
      lastUpdated: logs.last_updated,
    });
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
});

// Error handling middleware
app.use((err: any, req: Request, res: Response) => {
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
});

// Start server
const server = app.listen(PORT, () => {
  console.log(`Time Tracker API running on http://localhost:${PORT}`);
  console.log(`
Routes:
  GET /health - Health check
  GET /entries - Get all entries
  GET /entries?date=2026-04-04 - Filter by date
  GET /entries/:date - Get entries for date
  POST /entries - Create entry
  PUT /entries/:id - Update entry
  DELETE /entries/:id - Delete entry
  GET /summary/:period - Get summary (today/weekly/monthly)
  GET /stats - Overall statistics
  `);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully');
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});
