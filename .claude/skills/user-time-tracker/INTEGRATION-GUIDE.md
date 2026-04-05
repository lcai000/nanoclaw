# Time Tracker Skills - Integration Guide

Complete step-by-step guide to integrating the time tracker skill system into your NanoClaw fork.

## Prerequisites

- Node.js 14+ installed
- TypeScript compiler: `npm install -g typescript`
- Your nanoclaw-workspace fork on your Mac
- Basic familiarity with git and npm

## Step 1: Copy Skill Files

Copy all skill files to your nanoclaw repository:

```bash
cd ~/nanoclaw-workspace

# Create the examples/time-tracker-api directory
mkdir -p examples/time-tracker-api

# Copy TypeScript files
cp ~/nanoclaw-data/time-tracker/time-tracker-utils.ts examples/time-tracker-api/
cp ~/nanoclaw-data/time-tracker/setup-time-tracker.ts examples/time-tracker-api/
cp ~/nanoclaw-data/time-tracker/log-activity.ts examples/time-tracker-api/
cp ~/nanoclaw-data/time-tracker/time-summary.ts examples/time-tracker-api/
cp ~/nanoclaw-data/time-tracker/time-view.ts examples/time-tracker-api/
cp ~/nanoclaw-data/time-tracker/time-goals.ts examples/time-tracker-api/

# Copy documentation
cp ~/nanoclaw-data/time-tracker/CLAUDE-SKILLS.md examples/time-tracker-api/
cp ~/nanoclaw-data/time-tracker/INTEGRATION-GUIDE.md examples/time-tracker-api/
```

## Step 2: Create Configuration Files

Create a `package.json` for the skills:

```bash
cat > examples/time-tracker-api/package.json << 'EOF'
{
  "name": "nanoclaw-time-tracker-skills",
  "version": "1.0.0",
  "description": "Time tracking skills for NanoClaw",
  "main": "dist/index.js",
  "scripts": {
    "build": "tsc",
    "watch": "tsc -w",
    "test": "node dist/log-activity.js 'test 2-3pm'"
  },
  "keywords": ["nanoclaw", "time-tracking", "productivity"],
  "author": "",
  "license": "MIT",
  "devDependencies": {
    "typescript": "^5.0.0",
    "@types/node": "^18.0.0"
  }
}
EOF
```

Create a `tsconfig.json`:

```bash
cat > examples/time-tracker-api/tsconfig.json << 'EOF'
{
  "compilerOptions": {
    "target": "ES2020",
    "module": "commonjs",
    "lib": ["ES2020"],
    "outDir": "./dist",
    "rootDir": "./",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true,
    "declaration": true,
    "declarationMap": true,
    "sourceMap": true
  },
  "include": ["*.ts"],
  "exclude": ["node_modules", "dist"]
}
EOF
```

## Step 3: Build the Skills

```bash
cd examples/time-tracker-api

# Install dependencies
npm install

# Build TypeScript to JavaScript
npm run build

# Verify build succeeded
ls dist/
# Should show:
# time-tracker-utils.js
# setup-time-tracker.js
# log-activity.js
# time-summary.js
# time-view.js
# time-goals.js
```

## Step 4: Create Skill Registration File

Create a `.claude/skills.json` file in your NanoClaw workspace to register the skills:

```bash
mkdir -p ~/.claude

cat > ~/.claude/skills.json << 'EOF'
{
  "skills": {
    "time-tracker": {
      "enabled": true,
      "commands": {
        "setup-time-tracker": {
          "handler": "examples/time-tracker-api/dist/setup-time-tracker.js",
          "description": "Initialize the time tracking system",
          "category": "productivity",
          "interactive": true
        },
        "log-activity": {
          "handler": "examples/time-tracker-api/dist/log-activity.js",
          "description": "Log a time entry",
          "category": "productivity",
          "args": ["activity"]
        },
        "time-summary": {
          "handler": "examples/time-tracker-api/dist/time-summary.js",
          "description": "View time tracking summaries",
          "category": "productivity",
          "args": ["period"]
        },
        "time-view": {
          "handler": "examples/time-tracker-api/dist/time-view.js",
          "description": "View entries for a specific date",
          "category": "productivity",
          "args": ["date"]
        },
        "time-goals": {
          "handler": "examples/time-tracker-api/dist/time-goals.js",
          "description": "Manage time tracking goals",
          "category": "productivity",
          "args": ["action"]
        }
      }
    }
  }
}
EOF
```

## Step 5: Add to NanoClaw Skill Registry

If NanoClaw uses a central skill registry (check `nanoclaw.config.json` or similar):

```bash
# Open the main nanoclaw config
nano nanoclaw.config.json

# Add under skills section:
{
  "skills": {
    "time-tracker": {
      "enabled": true,
      "path": "examples/time-tracker-api/dist",
      "commands": ["setup-time-tracker", "log-activity", "time-summary", "time-view", "time-goals"]
    }
  }
}
```

## Step 6: Create a .gitignore Entry

Ensure personal data is not committed:

```bash
# Add to .gitignore
cat >> .gitignore << 'EOF'

# Time tracker personal data
nanoclaw-data/
~/nanoclaw-data/time-tracker/logs.json
~/nanoclaw-data/time-tracker/goals.json
~/nanoclaw-data/time-tracker/config.json

# Examples should not include live data
examples/time-tracker-api/logs.json
examples/time-tracker-api/goals.json
examples/time-tracker-api/config.json
EOF
```

## Step 7: Test the Skills

Test each skill in isolation:

