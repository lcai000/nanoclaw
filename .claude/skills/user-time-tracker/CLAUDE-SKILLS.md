# Time Tracker Skills for NanoClaw

Complete skill system for time tracking and productivity management in NanoClaw.

## Overview

The time tracker system provides AI-powered time management through a suite of NanoClaw skills:

- **`/setup-time-tracker`** - Initialize the system (one-time setup)
- **`/log-activity`** - Quick time entry logging
- **`/time-summary`** - View summaries (daily/weekly/monthly)
- **`/time-view`** - View entries for specific dates
- **`/time-goals`** - Manage short-term and long-term goals
- **`/time-check`** - Check productivity against goals
- **`/time-analysis`** - AI analysis of time patterns

## Installation

### 1. Copy Files to NanoClaw

```bash
# In your nanoclaw-workspace fork
cp -r time-tracker-skills/ examples/

# Or copy individual files to skills/
cp time-tracker-utils.ts nanoclaw/skills/
cp setup-time-tracker.ts nanoclaw/skills/
cp log-activity.ts nanoclaw/skills/
cp time-summary.ts nanoclaw/skills/
cp time-view.ts nanoclaw/skills/
cp time-goals.ts nanoclaw/skills/
```

### 2. Register Skills in NanoClaw

Add to your nanoclaw configuration (typically in `.claude/settings.json` or `nanoclaw.config.json`):

```json
{
  "skills": {
    "setup-time-tracker": {
      "enabled": true,
      "trigger": "/setup-time-tracker",
      "description": "Initialize time tracker system"
    },
    "log-activity": {
      "enabled": true,
      "trigger": "/log-activity",
      "description": "Log a time entry",
      "args": ["activity_description"]
    },
    "time-summary": {
      "enabled": true,
      "trigger": "/time-summary",
      "description": "View time summaries",
      "args": ["period"]
    },
    "time-view": {
      "enabled": true,
      "trigger": "/time-view",
      "description": "View entries for a date",
      "args": ["date"]
    },
    "time-goals": {
      "enabled": true,
      "trigger": "/time-goals",
      "description": "Manage goals",
      "args": ["action"]
    }
  }
}
```

### 3. Compile TypeScript

```bash
# Compile all skills
tsc time-tracker-utils.ts
tsc setup-time-tracker.ts
tsc log-activity.ts
tsc time-summary.ts
tsc time-view.ts
tsc time-goals.ts

# Or use a build script
npm run build:skills
```

## Usage

### `/setup-time-tracker`

**First-time initialization. Run this once!**

```
User: /setup-time-tracker

Andy: TIME TRACKER SETUP
======================================================
Step 1: Storage Location
Default: ~/nanoclaw-data/time-tracker
Using: ~/nanoclaw-data/time-tracker

Step 2: Creating directories...
✓ Directories ready

Step 3: Creating configuration...
✓ Config file created

Step 4: Creating logs.json...
✓ Created ~/nanoclaw-data/time-tracker/logs.json

Step 5: Creating goals.json...
✓ Created ~/nanoclaw-data/time-tracker/goals.json

SETUP COMPLETE!
Configuration Summary:
  Timezone: America/Chicago
  Logs: ~/nanoclaw-data/time-tracker/logs.json
  Goals: ~/nanoclaw-data/time-tracker/goals.json
  Config: ~/nanoclaw-data/time-tracker/config.json

EXAMPLE LOG ENTRY
{
  "id": "20260404-001",
  "date": "2026-04-04",
  "start_time": "14:00",
  "end_time": "15:30",
  "duration_minutes": 90,
  "activities": ["physics", "study"],
  "source": "chat"
}

NEXT STEPS
1. Use /log-activity to start logging time:
   /log-activity "physics 2:00pm-3:30pm"

2. View your logs anytime:
   /time-view [today|date]

3. Get daily summaries:
   /time-summary [daily|weekly|monthly]

4. Set and manage goals:
   /time-goals [add|view|update]

All files are stored at:
  ~/nanoclaw-data/time-tracker/
```

### `/log-activity "activity start-end"`

**Log a time entry quickly in chat.**

Supported formats:
- `"physics 2:00pm-3:30pm"` - 12-hour format with am/pm
- `"physics 14:00-15:30"` - 24-hour format
- `"work, email 10:00-11:30"` - Multiple activities
- `"exercise 5:30pm-6:15pm"` - With minutes

