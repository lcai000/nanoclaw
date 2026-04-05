# Time Tracker - Getting Started Guide

Welcome! Your time tracking system is ready to use. Here's how to get started:

## 1. Quick Test

### Log Your First New Entry

**Via Chat:**
Send: `@Andy log test activity 2-3pm`

You should see a confirmation like:
```
✓ Logged: test activity (2:00 PM - 3:00 PM, 1h)
Total today: 8h 35m across 5 activities
```

**Via Web Form:**
1. Open `/workspace/group/time-tracker/form.html` in your browser
2. Fill in date, time, and activity
3. Click "Log Activity"
4. Entry appears in logs.json immediately

### Check Your Data

Open `logs.json` in this folder. You should see your new entry added to the entries array.

## 2. Set Up Daily Monitoring

You have 53 entries already imported. Now activate daily monitoring:

**Option A: Simple Command**
In chat, tell me:
```
@Andy schedule the daily monitoring tasks
```

**Option B: Manual Setup**
See `SETUP_TASKS.md` for detailed instructions to create each task.

**Option C: Inspect Task Files**
Task definitions are saved in `/workspace/group/time-tracker/`:
- `task_daily-summary.json` — 📊 Summary at 9 PM
- `task_daily-reminder.json` — ⏰ Reminder if no logs
- `task_form-poller.json` — Form submission checker

## 3. What to Expect

### Daily Summary (9 PM)
You'll receive:
```
📊 **Today's Time Log** (Apr 3)

• Physics: 5h 15m
• Walk/Gym: 1h 30m
• Car/Eat: 1h 35m
• Other: 45m
---
**Total Logged**: 9h 25m
```

### Logging Reminder (9:05 PM)
Only if you haven't logged in 12+ hours:
```
⏰ No activity logged in the last 12 hours.
Quick log: @Andy log physics 2-3pm
```

### Form Submissions
Every 5 minutes, new form entries are automatically imported to logs.json.

## 4. Supported Formats

You can use any of these to log time:

### Chat Examples
```
@Andy log physics 2-3pm
@Andy log walk gym 4:20-5:50
@Andy log 2 hours on studying
@Andy log physics 11:00-12:50 yesterday
@Andy log work 9:30am-11:00am march 15
```

### Time Format
- 24-hour: `14:30`, `11:00-12:50`
- 12-hour: `2pm`, `2-3 pm`
- Duration: `2 hours`, `1.5 hours`

### Activities
- Single: `physics`
- Multiple: `walk, gym, eat`
- Phrases: `english project`, `dc app`, `math homework`

## 5. Data Organization

Everything is in `/workspace/extra/nanoclaw-data/time-tracker/`:

- **logs.json** — All time entries (you can edit manually)
- **goals.json** — Goals (Phase 2)
- **README.md** — Full documentation
- **times.docx** — Original exported data (kept for reference)

You can:
- ✅ Back up logs.json anytime
- ✅ Edit entries manually
- ✅ Version control with git
- ✅ Share or analyze with other tools

## 6. Next Steps

### Phase 2: Define Goals
Once you're logging regularly, set goals:
```
@Andy set goal: physics 15 hours per week
@Andy set goal: exercise 5 hours per week
```

Then I'll alert you daily if you're falling behind.

### Generate Reports
```
@Andy show weekly summary
@Andy show time breakdown for march
@Andy analyze my productivity patterns
```

### Customize Aliases
In `/workspace/group/time-tracker/state.md`, add activity aliases:
```
"study": "physics",
"workout": "exercise",
"coding": "development"
```

## 7. Troubleshooting

**Form not saving?**
- Check browser allows LocalStorage
- Verify `/workspace/group/time-tracker/incoming/` folder exists

**Daily summary not appearing?**
- Check time zone settings (should be America/Chicago)
- Verify logs.json has entries for today
- Tasks need to be scheduled (see Setup Tasks)

**Can't parse my input?**
- Use clearer format: `physics 2-3pm` instead of `doing physics for 1 hour`
- Try the web form if chat parsing is ambiguous

**Parser error?**
- Make sure end time > start time
- Check time format is valid (HH:MM or H:MM)

## 8. Key Files

Core system files:
- `/workspace/extra/nanoclaw-data/time-tracker/logs.json` — Your main database
- `/workspace/group/time-tracker/form.html` — Web form
- `/workspace/group/time-tracker/CLAUDE.md` — Agent instructions
- `/workspace/group/time-tracker/state.md` — Settings

## 9. Tips for Success

✓ Log entries as soon as you finish an activity (while it's fresh)
✓ Use consistent activity names (or add aliases)
✓ Check your daily summary each evening
✓ Review weekly trends (I can generate reports)
✓ Adjust goals based on reality (not all weeks are equal)

## 10. Need Help?

- Check the full `README.md` for detailed documentation
- Review `CLAUDE.md` for technical details
- See `SETUP_TASKS.md` for task scheduling help
- Ask Andy: `@Andy help with time tracking`

---

**You're ready to go!** Start logging: `@Andy log physics 2-3pm` 🚀
