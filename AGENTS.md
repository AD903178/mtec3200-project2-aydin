# AGENTS.md

Instructions the AI follows for every task in this project.

## Project overview

DisasterReady is a phone-first responsive web app that helps people in high-risk areas understand an approaching natural disaster and prepare with a clear, practical checklist.

Read `PRD.md` before starting any task. Use `docs/` for supporting research and design context, but do not edit research or design source files unless explicitly requested.

## Product requirements

- Build the core flow: set or confirm a location, review nearby natural-disaster risks, open a disaster or alert, follow the preparation checklist, and see the prepared or remaining status.
- Prioritize the mobile-width experience and accessible controls.
- The MVP checklist categories are food, water, battery or power backup, and shelter.
- Keep location setup, weather refresh, loading, stale-data, unavailable-data, alert, and checklist states clear and usable.
- Browser geolocation requires explicit permission; manual location entry must remain available.
- Store only the location and preferences needed for the MVP, and do not expose API keys or credentials in client code.
- Work from the must-have MVP features in `PRD.md`; do not add nice-to-have or out-of-scope features unless the user explicitly requests them.
- Preserve the core flow and success criteria while implementing or refining screens.

## Tech stack

**Web**

- Next.js 16.4.6 using the App Router
- React 19.3.0 and React DOM 19.3.0
- TypeScript 5
- Tailwind CSS 4.3.3
- ESLint 9 with `eslint-config-next` 16.4.6
- Deployed on Vercel

No UI component library or data-storage package is currently installed. Do not add one without asking first.

This version of Next.js has breaking changes from older Next.js conventions. Before implementation, consult the relevant guides in `node_modules/next/dist/docs/`.

## Installed dependencies

**Runtime dependencies**

- `next@16.4.6`
- `react@19.3.0`
- `react-dom@19.3.0`

**Development dependencies**

- `@tailwindcss/turbopack@4.3.3`
- `@types/node@^20`
- `@types/react@^19`
- `@types/react-dom@^19`
- `eslint@^9`
- `eslint-config-next@16.4.6`
- `tailwindcss@4.3.3`
- `typescript@^5`

## Commands

- **Run the app:** `npm run dev`
- **Build:** `npm run build`
- **Start the production build:** `npm start`
- **Lint:** `npm run lint`
- **Install a package:** `npm install <package>`; ask before adding a dependency

## Project structure

- `app/`: Next.js App Router pages, layouts, and styles
- `public/`: static assets
- `docs/`: research, design, testing, and documentation files; do not edit unless explicitly requested
- `PRD.md`: product requirements and MVP scope
- `AGENTS.md`: project instructions
- `package.json`: scripts and dependencies

## Working rules

- Read `PRD.md` and the relevant Next.js docs before starting a task.
- Work on one screen or feature at a time.
- Stop after completing a step so the user can test before continuing.
- Explain every change in plain language, including which files changed and why.
- Ask before adding a new dependency.
- Do not change files unrelated to the current task.
- Do not add features that are not in `PRD.md`.
- Keep code simple and choose the clearest solution over the most advanced one.
- Never put API keys or passwords in code; use `.env.local` for secrets.
- After every code change, add a dated entry to `PROGRESS.md` describing what changed. Create `PROGRESS.md` if it does not exist.
- Validate focused changes with the smallest relevant command, then use `npm run lint` or `npm run build` when broader verification is needed.

## Web rules

- Design phone width first, then adapt for larger screens.
- Use semantic HTML and accessible labels, focus states, and contrast.
- Keep interactions usable with touch, keyboard, and assistive technology.
- Use Server Components by default; add `"use client"` only for state, event handlers, lifecycle logic, or browser APIs.
- Keep external weather data and API credentials on the server or in server-only configuration when server integration is needed.
- Clearly show loading, success, stale, unavailable, and refresh states.
- Browser notifications may only be requested after the user grants permission.
- Use the Next.js App Router conventions and the existing Tailwind CSS setup.
- Do not implement an unofficial weather or alert provider before the launch-source decision is resolved.

## Code style

- Use clear, descriptive file, function, component, and variable names.
- Keep components focused and colocate feature-specific code under `app/`.
- Use TypeScript types for external API responses and application state.
- Preserve existing formatting and use short comments only for non-obvious logic.
- Use `next/image` for imported images and `next/font` for fonts where applicable.
- Use relative paths or existing TypeScript path conventions consistently; do not introduce a conflicting alias setup.

## Out of scope

- Emergency dispatch, rescue coordination, or live evacuation routing
- Personalized medical, insurance, or legal advice
- Direct replacement of official emergency services or local government alerts
- Fully automated response actions
- Native iOS or Android apps

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
