# Zoneout Dashboard

A calm, editorial-modern personal focus dashboard built with **Vite**, **React**, and **Tailwind CSS**.

Designed with warm off-white cream (`#FDFDF4`), deep forest green (`#064A3E`), and deep charcoal (`#141414`) color-blocked **stacked sheet sections**, soft lavender (`#EEDBFF`) and warm amber (`#FF9F43`) accents, **`Newsreader` + `Inter`** typography, and tactile rounded cards. Everything runs locally in your browser with no backend, no accounts, and no tracking.

> **Live Demo:** [https://zoneout-dashboard.vercel.app/](https://zoneout-dashboard.vercel.app/)

---

## Features

- **Floating Pill Navbar**
  - Detached **Warm Cream** navigation bar with logo, quick anchor links (`Focus`, `Tasks`, `Notes`), a segmented **`Focus` / `Short` / `Long`** mode switcher, and a **Soft Lavender** **`Start Focus` / `Pause`** button synced directly to the timer.
- **Hero & Motivational Quote Carousel**
  - Editorial display serif hero (`Newsreader`, with `Playfair Display` fallback) paired with **182 verified quotes** across `start`, `focus`, `discipline`, `resilience`, `time`, `learning`, and `rest`.
  - Auto-rotates every **30 seconds** with a subtle progress hairline, smooth fade transition, and **Previous / Pause / Next** controls.
- **Customizable Pomodoro Timer**
  - Set inside the **Deep Forest Green** focus band with a translucent-bordered bento card, oversized serif countdown, circular progress ring, and custom durations (in minutes).
  - Press `Space` outside input fields to start, pause, or resume.
  - Optional synthesized Web Audio API completion chime & gentle button sounds controlled by one mute toggle.
  - Drift-free timing that resumes your active countdown even if you refresh the page.
- **Daily Completion Streak**
  - High-contrast **Warm Cream** KPI card pairing an oversized serif streak count with **Warm Amber** checked day boxes, best streak, today's counts, and a 7-day history row.
  - Automatically logs a day when you complete at least one task or finish a Focus session.
- **Daily Task Checklist**
  - Tactile **Warm Cream** card on the **Deep Charcoal** workspace band (gently tilted on desktop, straightening on hover, flat on mobile).
  - Add tasks with `Enter` or `+`, check them off, delete individual items, or clear completed ones with a progress bar and safe long-URL wrapping.
- **Quick Scratchpad**
  - Tactile **Warm Amber** accent card with a calm ivory writing surface that auto-saves on every keystroke.
  - Displays word/character counts, last-saved timestamp, and a safe two-click **Clear** confirmation.

---

## Design System

- **Surfaces & Accents:** Warm Cream `#FDFDF4`, Deep Forest Green `#064A3E`, Deep Charcoal `#141414`, Soft Lavender `#EEDBFF` (`1px solid #141414`), Warm Amber `#FF9F43`, Muted Stone `#E6E6DC`
- **Typography:** `Newsreader` (display headlines, pull quotes, clock & KPIs, with `Playfair Display` fallback) + `Inter` (UI, navigation & body copy)
- **Layout:** Overlapping full-width rounded-top stacked sheets (`Cream → Forest Green → Charcoal → Cream`) with subtle desktop-only card tilts disabled on smaller viewports

---

## Privacy & Data Storage

Everything is saved locally in your browser using `localStorage` under `zoneout:*` keys:
- `zoneout:tasks` — checklist items and completion dates
- `zoneout:notes` — scratchpad text and last-saved timestamp
- `zoneout:timer-settings` — custom Focus / Break durations
- `zoneout:timer-state` — current mode and active countdown
- `zoneout:sound-enabled` — chime & UI sound preference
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
    │   ├── StreakCounter.jsx
    │   ├── TaskChecklist.jsx
    │   └── Scratchpad.jsx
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
