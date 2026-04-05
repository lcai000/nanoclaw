# Time Tracker System

A personal time tracking system with AI monitoring, daily summaries, and goal tracking.

## Quick Start

### 1. Log an Activity

**Via Chat:**
```
@Andy log physics 2-3pm
@Andy log walk gym 4:20-5:50
@Andy log physics 2 hours
```

**Via Web Form:**
Open `/workspace/group/time-tracker/form.html` in your browser to fill out and submit entries.

### 2. View Your Data

All your logged activities are stored in `logs.json` in this directory. You can:
- Open it in any text editor to view entries
- Back it up or version control it
- Edit entries manually if needed

### 3. Daily Monitoring

Every day at 9 PM, you'll get:
- **📊 Daily Summary**: Total time spent on each activity
- **⏰ Reminder**: Alert if you haven't logged anything in 12+ hours
- **⚠️ Goal Alert** (once goals are defined): Alert if you're falling behind

## Supported Time Formats

The chat parser understands these formats:

- `11:00-12:50` — specific times (24-hour format)
- `2-3pm` or `2-3 pm` — 12-hour format with AM/PM
- `2 hours` — duration from current time
- `11:00-12:50 today` — explicit date
- `11:00-12:50 yesterday` — previous day
- `11:00-12:50 4-3-26` — specific date (M-D-YY or YYYY-MM-DD)

## Activity Format

- **Single activity**: `physics`
- **Multiple activities**: `physics, walk, gym`
- **Phrases**: `car, eat, outside` (any comma-separated text)

## Data Format

### logs.json Structure

```json
{
  "entries": [
    {
      "id": "unique-id",
      "date": "2026-04-03",
      "start_time": "11:00",
      "end_time": "12:50",
      "duration_minutes": 110,
      "activities": ["physics"],
      "input": "@Andy log physics 11:00-12:50",
      "created_at": "2026-04-03T11:00:00Z",
      "source": "chat"  // or "form"
    }
  ],
  "last_updated": "2026-04-03T12:50:00Z"
}
```

## Web Form Features

- **Date picker**: Select any date
- **Time inputs**: Use 24-hour format (14:30)
- **Activity field**: Comma-separated activities
- **Recent entries**: View your last 5 logged activities
- **LocalStorage**: Form remembers recent entries locally
- **Validation**: Checks for valid times and data

To use the form:
1. Open `/workspace/group/time-tracker/form.html` in your web browser
2. Fill in the date, time period, and activities
3. Click "Log Activity"
4. The entry is saved to logs.json automatically

## Activity Aliases

Common variations are automatically mapped to canonical forms:

- `study`, `learn` → `physics`
- `walk`, `exercise`, `gym` → `walk` or `gym`
- `eat`, `eating` → `eat`
- `drive`, `car` → `car`
- `type`, `typing` → `type`
- `break`, `rest`, `nothing` → `nothing`

See `state.md` for the full list and how to add more.

## Goals (Phase 2)

Once you define your goals:
```
@Andy set goal: physics 15 hours per week
```

You'll get daily alerts if you're falling behind. Goals are stored in `goals.json`.

## System Files

- **logs.json** — Your time entries (main database)
- **goals.json** — Goal definitions (Phase 2)
- **state.md** — System settings and activity aliases
- **form.html** — Web form for logging

## Troubleshooting

**"Invalid time format"**: Make sure to use HH:MM or HH:MM PM format
**Form not saving**: Check browser's LocalStorage is enabled
**Missing daily summary**: Tasks run at 9 PM Chicago time; check timezone settings
**Parser errors**: Try the web form if natural language isn't working

## Tips

- Log entries as soon as possible while activities are fresh
- Use consistent activity names (or add aliases to state.md)
- Check `logs.json` occasionally to review your patterns
- Once goals are set, review alerts daily for accountability

## Agent Monitoring

Andy monitors your time logs and:
- ✅ Reminds you daily if you stop logging
- ✅ Shows daily summaries of time spent
- ✅ Alerts if you're falling behind on goals
- ✅ Can generate weekly/monthly reports
- ✅ Helps identify time patterns and productivity trends
