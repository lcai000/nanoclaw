---
name: user-time-tracker
description: Time tracking system with productivity monitoring. Log activities, view summaries, set goals, and track progress. Triggers on "log activity", "time summary", "time view", "time goals", "setup time tracker".
---

# Time Tracker Skill System

AI-powered time tracking with automatic logging, summaries, and productivity insights.

## Quick Start

1. **Initialize the system**:
   ```bash
   /setup-time-tracker
   ```
   Creates `~/nanoclaw-data/time-tracker/` with logs.json, goals.json, config.json

2. **Log activities**:
   ```
   @Assistant log activity "physics 2-3pm"
   @Assistant log activity "work, email 10:00-11:30"
   ```

3. **View your time**:
   ```
   @Assistant time summary daily
   @Assistant time view today
   @Assistant time goals view
   ```

## Skills Available

| Skill | Usage | Description |
|-------|-------|-------------|
| `/setup-time-tracker` | None | Initialize time tracking system |
| `/log-activity` | `"activity start-end"` | Quick activity logging with natural language parsing |
| `/time-summary` | `[daily|weekly|monthly]` | View time summaries by period |
| `/time-view` | `[today|date]` | View all entries for specific date |
| `/time-goals` | `[view|add|delete]` | Manage short-term and long-term goals |

## Files

Core Skills:
- `time-tracker-utils.ts` - Shared utilities and type definitions
- `setup-time-tracker.ts` - System initialization
- `log-activity.ts` - Activity logging with time parsing
- `time-summary.ts` - Daily/weekly/monthly summaries
- `time-view.ts` - View entries by date
- `time-goals.ts` - Goal management (short-term and long-term)

Optional API + Web:
- `api-server.ts` - REST API server for form syncing
- `form.html` - Web-based activity logging interface
- `package.json` - Dependencies (Express, TypeScript)
- `tsconfig.json` - TypeScript configuration

Documentation:
- `SKILL.md` - This file
- `QUICKSTART.md` - 5-minute setup guide
- `CLAUDE-SKILLS.md` - Detailed skill usage guide
- `API-SETUP.md` - REST API and web form setup

## Data Storage

**Important:** Personal data is stored **OUTSIDE** the NanoClaw codebase:

`~/nanoclaw-data/time-tracker/`

| File | Contents |
|------|----------|
| `logs.json` | Your time entries (date, time, activities, duration) |
| `goals.json` | Your short-term and long-term goals |
| `config.json` | Configuration (paths, timezone) |

### Why Outside nanoclaw-workspace?

- ✅ **Personal data** - Keeps your logs separate from code
- ✅ **Safe updates** - Won't be affected if you update NanoClaw
- ✅ **Easy backup** - Back up `~/nanoclaw-data/` independently
- ✅ **Portable** - You can share code, but keep data private
- ✅ **Clean codebase** - nanoclaw-workspace stays focused on code only

## No Installation Required

Unlike some skills, time-tracker:
- ✅ Needs **NO** modifications to core NanoClaw files
- ✅ Needs **NO** container or Docker setup
- ✅ Needs **NO** MCP tool registration
- ✅ Works **ZERO-CONFIG** - just run `/setup-time-tracker`

## Setup Process

```
User runs: /setup-time-tracker
         ↓
Interactive setup creates ~/nanoclaw-data/time-tracker/
         ↓
logs.json, goals.json, config.json created
         ↓
Ready to use: /log-activity, /time-view, /time-summary, /time-goals
```

## Usage Examples

### Log an Activity

```
You: @Assistant log activity "physics 2-3pm"

Andy: ✓ Activity logged!

Date: 2026-04-05
Time: 2:00 PM - 3:00 PM
Duration: 60 minutes
Activities: physics

Total time today: 5.5 hours
```

### View Today's Entries

```
You: @Assistant time view today

Andy: ENTRIES FOR 2026-04-05
================================================
11:00 AM - 12:50 PM: physics (1h 50m)
12:50 PM - 2:00 PM: eat, outside (1h 10m)
2:05 PM - 4:00 PM: physics (1h 55m)
4:00 PM - 4:40 PM: setup nanoclaw (40m)
4:40 PM - 6:00 PM: work (1h 20m)
6:00 PM - 7:00 PM: eat (1h)

Total: 8h 25m
```

### Get Daily Summary

```
You: @Assistant time summary daily

Andy: DAILY SUMMARY
================================================
Date: 2026-04-05
Total Time: 8.5 hours (510 min)

Activities:
  • physics: 5.2h (312m)
  • work: 1.3h (78m)
  • eat, outside: 2.0h (120m)
```

### Manage Goals

```
You: @Assistant time goals view

Andy: SHORT-TERM GOALS (0-3 months)
================================================
1. Master React
   Target: 10 hours/week
   Deadline: 2026-07-04
   Progress: 24/10 hours this week (240%)
   Status: active

2. Exercise regularly
   Target: 5 hours/week
   Deadline: 2026-06-30
   Progress: 3.2/5 hours this week (64%)
   Status: active
```

## Optional: Web Form + REST API

For a web-based interface with automatic syncing:

```bash
# 1. Install dependencies
cd ~/nanoclaw-workspace/examples/time-tracker-api
npm install

# 2. Build
npm run build

# 3. Start API server
npm start
# Server runs on http://localhost:3001

# 4. Open form in browser
open ~/nanoclaw-workspace/examples/time-tracker-api/form.html
```

The web form automatically:
- POSTs entries to the API
- The API writes to logs.json
- Skills read the updated logs.json
- Everything stays in sync!

### Auto-Start API on Boot

See `API-SETUP.md` for launchd configuration to auto-start the API server.

## Architecture

```
NanoClaw Chat
   ↓
/setup-time-tracker (initialize)
/log-activity "X time-time" (add entry)
/time-view today (view entries)
/time-summary daily (view summary)
/time-goals view (view goals)
   ↓
Read/Write: ~/nanoclaw-data/time-tracker/logs.json
   ↓
Optional Web Form + API Server (for form-based logging)
```

## No Integration Needed

Unlike x-integration or other complex skills:

- **No changes to core NanoClaw** - Works independently
- **No Docker/Container setup** - Pure Node.js scripts
- **No MCP tool registration** - Uses CLI scripts directly
- **No authentication** - Works locally with your files
- **No external APIs** - All local file-based

Just copy to `.claude/skills/time-tracker/` and run `/setup-time-tracker`!

## Documentation

For more details, see:

- **QUICKSTART.md** - 5-minute quick start guide
- **CLAUDE-SKILLS.md** - Complete skill reference and examples
- **API-SETUP.md** - REST API and web form setup (optional)

## Troubleshooting

### "Time tracker not configured"
Run `/setup-time-tracker` first

### Natural language parsing issues
Use format: `"activity start_time-end_time"`
- ✅ `"physics 2-3pm"`
- ✅ `"work, email 10:00-11:30"`
- ✅ `"exercise 5:30pm-6:15pm"`

### API server won't start
See API-SETUP.md Troubleshooting section

### Date/Timezone issues
Update timezone in `~/nanoclaw-data/time-tracker/config.json`:
```json
{
  "timezone": "America/Chicago"
}
```

## Support

All documentation in this skill folder:
- Questions about setup? → QUICKSTART.md
- Questions about usage? → CLAUDE-SKILLS.md
- Questions about API? → API-SETUP.md
- Questions about structure? → This SKILL.md

## Contributing

This skill is ready to contribute back to the main NanoClaw repository. The implementation is modular and requires no core changes.
