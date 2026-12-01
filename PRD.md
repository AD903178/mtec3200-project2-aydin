# PRD: DisasterReady

## Summary

DisasterReady is a phone-first web app that helps people in high-risk areas understand an approaching natural disaster and prepare with a clear, practical checklist.

## Problem

**Problem statement:**

People get little or no advance guidance about dangerous natural disasters, especially when they rely on news coverage or informal updates from friends and coworkers. Without knowing which storm is approaching, whether their area is at risk, or what supplies to prepare, they can be caught without food, water, power, shelter, or an actionable plan.

**How might we:**

How might we help people determine the danger around their location and prepare for a likely natural disaster before it arrives?

## Research

- **Participants:** 3 people interviewed: one family member who experienced Hurricane Sandy and Irene, one uncle who experienced Hurricane Sandy, and one former coworker who experienced Sandy and a recent flood.
- **Key findings:**
  - Participants learned about disasters mainly through the news, coworkers, or family rather than through a dedicated preparation app.
  - Hurricanes and floods commonly caused prolonged power outages, road blockages, damaged property, spoiled food, and difficulty obtaining supplies.
  - Knowing about a disaster ahead of time is important, but users need a location-specific explanation of the risk and a concrete response plan.
  - A focused emergency checklist for food, water, battery or power backup, and shelter is easier to act on than general or cluttered weather news.
- **What surprised us:** The scope and recurrence of Hurricane Sandy's impact was more widespread than expected, with several participants and their relatives or coworkers losing power for multiple days or weeks.

Supporting files: interviews, synthesis and HMW PDF, affinity map, journey map, comparative analysis, storyboard, storyboard feedback, prototype test, system diagram, and MVP PDF in `docs/`.

## Users

**At-risk resident**

- **Who they are:** A person living in or visiting an area that may be affected by a hurricane, tornado, flood, earthquake, or other natural disaster.
- **Goal:** Understand whether danger is approaching and complete the most important preparation steps in time.
- **Context:** On a phone at home or elsewhere, often learning about an event shortly before or during rapidly changing conditions.

**Preparedness planner**

- **Who they are:** A person helping family, friends, or coworkers prepare for an expected disaster.
- **Goal:** Quickly explain the likely risk and share or remember a practical preparation checklist.
- **Context:** Checking weather information between other tasks, then acting on the plan before a store, road, or utility outage makes preparation harder.

## Platform

- **Platform:** Responsive web app built with Next.js
- **Why:** The existing project is a Next.js web app, and a responsive web experience is the fastest way to provide location setup, weather information, alerts, and a preparation checklist across phones and desktops without an app-store installation.

## Core flow

The one flow that must work from start to finish.

1. Open the app and set or confirm a location.
2. Review active nearby weather risks and select a natural disaster for details.
3. Receive or open an alert explaining what is approaching and when to act.
4. Follow the preparation checklist and mark food, water, battery or power backup, and shelter steps complete.
5. Review the updated preparation status before leaving the experience.

## Screens

**Home and location setup**

- **User type:** At-risk resident
- **Purpose:** Establish the user's location and show whether nearby risks need attention.
- **Elements:** App title, location entry or confirmation, current alert summary, nearby weather overview, and action to explore risks.
- **Main action:** Set or confirm location
- **Leads to:** Risk overview

**Risk overview**

- **User type:** At-risk resident
- **Purpose:** Present the relevant nearby natural disasters and explain the immediate level of risk.
- **Elements:** List or map of nearby risks, disaster type, severity or status, affected area, and an update time.
- **Main action:** Open a disaster
- **Leads to:** Disaster detail

**Disaster detail**

- **User type:** At-risk resident
- **Purpose:** Help the user understand what could happen and what action is useful now.
- **Elements:** Disaster name, location, summary, expected timing, relevant storm or hazard information, and a call to prepare.
- **Main action:** Start preparation
- **Leads to:** Preparation checklist

**Alert**

- **User type:** At-risk resident
- **Purpose:** Surface a nearby warning prominently enough for the user to act.
- **Elements:** Alert title, severity, affected area, concise instruction, update time, and options to view details or close.
- **Main action:** View preparation steps
- **Leads to:** Preparation checklist

**Preparation checklist**

- **User type:** At-risk resident or preparedness planner
- **Purpose:** Convert warning information into an understandable, trackable plan.
- **Elements:** Checklist items for food, water, battery or power backup, shelter, progress status, and final reminder.
- **Main action:** Mark a preparation step complete
- **Leads to:** Prepared state or updated checklist

