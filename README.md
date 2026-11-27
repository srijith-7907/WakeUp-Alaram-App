# WakeUp! – The Alarm You Can't Ignore

> **"Wake up your brain before you wake up your body."**

WakeUp! is a full-featured, interactive web-based alarm clock built with React, Vite, Tailwind CSS, and the Web Audio API. Unlike conventional alarms that allow effortless snoozing or one-tap dismissal, WakeUp! locks the interface behind a dynamically generated cognitive challenge across **Mathematics**, **English**, and **Logical Reasoning**—requiring genuine mental focus before the alarm stops ringing.

---

## Project Objective

Students and professionals often turn off traditional alarms half-asleep and oversleep important morning schedules. WakeUp! solves this problem by:

1. Removing conventional **Snooze** and **Quick Dismiss** controls.
2. Generating fresh, unambiguous mental challenges locally with zero external API keys.
3. Adapting challenge difficulty and format if the user repeatedly answers incorrectly.
4. Enforcing configurable timeout safety limits, streak tracking, and honest browser reliability guardrails.

---

## Key Features

- **Live Dashboard**: Real-time local digital clock, current date, motivational quote, prominent next-alarm countdown, missed-alarm recovery alerts, and quick alarm management.
- **Flexible Alarm Creation & Management**:
  - 12-hour (AM/PM) or 24-hour time input
  - Repeat modes: Once, Every day, Weekdays, Weekends, or Custom days of the week
  - Custom alarm labels, 5 synthesized Web Audio tones with live preview, adjustable volume (10%–100%), category selection, base difficulty, and max ringing duration (`60s`, `90s`, `120s`, `180s`)
  - Full edit, enable/disable toggle, delete, and immediate **Test Now** functionality
- **Dynamic Question Generation Engine** (100% local JavaScript):
  - **Mathematics**: Addition, subtraction, exact integer division, multiplication, percentages, fractions, multi-step expressions, and missing-number problems across Easy, Medium, and Hard tiers.
  - **English**: Synonyms, antonyms, correct spelling, fill-in-the-blanks, grammar, word meanings, and sentence correction in both multiple-choice and typed-answer formats.
  - **Logical Reasoning**: Number sequences, alphabet sequences, letter-value coding puzzles, odd-one-out puzzles, and logical deductions.
- **Adaptive Difficulty System**: Tracks consecutive wrong attempts (1st miss retries at the same difficulty, 2nd miss loads a fresh question, 3rd miss steps up difficulty or switches format, repeated misses adapt without becoming unsolvable) and resets on success.
- **Full-Screen Active Alarm Overlay**:
  - Blocks normal navigation, Escape-key dismissal, and backdrop clicks
  - Continuous synthesized audio playback + unmute fallback
  - Timestamp-based countdown progress bar & optional on-screen numeric keypad
  - Celebratory **MISSION ACCOMPLISHED!** summary with solve time and attempt count
- **Timeout Safety & Guarded Emergency Override**:
  - Automatically stops audio at the configured max duration and records a **Timed-Out Alarm** (without counting it as a successful wake-up) with a **Try Again** option.
  - Optional Emergency Override in Settings protected by a two-step `OVERRIDE` confirmation modal.
- **Wake-Up Statistics**: Tracks total alarms scheduled, successful wake-ups, timed-out alarms, missed alarms, average solve time, average incorrect attempts, current streak, longest streak, outcome breakdown chart, solve-time trend chart, and activity log.
- **Settings & Persistence**: All alarms, preferences, statistics, triggered occurrence keys, and active alarm sessions persist in `localStorage`.

---

## Technology Stack

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| Frontend UI | React (`19.1.0`) | Component-based state & interface rendering |
| Language | JavaScript (ES Modules) | Application logic and question generation |
| Styling | Tailwind CSS (`4.1.7`) + `@tailwindcss/vite` | Dark navy/violet responsive design system |
| Build Tool | Vite (`7.3.8`) | Fast HMR dev server & production bundling |
| Icons | Lucide React (`0.511.0`) | Clean vector iconography |
| Audio | Web Audio API (built-in) | Offline oscillator-based alarm tone synthesis |
| Storage | LocalStorage API (built-in) | Client-side data persistence across refreshes |
| Reminders | Web Notifications API (built-in) | Optional supplementary browser alerts |

---

## Screenshots

| Screen | Description |
| :--- | :--- |
| **Audio Setup Modal** | Initial user-interaction screen unlocking Web Audio autoplay and explaining browser limitations |
| **Dashboard** | Live clock, motivational quote, next alarm countdown card, and upcoming alarm cards |
| **Set Alarm** | 12h/24h selector, repeat day pills, tone previewer, volume slider, and challenge settings |
| **Active Alarm** | Full-screen challenge overlay with countdown bar, adaptive badge, and optional numeric keypad |
| **Statistics** | 8 metric cards, outcome breakdown bar chart, solve-time bar chart, and activity log |
| **Settings** | Default preferences, behaviour toggles, and confirmation-guarded data reset controls |

---

## Prerequisites & Installation (Windows)

### Prerequisites
- **Node.js** (v18 or newer recommended; tested on Node `v24.19.0`)
- **npm** (comes bundled with Node.js; tested on npm `11.17.0`)
- A modern desktop or mobile web browser (Chrome, Edge, Firefox, or Safari)

### Installation & Running Locally (PowerShell / Command Prompt)

