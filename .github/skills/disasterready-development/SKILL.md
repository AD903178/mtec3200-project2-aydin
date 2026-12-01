---
name: disasterready-development
description: Implement and review DisasterReady features using the project's Next.js App Router, TypeScript, Tailwind CSS, PRD, and MVP requirements.
---

# DisasterReady Development

Use this skill for implementation, debugging, UI, accessibility, testing, and review tasks in the DisasterReady project.

## Required context

Before changing code:

1. Read `PRD.md`.
2. Read `AGENTS.md`.
3. Inspect the relevant files and existing patterns.
4. Consult the matching guide in `node_modules/next/dist/docs/` before using Next.js APIs that may differ from older Next.js versions.

Do not edit files under `docs/` unless the user explicitly requests it.

## Project rules

- Keep the implementation aligned with the DisasterReady MVP and core flow.
- Build the phone-width experience first, then adapt it for larger screens.
- Use Next.js App Router conventions with Next.js 16.4.6.
- Use React 19.3.0 and TypeScript.
- Use the existing Tailwind CSS 4.3.3 setup.
- Keep components small, clear, and accessible.
- Use Server Components by default.
- Add `"use client"` only for state, event handlers, lifecycle logic, or browser APIs.
- Ask before adding dependencies.
- Never place API keys or credentials in client-side code.
- Keep external weather data and credentials server-side or in server-only configuration.
- Clearly represent loading, success, stale, unavailable, and refresh states.
- Preserve manual location entry whenever geolocation is requested.
- Use browser notifications only after permission is granted.
- Do not add nice-to-have features or out-of-scope functionality.

## Core implementation flow

Implement and preserve these user stages:

1. Set or confirm a location.
2. Review nearby natural-disaster risks.
3. Open disaster details or a prominent alert.
4. Follow the four-category preparation checklist:
   - Food
   - Water
   - Battery or power backup
   - Shelter
5. Show accurate remaining or prepared status.

Keep warning information concise and prominent. Show affected area, severity or status, update time, expected timing when available, and clear next action.

## UI and accessibility

- Design for touch targets and narrow phone layouts.
- Use semantic HTML for headings, lists, forms, alerts, and controls.
- Pair icons with visible text or accessible labels.
- Preserve visible keyboard focus and sufficient contrast.
- Associate form fields with labels and validation messages.
- Use `aria-live` only where a dynamic status update needs announcement.
- Avoid relying only on color to communicate risk or completion.
- Ensure loading and unavailable states do not make the core flow inaccessible.

## Verification

Use the smallest relevant verification command:

- `npm run dev` for manual development-server checks.
- `npm run lint` for lint validation.
- `npm run build` for a production build check.
- Browser or test tooling for the complete core flow when available.

Before finishing, verify:

- The changed screen works at phone width and at a larger responsive width.
- The code has no TypeScript or lint errors.
- The user can reach the relevant action in the fewest practical steps.
- Checklist progress is accurate.
- Loading, stale, unavailable, and refresh states are clear.
- No unrelated files or out-of-scope features changed.

## Completion reporting

After a code change, briefly list:

- Files changed.
- The user-facing behavior added or corrected.
- Verification performed.
- Any unresolved product or provider decision.

