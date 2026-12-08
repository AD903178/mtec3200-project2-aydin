# DisasterReady

DisasterReady is a phone-first web app that helps people in high-risk areas understand an approaching natural disaster and prepare with a clear, practical checklist.

## Problem

People often learn about dangerous natural disasters through news coverage or informal updates from friends and coworkers. They may not know which disaster is approaching, whether their area is at risk, or which supplies and actions are most important. This can leave them without food, water, power, shelter, or an actionable plan when conditions change quickly.

## Solution

DisasterReady provides a location-based experience for identifying nearby natural-disaster risks, understanding an alert, and completing essential preparation steps. The MVP includes location setup, nearby risk and disaster details, prominent alert states, and a checklist for food, water, battery or power backup, and shelter.

The app is designed to keep progress visible and to clearly indicate loading, success, stale, unavailable, and refreshed weather information.

## Platform

DisasterReady is a responsive web app built with the Next.js App Router. It is designed primarily for phone-width use while remaining usable on tablets and desktops.

The core flow is:

1. Open the app and set or confirm a location.
2. Review nearby weather risks and select a disaster.
3. Read the active alert and recommended action.
4. Complete the preparation checklist.
5. Review the prepared or remaining status.

Browser geolocation can be used with explicit permission, but manual location entry remains available. The app is deployed on Vercel.

## Tech Stack

- Next.js 16.4.6
- React 19.3.0
- React DOM 19.3.0
- TypeScript 5
- Tailwind CSS 4.3.3
- ESLint 9
- `eslint-config-next` 16.4.6
- Vercel deployment

## Getting Started

Install dependencies:

```bash
npm install
```

Run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser.

Other available commands:

```bash
npm run lint
npm run build
npm start
```

## Learn More

- Product requirements: `PRD.md`
- Project and coding instructions: `AGENTS.md`
- [Next.js App Router documentation](https://nextjs.org/docs/app)
- [Tailwind CSS documentation](https://tailwindcss.com/docs)

## Deploy on Vercel

Build and deploy the app using the [Vercel Platform](https://vercel.com/new).

Check out the [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Community Forum Setup

The Community tab uses Firebase Authentication and Cloud Firestore. Posts publish immediately without automated moderation. Before using it:

1. Create a Firebase project, enable Anonymous sign-in, and create a Cloud Firestore database.
2. Set `FIREBASE_WEB_API_KEY` and `FIREBASE_SERVICE_ACCOUNT_KEY` in `.env.local` for local development and in the deployment environment for production. The service-account value must be the JSON contents of a Firebase service-account file; keep it private and never commit it.
3. Deploy the restrictive Firestore rules in `firestore.rules` with `firebase deploy --only firestore:rules --project <firebase-project-id>`.

Required environment variables:

```text
FIREBASE_WEB_API_KEY=
FIREBASE_SERVICE_ACCOUNT_KEY=
```

The Firebase API key is used only by the server to create anonymous sessions. Firestore access is performed only by the server; the service-account key must remain server-only.
