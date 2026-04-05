# Time Tracker System - File Index

Quick navigation guide for all time tracker files and their purposes.

## 📍 Data Files (in `/workspace/extra/nanoclaw-data/time-tracker/`)

| File | Purpose | Edit? |
|------|---------|-------|
| `logs.json` | Main database of all time entries | ✅ Yes |
| `goals.json` | Goal definitions (Phase 2) | ✅ Yes |
| `times.docx` | Original exported data (backup) | ❌ Reference only |
| `README.md` | Full documentation & API | ✅ Reference |
| `GETTING_STARTED.md` | Quick start guide | ✅ Reference |

**Data Format:** JSON files with structured entries
**Backup:** Manually copy logs.json to preserve data
**Location:** Easy to access in nanoclaw-data folder

---

## 🎯 System Files (in `/workspace/group/time-tracker/`)

| File | Purpose | Type |
|------|---------|------|
| `CLAUDE.md` | Agent instructions for parsing & processing | Config |
| `state.md` | Settings, activity aliases, preferences | Config |
| `form.html` | Web form UI for logging | HTML/JS |
| `INDEX.md` | This file — navigation guide | Reference |
| `SETUP_TASKS.md` | Instructions for scheduling daily tasks | Reference |

**Agent:** CLAUDE.md tells Andy how to handle time logging
**Settings:** state.md contains activity aliases and system config
**Form:** form.html is a standalone file you can open in browser

---

## ⚙️ Task Setup Files (in `/workspace/group/time-tracker/`)

Auto-generated task definition files:

| File | Task | Schedule |
|------|------|----------|
| `task_daily-summary.json` | Generate daily summary | 9 PM daily |
| `task_daily-reminder.json` | Remind if no logs | 9:05 PM daily |
| `task_form-poller.json` | Import form submissions | Every 5 min |
| `setup_tasks.py` | Python script to generate tasks | Utility |

**Usage:** Reference these when setting up scheduled tasks
**Auto-generate:** Run `python3 setup_tasks.py` to recreate

---

## 📂 Directory Structure

```
/workspace/extra/nanoclaw-data/time-tracker/
├── logs.json                 ← Your main database
├── goals.json               ← Goals (Phase 2)
├── times.docx               ← Original backup
├── README.md                ← Full documentation
└── GETTING_STARTED.md       ← Quick start

/workspace/group/time-tracker/
├── CLAUDE.md                ← Agent instructions
├── state.md                 ← Settings & aliases
├── form.html                ← Web form
├── INDEX.md                 ← This file
├── SETUP_TASKS.md           ← Task setup guide
├── setup_tasks.py           ← Task generator script
├── task_daily-summary.json  ← Daily summary task
├── task_daily-reminder.json ← Daily reminder task
├── task_form-poller.json    ← Form poller task
├── incoming/                ← Form submissions (before import)
└── processed/               ← Form submissions (after import)
```

---

## 🔍 How to Find Things

### I want to...

**View my time entries**
→ Open `/workspace/extra/nanoclaw-data/time-tracker/logs.json` in text editor

**Edit an activity manually**
→ Open `logs.json`, find entry by date, edit, save

**Check time for a specific day**
→ Grep in `logs.json`: look for `"date": "2026-04-03"`

**Back up my data**
→ Copy entire `/workspace/extra/nanoclaw-data/time-tracker/` folder

**Add activity aliases**
→ Edit `state.md`, find `aliases` section, add your mappings

**Change daily summary time**
→ Edit `task_daily-summary.json`, change `schedule_value` (cron format)

**View recent form submissions**
→ Check `/workspace/group/time-tracker/processed/` for completed imports

**Understand how parsing works**
→ Read `CLAUDE.md` section "Core Functions > Parse Natural Language"

**Set up goals**
→ Edit `goals.json` with goal definitions, then test in chat

**Generate a report**
→ Ask: `@Andy generate a weekly report for this week`

---

## 📝 Quick Reference

### Logging (Try these)
```
@Andy log physics 2-3pm
@Andy log work project 9am-12pm
@Andy log 2 hours on studies
Open form.html and use web interface
```

### Daily Summaries
```
@Andy generate today's summary manually
```

### Management
```
@Andy show all logged entries
@Andy show entries for march
@Andy delete the last entry
```

---

## 🚀 Getting Started Checklist

- [ ] Review `GETTING_STARTED.md` for quick start
- [ ] Log your first entry: `@Andy log test 2-3pm`
- [ ] Open `form.html` and test web form
- [ ] Set up daily tasks: `@Andy schedule monitoring tasks`
- [ ] Check `logs.json` to verify entries saved
- [ ] Review your data snapshot in GETTING_STARTED.md
- [ ] Read `README.md` for advanced features
- [ ] Set up goals in Phase 2 when ready

---

## 📞 Need Help?

| Topic | File | Command |
|-------|------|---------|
| Quick start | GETTING_STARTED.md | `@Andy get started` |
| Full docs | README.md | `@Andy show time tracker help` |
| Task setup | SETUP_TASKS.md | `@Andy schedule tasks` |
| Data location | This INDEX | `@Andy where is my data` |
| Report generation | (ask Andy) | `@Andy generate report` |

---

## Version Info

- **System Version:** 1.0
- **Created:** April 3, 2026
- **Data Entries:** 53 imported
- **Total Time Logged:** 73.2 hours
- **Timezone:** America/Chicago
- **Format:** JSON (human-readable)

---

**Last Updated:** April 3, 2026 at 16:31 UTC
