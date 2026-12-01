# DisasterReady UI Flow

This note describes the current wireframe-inspired experience implemented on the
home page in [`app/page.tsx`](../app/page.tsx). It is a UI prototype, not a live
weather or news service.

## Flow at a glance

```text
Welcome
  ├─ Let's Go! → request browser location permission → Weather News
  └─ Enter a location instead → Weather News with the location form open

Weather News
  ├─ Select a local story → Story details → Go Back → Weather News
  ├─ Select the international sample headline → Story details → Go Back
  └─ Alert! → Sample alert dialog → Close or View details
```

## Screens and interactions

### 1. Welcome

- Introduces DisasterReady and explains why location is requested.
- **Let's Go!** is a user action that requests browser geolocation permission and
  opens the news feed. A successful request saves the returned coordinates.
- If location is unavailable or permission is denied, the feed remains
  accessible and shows a message explaining that manual entry is available.
- **Enter a location instead** opens the feed with the location form ready to
  edit. A city, area, or zip code can be saved without granting geolocation.

### 2. Weather News

- Shows the saved location and an **Edit** control in the header.
- **Weather News By You** displays the three local-risk records from
  [`lib/sample-data.ts`](../lib/sample-data.ts). Selecting a card opens that
  record's detail view.
- **International Weather News** contains the single illustrative headline
  shown in the wireframe: “Heavy rainstorm hits Italy, 2 people injured.”
  Selecting it opens its detail view. Carousel controls are disabled when there
  are not multiple stories.
- **Alert!** opens the sample hurricane alert dialog.

### 3. Story details

- Shows the selected story's headline, location, category, and summary.
- Local sample records also show the expected timing, affected area, and sample
  update time. The page reminds users to check official local guidance.
- **Go Back** returns to the feed.
- The international story is explicitly identified as unverified illustrative
  content from the wireframe.

### 4. Sample alert dialog

- Presents the storm type, what is known, and the sample preparation instruction.
- **Close alert**, the close icon, or Escape dismisses the dialog. It also closes
  automatically after 30 seconds.
- **View details** opens the first local sample story.
- The dialog identifies itself as sample content, not a live emergency warning.

## Location behavior

- The saved location is stored in browser `localStorage` under
  `disaster-ready-location`.
- Browser geolocation is only requested after the user presses **Let's Go!**.
- Manual location entry remains available if permission is denied or the browser
  does not support geolocation.

## Prototype limitations

- Weather records and alert details are fictional sample data; changing the
  saved location does not fetch or filter real local conditions.
- The international headline is a wireframe example, not verified reporting.
- There is no live weather, alert, or international news provider connected.
