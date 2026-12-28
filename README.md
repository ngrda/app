# Turno Plan · Shift Planner

A mobile-first planner for people who work rotating shifts. Build a roster, see where night shifts and days off fall, and estimate earnings from regular and extra hours. The app runs in English and Spanish and stores your schedule in your browser.

<p align="center">
  <img src="docs/screenshots/month.png" width="31%" alt="December calendar with color-coded shifts, notes and a week of vacation">
  <img src="docs/screenshots/week.png" width="31%" alt="Dark mode weekly schedule with a morning shift and two extra hours on Tuesday">
  <img src="docs/screenshots/statistics.png" width="31%" alt="Monthly breakdown of 138 scheduled hours and estimated regular and extra pay">
</p>

**Follow one shift through the app.** In this sample roster, December 15 has two colors. The week view shows why. A morning shift ends at 14:00, followed by two extra hours. At an extra rate of 15 per hour, those hours add 30 to the monthly estimate.

## Planning a roster

- **Schedule shifts** by tapping dates in Paint mode or assigning a shift type across a date range. Customize times, breaks, colors and icons.
- **Review a day** on a timeline, scan the week or search the agenda for a shift or note.
- **Track hours and earnings** by week or month, with a separate rate for extra shifts and a count of vacation days.
- **Keep a copy** by printing a weekly, monthly or annual report to PDF. Export a JSON backup to restore your editable schedule in another browser.

## From a single HTML file to React

The [original app](legacy/turno-plan.html) combined the interface, scheduling rules and storage in one file. The migration to **React 19 and TypeScript** kept existing browser data and backups readable while making the scheduling rules independently testable.

| Design decision | Why it matters |
| --- | --- |
| [Scheduling rules](src/domain/) use a [shared data model](src/domain/appData.ts) | Calendar calculations, reports and pay estimates can run in Vitest without a browser. ESLint prevents the domain from importing the storage layer. |
| [Storage](src/data/storage.ts) migrates older shift types when loading them | Extra shifts and vacation days have explicit flags. Renaming a shift no longer changes past pay estimates or vacation counts. |
| [Data updates](src/useAppData.ts) and [theme settings](src/useTheme.ts) live in separate hooks | Views share the same save and restore logic. The app handles navigation independently of storage and visual preferences. |
| [Dialogs](src/components/useDialog.ts) share keyboard behavior | Tab stays inside the open panel, Escape dismisses it, and focus returns to the previous control when available. |

The [visual comparison](docs/comparativa-turno-plan.html) covers 44 scenarios across the original and React versions. Open the HTML file locally to explore the side-by-side screenshots. The report is in Spanish.

## Run locally

Use Node.js 24 and npm. The React version lives on the `react-migration` branch.

```sh
git clone --branch react-migration https://github.com/ngrda/app.git
cd app
npm ci
npm run dev
```

Open the local URL printed by Vite. Try **Month → Paint**, select a shift type and tap a few dates. Open **Metrics** to see how the hours add up.

| Command | Purpose |
| --- | --- |
| `npm test` | Run the Vitest suite once |
| `npm run lint` | Check the code with ESLint |
| `npm run build` | Type-check the project and build the production bundle in `dist/` |
| `npm run preview` | Serve the production build locally after building |

## Data and calculation limits

- **Local storage.** Shifts, notes and settings live in `localStorage` for the current browser and site. There is no account sync. Download a backup in Settings before clearing site data or switching devices.
- **Reminders.** The app checks for due reminders while open and when it resumes. A service worker displays notifications on supported browsers with permission. Closing the app stops scheduled checks.
- **Scheduled hours.** A 22:00–06:00 shift counts as eight hours before breaks, even when clocks change. The [daylight saving time decision](docs/cambio-de-hora.md) explains how this affects estimates, with examples for Madrid in Spanish.
