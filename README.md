# ET Study Space v3 — A/L Engineering Technology learning website

A Sinhala-first, responsive study website for Sri Lankan A/L Engineering Technology students.

## What is included

- Dashboard with lesson progress, saved lessons, practice-question count and daily study goal.
- Grade 12 / Grade 13 official competency-unit map (17 units) with subtopics and period counts.
- Sinhala lesson library containing 18 starter lessons, English technical terms, examples, key points, bookmarks and completion tracking.
- MCQ practice workflow with grade/unit filters, randomized ordering, instant explanations, scoring and answer review. The 25 questions are original supplementary practice questions, not official past-paper questions.
- Interactive engineering lab: DC circuit / Ohm's law, four-stroke engine learning steps, pump-flow concept model and HI-level calculation.
- Study planner with dated tasks and completion status.
- Personal notes with unit tags, pinning and search.
- Pomodoro focus timer and manually logged focus sessions.
- AI Sinhala ET tutor backed by a private server-side OpenAI API key.
- Official reference links for NIE syllabus, Grade 12/13 teacher guides, practical manuals and Department of Examinations resources.
- Dark mode, responsive mobile layout, local browser storage and JSON backup/restore.
- Migration of progress, bookmarks, notes and chat saved by the earlier `et2-*` starter keys.

## Important content limits

This is a substantially expanded working study website, not a 100%-complete official textbook or official past-paper archive. The syllabus map is based on the NIE Engineering Technology syllabus implemented from 2017. The app currently contains 18 original starter lessons and 25 original practice MCQs. Those learning notes and questions are supplementary content and should be checked against your teacher's notes and current NIE guidance. No official past-paper questions or marking schemes are reproduced in the practice bank.

Before relying on it for an upcoming examination, check NIE for any newer syllabus revision and use the official documents linked in the app.

## Requirements

- Windows 10/11, macOS or Linux
- Node.js 18 or newer (recommended: current LTS)
- Internet connection for first-time package installation
- Optional: OpenAI API key for the AI tutor; all other core features work without it

## Start on Windows (PowerShell)

1. Extract this ZIP into a new folder, for example `ET-Study-Space-v3`.
2. Open that folder in Visual Studio Code (`File` → `Open Folder`).
3. Open `Terminal` → `New Terminal`.
4. Confirm Node and npm are installed:

   ```powershell
   node -v
   npm.cmd -v
   ```

5. Install dependencies:

   ```powershell
   npm.cmd install
   ```

6. Start the website and local tutor server:

   ```powershell
   npm.cmd run dev
   ```

7. Open the Local URL shown by Vite. Normally it is `http://127.0.0.1:5173/`.

Keep the VS Code terminal running while using the site. To stop the servers, focus the terminal and press `Ctrl + C`.

### If PowerShell says running scripts is disabled

Use `npm.cmd` exactly as shown above, not `npm`. This avoids changing the Windows PowerShell execution policy.

## Enable the AI Sinhala tutor (optional)

1. In the project root, copy `.env.example` and rename the copy to `.env`.
2. Open `.env` in VS Code.
3. Replace `your_api_key_here` with your own OpenAI API key. Keep the key in this file only.
4. Save `.env` and restart `npm.cmd run dev`.

Never put the API key in `src/App.jsx`, `index.html`, screenshots, GitHub, or a message to another person. API usage may incur separate charges based on your OpenAI account and usage. The AI tutor will not work until a valid key and access to the API are available; the study website still works without it.

## Build a production frontend

```powershell
npm.cmd run build
npm.cmd run preview
```

The production frontend is generated in `dist/`. The tutor API is a separate Node server in `server/index.js`; deployment requires hosting that server securely and setting its environment variables on the hosting provider.

## Main files

- `index.html` — HTML entry point.
- `src/main.jsx` — React app entry.
- `src/App.jsx` — website pages and interactions.
- `src/styles.css` — responsive design and themes.
- `src/content.json` — syllabus map, starter lessons and original practice MCQs.
- `server/index.js` — AI tutor endpoint; API key stays server-side.
- `.env.example` — template for optional AI tutor configuration.

## Local data and backups

Progress, bookmarks, notes, tasks, chat history, theme and daily goals are stored in the browser's local storage on this device. Use **Backup ලබාගන්න** or **Settings → Backup Export** regularly. Import a previous JSON backup from Settings. Clearing browser data can remove locally stored information.

## Known next content tasks

To turn this into a fully comprehensive subject resource, the next phase is to add teacher-reviewed, detailed lessons and a larger question set for every competency level, plus verified year-by-year official examination papers and marking schemes where legally available. Keep official items clearly labelled by year, paper and source; do not mix them with original practice questions.