**Prepared state**

- **User type:** At-risk resident
- **Purpose:** Confirm that essential steps are complete and keep the user informed about further changes.
- **Elements:** Completion summary, remaining steps, latest disaster update, and option to return to the risk overview.
- **Main action:** Review remaining or completed steps
- **Leads to:** Risk overview

## Features

**Must-have (MVP):**

- Location setup and saved location
- Nearby natural-disaster or severe-weather overview
- Disaster details with affected area and clear preparation guidance
- In-app warning states with an alert notification
- Preparation checklist for food, water, battery or power backup, and shelter
- Checklist progress that remains visible during the session
- Current update time and a way to refresh weather information

**Nice to have, but not MVP:**

- Notifications about international news or distant weather events
- Notifications for every natural-disaster type
- Detailed shelter recommendations based on the exact hazard and local guidance
- Advice for non-emergency cases such as ordinary rain or snow
- Sharing the checklist or alert with others
- Historical natural-disaster information

**Out of scope:**

- Emergency dispatch, rescue coordination, or live evacuation routing
- Personalized medical, insurance, or legal advice
- Direct replacement of official emergency services or local government alerts
- Fully automated response actions
- Native iOS or Android apps

## Data

- **Location:** User-entered area, city, or coordinates plus a saved-location preference
- **Weather risk:** Disaster or hazard type, affected area, severity or status, expected timing, summary, and last-updated time
- **Alert:** Alert title, concise instruction, severity, location, timestamp, and read or dismissed state
- **Preparation checklist:** Item name, category, completion state, and an overall completion status
- **Weather source response:** External provider data needed to display the hazard, location, and refresh timestamp

## Technical requirements

- Responsive Next.js web app using the App Router
- Mobile-width-first layout and accessible controls
- Browser geolocation may be used with explicit user permission; manual location entry must remain available
- External weather or natural-disaster data provider, such as NOAA/NWS or a comparable API
- Data refresh state and clear loading, unavailable, and stale-data behavior
- Browser notifications only after the user grants permission
- User location and preferences stored only when required for the MVP experience
- No API keys or credentials in client-side source code
- Deployment on Vercel

## Success criteria

- A person outside the team completes the core flow without help
- A new user can set a location and identify whether an alert exists in under 1 minute
- A user can open an alert and reach the matching preparation checklist in 2 interactions or fewer
- A user can mark all four MVP checklist categories complete and see an accurate prepared status
- 8 of 10 test participants understand the current risk and next action without assistance
- The app clearly indicates loading, success, stale data, or unavailable data for any external weather source

## Milestones

**Milestone 1: Home and location**

- **What gets built:** The phone-first home screen, location entry or confirmation, and nearby-risk summary
- **Done when:** A user can open the app, set or confirm a location, and see a risk state

**Milestone 2: Risk discovery**

- **What gets built:** Nearby risk overview, disaster detail screen, and refresh or update status
- **Done when:** A user can move from the location view to a specific disaster and understand the affected area and risk

**Milestone 3: Alert experience**

- **What gets built:** Prominent alert state, alert content, and navigation to preparation guidance
- **Done when:** A user can receive or open an alert and identify the immediate recommended action

**Milestone 4: Preparation checklist**

- **What gets built:** Food, water, battery or power backup, and shelter checklist with completion state
- **Done when:** A user can mark steps complete and see a correct prepared or remaining-status summary

**Milestone 5: MVP polish and testing**

- **What gets built:** Loading and error states, accessibility pass, responsive layout, and end-to-end core-flow test
- **Done when:** A person outside the team completes the core flow without help and the success criteria are met

## Assumptions and risks

- **Riskiest assumption:** The MVP notifications pop up with enough timing for a user to prepare, and users will understand the alert and act on the checklist.
- Users trust location-specific hazard information more than general weather news.
- Browser permissions for location and notifications will not always be granted.
- External alert feeds may be delayed, unavailable, or lack consistent formatting.
- A simple checklist can be useful without reproducing every local emergency instruction.
- Users may be in a low-connectivity, low-power situation, so the interface must stay lightweight and preserve visible progress.
- General weather icons or a map alone may not communicate risk or next action clearly enough.

## Open questions

- Which weather or emergency-data API will provide the most reliable coverage for the launch area?
- Will the MVP support one saved location or several locations?
- Which browser notification behavior is feasible and appropriate for the delivery target?
- How should the app distinguish official guidance, recent updates, and stale or unavailable data?
- Should the prepared state persist across page reloads and browser sessions?
- Which geographic scope will be used for the first release?