```bash
# Test setup
node examples/time-tracker-api/dist/setup-time-tracker.js

# Test logging
node examples/time-tracker-api/dist/log-activity.js "physics 2:00pm-3:30pm"

# Test summary
node examples/time-tracker-api/dist/time-summary.js daily

# Test viewing
node examples/time-tracker-api/dist/time-view.js today

# Test goals
node examples/time-tracker-api/dist/time-goals.js view
```

## Step 8: Integrate with NanoClaw Chat

To make skills callable from chat with `/command` syntax, NanoClaw needs to route them. This typically involves:

1. **Creating a Skill Handler** in NanoClaw core (if not already present)

```typescript
// In nanoclaw/src/skills/handler.ts
export async function handleSkillCommand(skillName: string, args: string[]): Promise<string> {
  const skillPath = `examples/time-tracker-api/dist/${skillName}.js`;

  return new Promise((resolve, reject) => {
    const proc = spawn('node', [skillPath, ...args]);
    let output = '';

    proc.stdout.on('data', (data) => {
      output += data.toString();
    });

    proc.on('close', (code) => {
      if (code === 0) {
        resolve(output);
      } else {
        reject(new Error(`Skill failed: ${output}`));
      }
    });
  });
}
```

2. **Register in Message Handler** (where NanoClaw processes chat messages)

```typescript
// In nanoclaw/src/chat-handler.ts
if (message.text.startsWith('/')) {
  const [command, ...args] = message.text.substring(1).split(' ');
  const result = await handleSkillCommand(command, args);
  return result;
}
```

3. **Add to Skill Registry**

```typescript
// nanoclaw/src/skills/registry.ts
export const skillRegistry = {
  'setup-time-tracker': true,
  'log-activity': true,
  'time-summary': true,
  'time-view': true,
  'time-goals': true,
};
```

## Step 9: Set Up Environment Variables

Create a `.env.example` file for users:

```bash
cat > examples/time-tracker-api/.env.example << 'EOF'
# Time Tracker Configuration
TIME_TRACKER_BASE_DIR=~/nanoclaw-data/time-tracker
TIME_TRACKER_TIMEZONE=America/Chicago
TIME_TRACKER_AUTO_SUMMARY=true
EOF
```

## Step 10: Create README

Create a README for the skills:

```bash
cat > examples/time-tracker-api/README.md << 'EOF'
# NanoClaw Time Tracker Skills

Complete time tracking system for NanoClaw with productivity management, goal tracking, and AI insights.

## Quick Start

```bash
# Install dependencies
npm install

# Build
npm run build

# Test a skill
node dist/setup-time-tracker.js
```

## Skills Available

- `/setup-time-tracker` - Initialize the system
- `/log-activity` - Log time entries
- `/time-summary` - View summaries
- `/time-view` - View entries for dates
- `/time-goals` - Manage goals

## Integration

See INTEGRATION-GUIDE.md for detailed setup instructions.

## License

MIT
EOF
```

## Step 11: Commit to Git

```bash
cd ~/nanoclaw-workspace

git add examples/time-tracker-api/
git add .gitignore
git commit -m "feat: Add time tracker skill system for NanoClaw"

git log --oneline | head -5
# Should show your new commit
```

## Step 12: Test with NanoClaw

1. Start NanoClaw as usual
2. Try a command in any chat that triggers the skills:
   ```
   /setup-time-tracker
   ```
3. Follow the interactive prompts
4. Once set up, log an activity:
   ```
   /log-activity "studying 2:00pm-3:30pm"
   ```
5. View your time:
   ```
   /time-view today
   ```

## Troubleshooting

### "Command not found"

Make sure NanoClaw is configured to recognize the `/` prefix. Check that the skill handler is properly integrated.

### "Cannot find module"

Ensure you've run `npm install` and `npm run build` in the `examples/time-tracker-api/` directory.

### TimeZone issues

Edit `~/.nanoclaw-data/time-tracker/config.json` and set:
```json
{
  "timezone": "Your/TimeZone"
}
```

### File permissions

If you get permission errors:
```bash
chmod +x examples/time-tracker-api/dist/*.js
```

## Contributing Back to NanoClaw

If you improve the skills:

1. Make changes in your fork
2. Test thoroughly
3. Create a PR to the main nanoclaw repo
4. Include documentation updates

## Next Steps

- [ ] Test all skills thoroughly
- [ ] Set up daily reminders with `/schedule "remind me to log"`
- [ ] Add goals via `/time-goals add "your goal"`
- [ ] Enable AI analysis with `/time-check`
- [ ] Share with other NanoClaw users!

## Support

See CLAUDE-SKILLS.md for detailed usage documentation.
EOF
```

## Final Verification Checklist

- [ ] All TypeScript files copied
- [ ] `package.json` and `tsconfig.json` created
- [ ] `npm install` completed
- [ ] `npm run build` succeeds
- [ ] All `.js` files exist in `dist/` folder
- [ ] Skills registered in NanoClaw config
- [ ] `.gitignore` updated
- [ ] Committed to git
- [ ] Tested at least one skill
- [ ] Documentation complete

## Next: API Server Setup (Optional)

If you want the REST API server version as well:
```bash
# Build the Express API
cd examples/time-tracker-api
npm run build:api

# Start the server (if included)
npm run start:api
# Server runs on http://localhost:3000
```

See the separate `API-SETUP.md` for REST API configuration.

## Questions?

Check:
1. CLAUDE-SKILLS.md - Usage documentation
2. Specific skill files - Implementation details
3. Your NanoClaw documentation - Integration details