Examples:

```
User: /log-activity "physics 2:00pm-3:30pm"
Andy: ✓ Activity logged!

Date: 2026-04-04
Time: 2:00 PM - 3:30 PM
Duration: 90 minutes
Activities: physics

Total time today: 8.5 hours

User: /log-activity "work, meetings 10:00-11:30"
Andy: ✓ Activity logged!

Date: 2026-04-04
Time: 10:00 AM - 11:30 AM
Duration: 90 minutes
Activities: work, meetings

Total time today: 10 hours
```

### `/time-summary [daily|weekly|monthly]`

**View time tracking summaries.**

```
User: /time-summary daily
Andy: DAILY SUMMARY
======================================================
Date: 2026-04-04
Total Time: 8.5 hours (510 min)

Activities:
  • physics: 5.2h (312m)
  • work: 2.1h (126m)
  • eat, outside: 1.2h (72m)

User: /time-summary weekly
Andy: WEEKLY SUMMARY
======================================================
Week: 2026-03-31 to 2026-04-06
Total Time: 52.3 hours

Daily Breakdown:
  Mon 2026-03-31: 7.8h
  Tue 2026-04-01: 8.2h
  Wed 2026-04-02: 8.1h
  Thu 2026-04-03: 8.5h
  Fri 2026-04-04: 7.9h
  Sat 2026-04-05: 3.2h
  Sun 2026-04-06: 0.6h

User: /time-summary monthly
Andy: MONTHLY SUMMARY
======================================================
April 2026
Total Time: 156.8 hours

Daily Summary:
  2026-04-01: 8.2h
  2026-04-02: 8.1h
  2026-04-03: 8.5h
  2026-04-04: 7.9h
  ...
```

### `/time-view [today|date]`

**View entries for a specific date.**

```
User: /time-view today
Andy: ENTRIES FOR 2026-04-04
======================================================
11:00 AM - 12:50 PM: physics (1h 50m)
12:50 PM - 2:00 PM: eat, outside (1h 10m)
2:05 PM - 4:00 PM: physics (1h 55m)
4:00 PM - 4:40 PM: setup nanoclaw time management system (40m)
4:40 PM - 6:00 PM: chronomind work (1h 20m)
6:00 PM - 7:00 PM: eat, outside (1h 0m)

Total: 8h 25m

User: /time-view 2026-04-01
Andy: ENTRIES FOR 2026-04-01
======================================================
9:00 AM - 10:30 AM: studying (1h 30m)
10:30 AM - 12:00 PM: work (1h 30m)
...
```

### `/time-goals [add|view|update]`

**Manage goals.**

```
User: /time-goals add
Andy: Let's add a goal!

What's your goal?
> Master React framework

Is this short-term (0-3 months) or long-term (6-12 months)?
> short-term

Target weekly hours?
> 10 hours/week

Deadline (YYYY-MM-DD)?
> 2026-07-04

✓ Goal added!
Goal: Master React framework
Target: 10 hours/week
Deadline: July 4, 2026
Status: active

User: /time-goals view
Andy: SHORT-TERM GOALS
======================================================
1. Master React framework
   Target: 10 hours/week
   Deadline: 2026-07-04
   Progress: 24/10 hours this week (240%)
   Status: active

2. Exercise regularly
   Target: 5 hours/week
   Deadline: 2026-06-30
   Progress: 3.2/5 hours this week (64%)
   Status: active

LONG-TERM GOALS
======================================================
1. Learn machine learning
   Target: 20 hours/month
   Deadline: 2026-12-31
   Progress: 45/20 hours this month (225%)
   Status: active
```

### `/time-check`

**Check productivity against goals.**

```
User: /time-check
Andy: PRODUCTIVITY CHECK
======================================================
Today: 2026-04-04

SHORT-TERM GOALS STATUS
======================================================
Master React framework
  Target: 10 hours/week
  Week progress: 24/10 hours (240%) ✓ EXCEEDING

Exercise regularly
  Target: 5 hours/week
  Week progress: 3.2/5 hours (64%) ⏳ On track

RECOMMENDATIONS
======================================================
• You're exceeding your React goal - great work!
• Exercise progress is on track, keep it up
• Time allocation is well-balanced

INSIGHTS
======================================================
• Most productive: 2:00 PM - 5:00 PM
• Average daily hours: 8.3h
• Longest streak: 6 days (last week)
```

