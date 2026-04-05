# Time Tracker REST API Setup

Complete setup guide for running the Time Tracker API server that syncs the web form with logs.json.

## What the API Does

**Problem:** The form saves to browser localStorage (temporary memory), but the CLI skills read from logs.json (file). They're not synced!

**Solution:** The REST API server:
- ✅ Receives entries from the form
- ✅ Writes directly to logs.json
- ✅ Skills read from the same file
- ✅ Everything stays in sync
- ✅ No manual export needed

## Quick Start

### 1. Install Dependencies

```bash
cd ~/nanoclaw-data/time-tracker
npm install
```

### 2. Build the API

```bash
npm run build
```

This compiles `api-server.ts` to JavaScript.

### 3. Start the API

```bash
npm start
# or
npm run start:api
```

You should see:
```
Time Tracker API running on http://localhost:3000
```

### 4. Test It

```bash
# Health check
curl http://localhost:3000/health

# Get all entries
curl http://localhost:3000/entries

# Get entries for a date
curl http://localhost:3000/entries/2026-04-04
```

### 5. Use the Form

Open `form.html` in your browser:
- Log an activity
- It automatically POSTs to the API
- The API writes to logs.json
- Skills can now read it!

## API Endpoints

### GET /health
Health check and configuration status.

```bash
curl http://localhost:3000/health
```

Response:
```json
{
  "status": "ok",
  "baseDir": "/Users/lcai/nanoclaw-data/time-tracker",
  "entriesCount": 431,
  "timestamp": "2026-04-05T02:30:00.000Z"
}
```

### GET /entries
Get all entries, optionally filtered.

```bash
# Get all entries
curl http://localhost:3000/entries

# Filter by date
curl "http://localhost:3000/entries?date=2026-04-04"

# Filter by activity
curl "http://localhost:3000/entries?activity=physics"
```

Response:
```json
{
  "count": 6,
  "entries": [
    {
      "id": "20260404-001",
      "date": "2026-04-04",
      "start_time": "11:00",
      "end_time": "12:50",
      "duration_minutes": 110,
      "activities": ["physics"],
      "source": "chat"
    }
  ]
}
```

### GET /entries/:date
Get entries for specific date.

```bash
curl http://localhost:3000/entries/2026-04-04
```

Response:
```json
{
  "date": "2026-04-04",
  "count": 6,
  "entries": [...],
  "totalMinutes": 510
}
```

### POST /entries
Create new entry.

```bash
curl -X POST http://localhost:3000/entries \
  -H "Content-Type: application/json" \
  -d '{
    "date": "2026-04-04",
    "start_time": "14:00",
    "end_time": "15:30",
    "activities": ["physics", "study"]
  }'
```

Response:
```json
{
  "message": "Entry created",
  "entry": {...},
  "totalEntries": 432
}
```

### PUT /entries/:id
Update an entry.

```bash
curl -X PUT http://localhost:3000/entries/20260404-001 \
  -H "Content-Type: application/json" \
  -d '{
    "end_time": "13:00",
    "activities": ["physics", "review"]
  }'
```

### DELETE /entries/:id
Delete an entry.

```bash
curl -X DELETE http://localhost:3000/entries/20260404-001
```

### GET /summary/:period
Get summary for time period.

```bash
# Today's summary
curl http://localhost:3000/summary/today

# This week
curl http://localhost:3000/summary/weekly

# This month
curl http://localhost:3000/summary/monthly
```

Response:
```json
{
  "period": "today",
  "totalMinutes": 510,
  "totalHours": "8.5",
  "entryCount": 6,
  "byActivity": {
    "physics": { "minutes": 310, "count": 3 },
    "eat, outside": { "minutes": 130, "count": 2 },
    "work": { "minutes": 70, "count": 1 }
  }
}
```

### GET /stats
Overall statistics.

```bash
curl http://localhost:3000/stats
```

Response:
```json
{
  "totalEntries": 431,
  "totalMinutes": 25885,
  "totalHours": "431.42",
  "dateRange": {
    "earliest": "2025-11-07",
    "latest": "2026-04-05"
  },
  "lastUpdated": "2026-04-05T02:30:00.000Z"
}
```

## Setup as Background Service (macOS)

To run the API automatically when your Mac starts:

### 1. Create LaunchAgent Configuration

