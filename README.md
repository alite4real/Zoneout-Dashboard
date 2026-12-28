# Zoneout Dashboard

A calm, distraction-free personal focus dashboard built with **Vite**, **React**, and **Tailwind CSS**.

Designed with **three selectable themes**—**Slate** (muted dark charcoal), **Honey** (warm light butter-paper yellow), and **Amber** (deep obsidian black with yellow & amber accents)—it runs entirely in your browser with no backend, no accounts, and no tracking.

> **Live Demo:** [https://zoneout-dashboard.vercel.app/](https://zoneout-dashboard.vercel.app/)

---

## Features

- **Motivational Quote Carousel**
  - Displays 182 verified quotes (across `start`, `focus`, `discipline`, `resilience`, `time`, `learning`, and `rest`) right below the branding header in **Playfair Display**.
  - Rotates automatically every 30 seconds with a subtle progress hairline, smooth fade transition, and **Previous / Pause / Next** controls.
- **Customizable Pomodoro Timer**
  - Switch between **Focus**, **Short Break**, and **Long Break** modes.
  - Edit and save custom durations (in minutes).
  - Circular progress ring, live countdown in the browser tab title, and an optional soft Web Audio API completion chime with a mute toggle.
  - Press `Space` outside input fields to start, pause, or resume the timer.
  - Drift-free timing that remembers your active countdown even if you refresh the page.
- **Daily Task Checklist**
  - Add tasks with `Enter` or the `+` button, check them off, delete individual items, or clear completed ones.
  - Subtle progress bar tracking daily completion.
- **Quick Scratchpad**
  - A quiet notes area that saves automatically on every keystroke.
  - Shows word/character counts, last-saved time, and a safe two-click **Clear** button.
- **Three Themes & Gentle UI Sounds**
  - Switch instantly between **Slate**, **Honey**, and **Amber** from the header—saved automatically with zero flicker on refresh.
  - Optional synthesized Web Audio API button clicks, task-check pops, and completion chimes, all controlled by one mute toggle.
- **Daily Completion Streak**
  - Automatically logs a day when you complete at least one task or finish a Focus session.
  - Displays your current streak, best streak, today's counts, and a 7-day history row.

---

## Privacy & Data Storage

Everything is saved locally in your browser using `localStorage` under `zoneout:*` keys:
- `zoneout:theme` — selected dashboard theme (`slate`, `honey`, or `amber`)
- `zoneout:tasks` — checklist items and completion dates
- `zoneout:notes` — scratchpad text and last-saved timestamp
- `zoneout:timer-settings` — custom Focus / Break durations
- `zoneout:timer-state` — current mode and active countdown
- `zoneout:sound-enabled` — chime preference
- `zoneout:sessions` — completed focus sessions per day
- `zoneout:streak-dates` — dates counted toward your streak

Because there is no server, your data stays private on your own device and browser.

---

## Tech Stack

- [React](https://react.dev/) 19
- [Vite](https://vite.dev/) 6
- [Tailwind CSS](https://tailwindcss.com/) 4
- [Lucide React](https://lucide.dev/) icons

---

## Project Structure

```text
zoneout-dashboard/
├── index.html
├── package.json
├── vite.config.js
├── public/
│   ├── logo.png
│   └── favicon.png
└── src/
    ├── main.jsx
    ├── index.css
    ├── App.jsx
    ├── components/
    │   ├── Header.jsx
    │   ├── QuoteCarousel.jsx
    │   ├── PomodoroTimer.jsx
    │   ├── TaskChecklist.jsx
    │   ├── Scratchpad.jsx
    │   └── StreakCounter.jsx
    ├── data/
    │   └── quotes.json
    ├── hooks/
    │   └── useLocalStorage.js
    └── utils/
        ├── date.js
        └── sound.js
```

---

## Running Locally

Make sure you have [Node.js](https://nodejs.org/) (LTS) installed, then run:

```bash
npm install
npm run dev
```

Open the local URL shown in your terminal (usually `http://localhost:5173`).

> **Windows PowerShell tip:** If PowerShell blocks plain `npm`, use `npm.cmd install` and `npm.cmd run dev` instead.

### Build for Production

```bash
npm run build
```

This creates the production bundle in `dist/`.

---

## Deployment (Vercel)

This project works out of the box on [Vercel](https://vercel.com/):
1. Import this repository in Vercel (**Add New → Project**).
2. Keep the default settings:
   - **Framework Preset:** Vite
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
3. Click **Deploy**.
