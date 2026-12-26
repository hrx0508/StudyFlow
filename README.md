# StudyFlow

**Plan. Focus. Achieve.**

StudyFlow is a browser-based study planner for college students. It brings subjects, study sessions, assignments, a calendar, a focus timer, notes and progress charts into one place, with no account or server required.

> **Status:** frontend prototype. Data stays in your browser, and the “AI Study Assistant” runs on built-in rules. **No AI model is connected.**

**Live demo:** not deployed yet · **Repository:** `<your-repository-url>`

**Contents:** [Screenshots](#screenshots) · [Problem](#the-problem) · [Features](#features) · [How it works](#how-it-works) · [Tech stack](#tech-stack) · [Getting started](#getting-started) · [Usage](#usage) · [Privacy](#security-and-privacy) · [Limitations](#limitations-and-known-issues) · [Roadmap](#roadmap)

## Screenshots

Screenshots have not been added yet. The most useful ones would be:

| Screen | Suggested file |
|---|---|
| Dashboard | `docs/screenshots/dashboard.png` |
| Weekly planner with overlapping sessions | `docs/screenshots/planner.png` |
| Calendar with month progress | `docs/screenshots/calendar.png` |
| Focus Mode | `docs/screenshots/focus.png` |
| AI Study Assistant | `docs/screenshots/assistant.png` |

## The problem

Students often have to track deadlines, plan study time, time their sessions and judge their own progress. When these live in separate places, it is harder to see what needs attention next.

## The approach

StudyFlow keeps one shared set of data that every screen reads from. A completed focus session counts towards study hours, a task added on the calendar appears under Tasks, and ticked-off topics move a subject’s progress bar. This avoids entering the same information twice.

## Features

| Area | What you can do |
|---|---|
| **Welcome page** | Explore what the app offers, then enter the name you want to be called. |
| **Dashboard** | See weekly hours, tasks completed, weekly goal, today’s schedule, upcoming tasks, subject progress and a recommendation. |
| **My Subjects** | Add, edit and delete subjects, manage topics and see progress and study hours. |
| **Study Planner** | Plan sessions in daily or weekly views. Overlapping sessions are shown side by side. |
| **Tasks & Assignments** | Manage tasks in a list or Kanban board, with priority, status and overdue labels. |
| **Calendar** | Add tasks or exams to a date, tick tasks off and see the month’s completion rate. |
| **Focus Mode** | Run a Pomodoro timer linked to a subject and topic. Finished focus periods are logged. |
| **Notes** | Write notes with tags and subjects, then search, filter and sort them. Notes can be marked as pinned. |
| **Analytics** | View study hours, daily average, subject distribution and trends over 7 days, 4 weeks or 90 days. |
| **Study Assistant** | Chat, study from an uploaded file, or review strengths and areas to improve. |
| **General** | Light and dark themes, title search, notifications panel and a collapsible menu on small screens. |

### What the Study Assistant actually does

| Tool | Method |
|---|---|
| Chat | Matches keywords. Gives short fixed answers on DSA, DBMS, operating systems and networks, or recommendations from your data. |
| Summarise Notes | Picks up to five sentences, ranked by how often their words appear. |
| Generate Quiz / Create Flashcards | Blanks out a long word in up to six sentences, with a button to reveal it. Both currently produce the same format. |
| Explain Topic | Returns up to five sentences from your file that mention the topic. |
| Recommendations | Looks at tasks due within three days or overdue, exams within 14 days and unfinished topics. |

## What makes it useful

- **Connected data:** planning, timing and progress tracking feed one another.
- **Local file processing:** PDF, DOCX, TXT and MD files are read in the browser and are not uploaded to a server.
- **Transparent recommendations:** the rules are short and readable in `src/services/aiService.js`.
- **Low setup:** no database, API key or environment file.

## How it works

```mermaid
flowchart LR
  A[User action] --> B[React pages]
  B --> C[Store context]
  C --> D[(localStorage)]
  C --> E[Charts and progress]
  C --> F[Rule-based service]
  E --> B
  F --> B
```

1. On load, `storageService` reads saved data and checks the type of each top-level field. Invalid data falls back to an empty state.
2. Pages change data through `save`, `remove`, `set` and `reset` from the store.
3. Each change is written back to `localStorage`.
4. Totals, progress and recommendations are calculated from that data when the screen renders.

## Tech stack

| Technology | Purpose | Where or how it is used |
|---|---|---|
| JavaScript, React 18 | User interface | All components and pages |
| Vite 6 | Development server and build | `vite.config.js` |
| Tailwind CSS 3 | Styling and theming | CSS variables in `src/index.css`, class-based dark mode |
| React Router 6 | Navigation | `src/App.jsx`, nested assistant routes |
| React Context | Shared state | `src/context/Store.jsx` |
| Recharts | Charts | Dashboard and Analytics |
| date-fns | Date calculations | Planner, calendar, statistics |
| Lucide React | Icons | Across the interface |
| PDF.js (`pdfjs-dist`) | PDF text extraction | Loaded when a PDF is uploaded |
| Mammoth | DOCX text extraction | Loaded when a DOCX is uploaded |
| PostCSS, Autoprefixer | CSS processing (development) | `postcss.config.js` |
| Google Fonts (Inter) | Typography (external service) | `index.html` |

## Project structure

```text
studyflow/
├── index.html
├── package.json
├── package-lock.json
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
└── src/
    ├── main.jsx               # Entry point and providers
    ├── App.jsx                # Layout, top bar, navigation, routes, profile form
    ├── index.css              # Theme colours and shared classes
    ├── components/
    │   ├── Collection.jsx     # Reusable add, edit and delete behaviour
    │   ├── Topics.jsx         # Topic checklist
    │   └── ui.jsx             # Shared cards, progress bars and statistics
    ├── context/Store.jsx      # Application state
    ├── pages/
    │   ├── Assistant.jsx      # Assistant home, upload, chat, progress
    │   ├── Calendar.jsx
    │   ├── Dashboard.jsx
    │   ├── Focus.jsx
    │   ├── Landing.jsx
    │   └── Views.jsx          # Subjects, Planner, Tasks, Analytics
    └── services/
        ├── aiService.js       # Recommendations and study tools
        └── storageService.js  # Saved data
```

## Getting started

### Prerequisites

- Node.js 20 or newer
- npm
- A current web browser

### Install and run

```bash
git clone <your-repository-url>
cd studyflow
npm install
npm run dev
```

Open the local address that Vite prints. No environment variables are needed.

### Build and preview

```bash
npm run build    # production files in dist/
npm run preview  # serve the build locally
```

## Usage

1. Select **Get started** and enter your name.
2. Add a subject in **My Subjects**, then open **View topics** to add its topics.
3. Plan a session in **Study Planner** and add deadlines under **Tasks** or **Calendar**.
4. Start a timer in **Focus Mode**.
5. Review progress in **Dashboard** and **Analytics**.
6. Set your weekly goal in **Settings**.

**Example:** add an exam on the calendar for next week. The dashboard recommendation and notifications can then remind you to revise for it.

## Security and privacy

- Data is stored **unencrypted** in `localStorage` under `studyflow:v3`. Anyone with access to the browser profile can read it.
- There is no login, authentication or cloud backup. Do not store sensitive information.
- Uploaded files are not saved or sent to a server. Chat messages are saved locally.
- The app loads a font from Google Fonts, which is a request to a third party.
- **Clear all data** permanently resets the app after a confirmation.
- A future AI integration should keep API keys on a backend, never in frontend code.

## Technical decisions

- **No backend:** setup stays simple, at the cost of syncing between devices.
- **One reusable collection component:** forms and delete confirmation are shared by subjects, sessions, tasks and notes.
- **Timestamp-based timer:** remaining time is calculated from an end time, so it stays correct after throttling or a refresh.
- **Lane layout for overlaps:** overlapping sessions are grouped and split into columns.
- **On-demand parsers:** PDF and DOCX libraries load only when needed.
- **Separate logic module:** the rule-based functions can later be replaced by backend calls, although callers would need to handle asynchronous responses.

## Limitations and known issues

- The assistant is not a language model and cannot answer open-ended questions.
- Scanned PDFs, images and legacy `.doc` files are not supported. Uploads are limited to 10 MB.
- File extraction has not been tested with real sample files.
- Subjects, Planner and Tasks have no in-page filters. The top search matches titles only.
- Pinned notes are marked but not moved to the top.
- A focus session that ends while you are on another screen is logged only when you return to Focus Mode, using that day’s date.
- The daily focus target is fixed at six sessions, and long breaks must be chosen manually.
- Task completion in Analytics covers all tasks, not just the selected date range.
- Edit dialogs do not trap focus or close with Escape.
- Saving new items needs `localhost` or HTTPS, because IDs use `crypto.randomUUID()`.
- The production build warns about large JavaScript chunks.

## Testing

There is no automated test suite, linter or formatter configured. Development checks consisted of production builds and a temporary page-rendering smoke test, which is not included in the project. These do not test interactions or visual layout.

Recommended next tests: unit tests for `aiService`, storage and overlap layout, plus end-to-end tests for adding data, the timer and file upload.

## Deployment

No hosting is configured. The `dist/` folder can be served by a static host:

- Build command: `npm run build`
- Output folder: `dist`
- Serve over HTTPS.
- Redirect unknown paths to `index.html`, so that refreshing a page such as `/planner` works.
- The default build assumes the site is at the domain root. For a subfolder, set Vite’s `base` and the router’s `basename`.

## Roadmap

These are ideas, not existing features.

- Connect a language model through a secure backend for real answers and summaries.
- Add accounts and cloud sync for use across devices.
- Add data export and import as a backup.
- Add automated tests and linting.
- Improve dialog accessibility and add page-level search and filters.
- Split large bundles to speed up loading.

## Contributing

1. Fork the repository and create a branch.
2. Make a focused change.
3. Run `npm run build` and check the affected screens.
4. Open a pull request describing what changed and how you checked it.

## Acknowledgements

Built with the open-source libraries listed in [Tech stack](#tech-stack).

## License

No license has been specified. Without one, others do not automatically have permission to reuse or distribute this code.