```bash
cat > ~/Library/LaunchAgents/com.nanoclaw.time-tracker-api.plist << 'EOF'
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
    <key>Label</key>
    <string>com.nanoclaw.time-tracker-api</string>

    <key>Program</key>
    <string>/usr/local/bin/node</string>

    <key>ProgramArguments</key>
    <array>
        <string>/usr/local/bin/node</string>
        <string>/Users/lcai/nanoclaw-data/time-tracker/dist/api-server.js</string>
    </array>

    <key>WorkingDirectory</key>
    <string>/Users/lcai/nanoclaw-data/time-tracker</string>

    <key>StandardOutPath</key>
    <string>/var/log/time-tracker-api.log</string>

    <key>StandardErrorPath</key>
    <string>/var/log/time-tracker-api-error.log</string>

    <key>KeepAlive</key>
    <true/>

    <key>RunAtLoad</key>
    <true/>

    <key>UserName</key>
    <string>lcai</string>

    <key>EnvironmentVariables</key>
    <dict>
        <key>PORT</key>
        <string>3000</string>
        <key>PATH</key>
        <string>/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin</string>
    </dict>
</dict>
</plist>
EOF
```

### 2. Load the Service

```bash
launchctl load ~/Library/LaunchAgents/com.nanoclaw.time-tracker-api.plist
```

### 3. Verify It's Running

```bash
launchctl list | grep time-tracker-api
ps aux | grep api-server
curl http://localhost:3000/health
```

### 4. Logs

```bash
# View output logs
tail -f /var/log/time-tracker-api.log

# View error logs
tail -f /var/log/time-tracker-api-error.log
```

### 5. Stop the Service

```bash
launchctl unload ~/Library/LaunchAgents/com.nanoclaw.time-tracker-api.plist
```

### 6. Restart After Changes

```bash
launchctl unload ~/Library/LaunchAgents/com.nanoclaw.time-tracker-api.plist
# Make changes...
npm run build
launchctl load ~/Library/LaunchAgents/com.nanoclaw.time-tracker-api.plist
```

## Integration with Form

The `form.html` automatically:
1. Tries to POST entries to the API
2. Falls back to localStorage if API is unavailable
3. Shows status: "Loaded from API" or "API unavailable, using local storage"

**For form entries to be saved to logs.json:**
- The API must be running (`npm start`)
- The form will POST to `http://localhost:3000/entries`
- The API writes to logs.json automatically

**Without the API:**
- Entries save to browser localStorage only
- You must manually click "Export to logs.json" to sync
- Skills won't see the new entries until you export

## Integration with Skills

The skills (`/log-activity`, `/time-view`, etc.) read from logs.json:
- Form entries → API → logs.json ← Skills read
- Everything stays in sync automatically!

## Troubleshooting

### "Port 3000 already in use"

Another process is using the port:
```bash
# Find what's using port 3000
lsof -i :3000

# Kill it
kill -9 <PID>

# Or use a different port
PORT=3001 npm start
```

### "Cannot find module 'express'"

The dependencies aren't installed:
```bash
cd ~/nanoclaw-data/time-tracker
npm install
npm run build
npm start
```

### "Time tracker not configured"

You need to run setup first:
```bash
node ~/nanoclaw-data/time-tracker/dist/setup-time-tracker.js
# or
/setup-time-tracker  # in NanoClaw chat
```

### API Server Crashes on Startup

Check the logs:
```bash
tail -f /var/log/time-tracker-api-error.log
```

Make sure:
- Node.js is installed: `node -v`
- Dependencies are installed: `npm install`
- TypeScript is compiled: `npm run build`
- logs.json exists and is readable
- config.json points to correct paths

### Form Not Connecting to API

Check browser console (F12 → Console):
- Should see "Loaded from API" or fallback message
- If API errors, check that API server is running
- Try: `curl http://localhost:3000/health`

## Performance

The API is lightweight:
- ~10MB RAM when idle
- <1ms response time for most requests
- Suitable for personal use (single user, 1000s of entries)

## Next Steps

1. Start the API: `npm start`
2. Open `form.html` in browser
3. Log an activity
4. Run a skill to verify sync: `/time-view today`
5. Set up launchd service for auto-start

## Architecture

```
form.html (browser)
   ↓ POST /entries
api-server.js (Node.js)
   ↓ writeLogs()
logs.json ← shared file
   ↑ readLogs()
Skills (/log-activity, /time-view, etc)
```

Both form and skills read/write to the same `logs.json` file, kept in sync by the API!