### `/time-analysis`

**AI analysis of time patterns and recommendations.**

```
User: /time-analysis
Andy: TIME ANALYSIS & INSIGHTS
======================================================

PRODUCTIVITY PATTERNS
======================================================
• Most active: Tuesday-Thursday (8.5h/day average)
• Least active: Weekends (3.2h/day average)
• Peak hours: 2-5 PM (consistent)
• Energy dip: 1-2 PM (suggest lunch/break)

ACTIVITY BREAKDOWN
======================================================
Top activities this month:
1. Physics study: 42% of time (65.5h)
2. Work/Meetings: 28% of time (43.8h)
3. Exercise: 12% of time (18.7h)
4. Other: 18% of time (28.1h)

GOAL PROGRESS
======================================================
• Learning goals: ON TRACK (97% achieved)
• Fitness goals: BEHIND (64% of target)
• Work goals: EXCEEDING (156% of target)

RECOMMENDATIONS
======================================================
1. Increase exercise time - currently 1.4h behind weekly target
2. Block calendar for consistent workout times (e.g., 6-7 PM)
3. Your peak productivity is 2-5 PM - schedule deep work then
4. Consider 10-15 min break during 1-2 PM energy dip
5. You're doing great overall - maintain current momentum!
```

## Data Structure

### logs.json

```json
{
  "version": "1.0",
  "last_updated": "2026-04-04T20:30:00.000Z",
  "total_entries": 431,
  "statistics": {
    "total_minutes": 25980,
    "total_hours": 433
  },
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

### goals.json

```json
{
  "shortTerm": [
    {
      "id": "goal-1",
      "title": "Master React",
      "description": "Learn React hooks, state management, etc.",
      "category": "learning",
      "target": "10 hours/week",
      "deadline": "2026-07-04",
      "status": "active"
    }
  ],
  "longTerm": [
    {
      "id": "goal-2",
      "title": "Learn Machine Learning",
      "description": "Study ML fundamentals and implement projects",
      "category": "learning",
      "target": "20 hours/month",
      "deadline": "2026-12-31",
      "status": "active"
    }
  ],
  "last_updated": "2026-04-04T20:30:00.000Z"
}
```

### config.json

```json
{
  "logsPath": "~/nanoclaw-data/time-tracker/logs.json",
  "goalsPath": "~/nanoclaw-data/time-tracker/goals.json",
  "configPath": "~/nanoclaw-data/time-tracker/config.json",
  "timezone": "America/Chicago",
  "created_at": "2026-04-03T16:30:00.000Z"
}
```

## Integration with Other NanoClaw Features

### With Reminders

```
User: /schedule-reminder "10am" "Log your morning activities with /log-activity"
Andy: ✓ Daily reminder set for 10:00 AM to log activities
```

### With Memory

```
User: Remember: I want to learn React and exercise more
Andy: Saved to memory. Should I add these as goals to your time tracker?
User: Yes
Andy: Goals added:
  - Learn React: 10 hours/week
  - Exercise more: 5 hours/week
```

### With Chat Context

The system can understand natural language:

```
User: I just finished studying physics for an hour and a half
Andy: Got it! Logging:
  Activity: physics
  Duration: 1h 30m
  Time: 3:00 PM - 4:30 PM

Should I log this? (Yes/No)
User: Yes
Andy: ✓ Logged! Total today: 8.5 hours
```

## Troubleshooting

### "Time tracker not configured"

Run `/setup-time-tracker` to initialize the system.

### "Could not parse time range"

Use format: `"activity start-end"`

Valid examples:
- `"physics 2:00pm-3:30pm"`
- `"work 10:00-11:30"`
- `"exercise 5:30pm-6:15pm"`

### Files not found

Check that logs.json exists at:
```
~/nanoclaw-data/time-tracker/logs.json
```

If missing, run `/setup-time-tracker` again.

### Time zone issues

Edit `config.json` to change timezone:
```json
{
  "timezone": "America/New_York"
}
```

## Contributing

To contribute improvements back to the nanoclaw project:

1. Improve the skill code
2. Add new features (e.g., habit tracking, focus sessions)
3. Enhance AI analysis capabilities
4. Submit PR to the main nanoclaw repository

## License

Same as nanoclaw project (typically MIT)
