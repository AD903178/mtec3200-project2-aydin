# Progress

## 2026-12-08

- Added a top-level Community tab with anonymous story posting and a shared Firestore feed.
- Connected the community feed directly to Firestore using the provided Firebase web configuration, with public reads and bounded post creation rules.
- Replaced the Firebase Admin SDK and server API with the Firebase client SDK; no service-account credential or visitor sign-in is required.
- Removed third-party automated content screening; community stories now publish immediately.
- Removed anonymous Firebase sign-in; visitors can publish posts without signing in.
- Added independent topic and region filters to the local and international weather story sections, with empty states for categories that have no sample stories.
- Expanded local hazard filters and international region filters while keeping existing sample stories accurately categorized.
- Added clickable illustrative stories across local hazard types and international regions, with clear sample labels and non-live reporting disclaimers.
- Connected automatic live-story checks to NOAA/NWS U.S. alerts and GDELT international news; new results append without replacing sample or previously loaded stories.
- Added a repeating one-minute sample alert with a generated browser tone and a 15-second auto-close.
- Made the alert tone repeat for the full popup duration and increased its volume.

## 2026-12-01

- Fixed desktop weather-story carousels so cards keep compact, consistent widths instead of stretching to fill the row when only a few stories are available.
- Preserved the existing mobile-width swipe layout.

## 2026-11-24

- Added `lib/sample-data.ts` with three fictional DisasterReady records based on the PRD data model and the hurricane, flood, and severe-storm research themes.
- Included location, weather-risk, alert, checklist, and provider-refresh fields with field-purpose comments.
- Included completed and incomplete checklist items across the sample records, plus one fully prepared record.
- Built Milestone 1 as a phone-first home screen with location entry, browser geolocation permission handling, a current hurricane alert, a nearby-risk summary, and refresh status.
- Updated the Next.js layout metadata and global styles for the DisasterReady design, and preserved the confirmed location in local storage.
- Reworked the UI to follow the supplied wireframe flow: welcome and location consent, local and international story rows, article detail with Go Back navigation, and a dismissible 30-second sample alert.
- Used the existing shadcn Button component and added clear labels for illustrative sample data so it is not mistaken for live reporting or an official warning.