```powershell
# 1. Navigate to the project folder
cd "c:\Users\S. SRIJITH\Desktop\Sastra\Sastranet\Round 3 - Interview\Projects\WakeUp"

# 2. Verify Node and npm are installed
node -v
npm -v

# 3. Install project dependencies
npm install

# 4. Start the Vite development server
npm run dev
```

Open the local URL printed by Vite (typically `http://localhost:5173`) in your browser.

### Building for Production

```powershell
# Build optimized static assets into dist/
npm run build

# Preview the production build locally
npm run preview
```

---

## Project Folder Structure

```text
WakeUp/
├── index.html                        # HTML entry point & Google Fonts (Inter, JetBrains Mono)
├── package.json                      # Dependencies and npm scripts
├── vite.config.js                    # Vite + React + Tailwind v4 configuration
├── README.md                         # Project documentation
├── LIBRARY_EXPLANATION.txt           # Beginner-friendly library & function guide
├── INTERVIEW_PREPARATION_GUIDE.txt   # Comprehensive technical interview preparation guide
└── src/
    ├── main.jsx                      # React root mount
    ├── App.jsx                       # Top-level state, scheduler loop, & screen orchestration
    ├── styles/
    │   └── index.css                 # Tailwind import, theme variables, & custom animations
    ├── utils/
    │   ├── storage.js                # Safe LocalStorage read/write/clear helpers
    │   ├── timeUtils.js              # Date formatting, countdowns, & next-occurrence math
    │   └── audioManager.js           # Web Audio API tone synthesizer & playback controller
    ├── logic/
    │   ├── alarmManager.js           # Alarm CRUD, input validation, & schedule sorting
    │   ├── questionGenerator.js      # Math, English, & Logic generators + answer validator
    │   ├── adaptiveDifficulty.js     # Consecutive-miss adaptive difficulty state machine
    │   ├── scheduler.js              # Due-alarm check, duplicate guard, & missed-alarm check
    │   ├── statisticsManager.js      # Wake-up metrics, streaks, & derived calculations
    │   └── settingsManager.js        # Default settings & LocalStorage settings persistence
    └── components/
        ├── Navigation.jsx            # Header & mobile bottom bar with audio/alert status
        ├── AudioSetupModal.jsx       # Initial audio-unlock & browser-reliability modal
        ├── Dashboard.jsx             # Clock, next-alarm card, missed alert, & alarm list
        ├── AlarmCard.jsx             # Individual alarm card with toggle, test, edit, delete
        ├── AlarmForm.jsx             # Create/edit alarm screen with live next-ring preview
        ├── ActiveAlarm.jsx           # Full-screen ringing/timeout/success overlay
        ├── QuestionDisplay.jsx       # Question card, input/MCQ, & numeric keypad
        ├── Statistics.jsx            # Metrics cards, breakdown/trend charts, & activity log
        └── Settings.jsx              # Preferences, toggles, & destructive action modals
```

---

## How Alarm Scheduling Works

1. **Timestamp-Driven Evaluation**: Rather than trusting `setInterval` to fire at exact 1-second intervals, `App.jsx` polls every `500ms` and inspects `new Date()` against each alarm's target timestamp.
2. **Midnight Crossing & Weekly Rollover**: `calculateNextOccurrence()` in `src/utils/timeUtils.js` scans `0..7` days ahead from the reference timestamp, matching the alarm's repeat rule (`once`, `everyday`, `weekdays`, `weekends`, `custom`) and skipping any timestamp `<= referenceDate`.
3. **Duplicate-Trigger Prevention**: When an alarm fires, `getOccurrenceKey(alarm.id, scheduledMs)` creates a local-minute key (e.g., `alarmId_2026-11-27_07:00`) stored in `localStorage` under `wakeup_triggered_occurrences`, preventing re-triggers within the 60-second trigger window—even across page refreshes.
4. **Heartbeat & Missed-Alarm Recovery**: `App.jsx` records a heartbeat timestamp every 5 seconds and checks `visibilitychange`/`focus` events. If the tab was closed or suspended past a scheduled alarm's 60-second window, `findMissedAlarms()` detects it on return, logs it as missed, resets the streak, and alerts the user on the Dashboard.
5. **Mid-Ring Refresh Persistence**: Active alarm sessions are persisted under `wakeup_active_alarm` so refreshing the page while an alarm is ringing restores the challenge with accurate remaining time rather than silently dismissing the alarm.

---

## Known Browser Limitations

Because WakeUp! runs purely inside a web browser without native OS privileges:

- **Tab Must Remain Open & Device Awake**: Browsers cannot execute JavaScript or ring alarms when the browser is completely closed, the laptop is shut down, or the OS enters sleep/hibernation.
- **Autoplay Restrictions**: Modern browsers block `AudioContext` sound until the user interacts with the page (addressed via the initial Audio Setup prompt and an in-alarm **Tap to Play Sound** button if refreshed mid-ring).
- **OS & Browser Shortcuts**: A web page cannot intercept OS-level keys (`Alt+F4`, `Ctrl+Alt+Del`, `Cmd+Q`) or stop the user from closing the tab or opening another app.
- **Background Tab Throttling**: Inactive tabs may throttle `setInterval` timers, which is why WakeUp! uses wall-clock timestamps and `visibilitychange` recovery checks.

---

## Future Enhancements

- Progressive Web App (PWA) installability with offline caching via Service Worker
- Custom user-uploaded audio files stored in IndexedDB
- Multi-question chains (e.g., solve 3 consecutive challenges to dismiss)
- Optional backend sync with user accounts for cross-device alarm history
- Native mobile companion app using React Native or Capacitor for true background OS alarms
