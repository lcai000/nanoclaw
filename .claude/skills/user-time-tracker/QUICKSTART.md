# Time Tracker Skills - Quick Start

Get your time tracker skills running in 5 minutes.

## 1. Copy Files (1 min)

```bash
cd ~/nanoclaw-workspace
mkdir -p examples/time-tracker-api

# Copy all files from ~/nanoclaw-data/time-tracker/
cp ~/nanoclaw-data/time-tracker/{time-tracker-utils,setup-time-tracker,log-activity,time-summary,time-view,time-goals,CLAUDE-SKILLS}.ts examples/time-tracker-api/
cp ~/nanoclaw-data/time-tracker/INTEGRATION-GUIDE.md examples/time-tracker-api/
```

## 2. Build (2 min)

```bash
cd examples/time-tracker-api

# Create package.json
npm init -y

# Install TypeScript
npm install typescript @types/node --save-dev

# Create tsconfig.json (copy from INTEGRATION-GUIDE.md)

# Build
npm run build
```

## 3. Verify (1 min)

```bash
# Check that dist/ folder exists with all .js files
ls dist/

# Test a skill
node dist/setup-time-tracker.js
```

## 4. Register in NanoClaw (1 min)

Add to your NanoClaw config:
```json
{
  "skills": {
    "setup-time-tracker": "examples/time-tracker-api/dist/setup-time-tracker.js",
    "log-activity": "examples/time-tracker-api/dist/log-activity.js",
    "time-summary": "examples/time-tracker-api/dist/time-summary.js",
    "time-view": "examples/time-tracker-api/dist/time-view.js",
    "time-goals": "examples/time-tracker-api/dist/time-goals.js"
  }
}
```

## 5. Use in Chat (1 min)

```
User: /setup-time-tracker
Andy: Initializing time tracker...
[Sets up ~/nanoclaw-data/time-tracker/logs.json and goals.json]

User: /log-activity "physics 2:00pm-3:30pm"
Andy: ✓ Activity logged!

User: /time-summary today
Andy: [Shows today's breakdown]

User: /time-view today
Andy: [Shows all entries for today]
```

## That's It!

You now have:
- ✓ 6 skills for time tracking
- ✓ Automatic data storage
- ✓ JSON-based, easy to access
- ✓ Natural language parsing
- ✓ Goal management
- ✓ Ready to contribute to nanoclaw

## Files Reference

| File | Purpose |
|------|---------|
| time-tracker-utils.ts | Shared code & schemas |
| setup-time-tracker.ts | Initialize system |
| log-activity.ts | Log time entries |
| time-summary.ts | View summaries |
| time-view.ts | View by date |
| time-goals.ts | Manage goals |

## Commands Reference

| Command | Usage |
|---------|-------|
| /setup-time-tracker | Initialize (one time) |
| /log-activity "activity H:MMam/pm-H:MMam/pm" | Log entry |
| /time-summary [daily\|weekly\|monthly] | View summary |
| /time-view [today\|YYYY-MM-DD] | View entries |
| /time-goals [view\|add\|delete] | Manage goals |

## Troubleshooting

**"Cannot find module"**
```bash
cd examples/time-tracker-api
npm install
npm run build
```

**"Command not found in NanoClaw"**
- Make sure skills are registered in NanoClaw config
- Restart NanoClaw after registration

**"Time tracker not configured"**
- Run /setup-time-tracker first

## Full Documentation

- **CLAUDE-SKILLS.md** - Complete usage guide
- **INTEGRATION-GUIDE.md** - Detailed setup steps
- **time-tracker-utils.ts** - Type definitions

## Next: Push to Your Fork

```bash
cd ~/nanoclaw-workspace
git add examples/time-tracker-api/
git commit -m "feat: Add time tracker skill system"
git push
```

Ready to contribute back to nanoclaw!
