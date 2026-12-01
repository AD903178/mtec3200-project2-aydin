export type LocationSample = {
  /** The location text a user entered or confirmed, such as a city or area name. */
  label: string;
  /** An optional saved geographic position used for nearby-risk checks. */
  coordinates: { latitude: number; longitude: number } | null;
  /** Whether this location should be remembered for the current MVP experience. */
  isSaved: boolean;
};

export type WeatherRiskSample = {
  /** The natural disaster or severe-weather type shown in the risk list. */
  type: "Hurricane" | "Flood" | "Severe storm";
  /** The geographic area expected to be affected. */
  affectedArea: string;
  /** A short readiness label that explains the immediate level of danger. */
  severity: "Watch" | "Warning" | "Advisory";
  /** When the hazard is expected to begin or remain relevant. */
  expectedTiming: string;
  /** A plain-language explanation of likely impacts. */
  summary: string;
  /** The last time the displayed weather information was refreshed. */
  lastUpdated: string;
};

export type AlertSample = {
  /** A short, prominent title for the warning. */
  title: string;
  /** The immediate instruction the user should follow. */
  instruction: string;
  /** The warning's urgency level. */
  severity: "Moderate" | "Severe" | "Extreme";
  /** The location or geographic boundary covered by the alert. */
  location: string;
  /** The time the alert was issued or last updated. */
  timestamp: string;
  /** Whether the user has opened this alert. */
  isRead: boolean;
  /** Whether the user closed this alert. */
  isDismissed: boolean;
};

export type ChecklistItemSample = {
  /** A short label describing the specific preparation step. */
  name: string;
  /** One of the four MVP preparation categories. */
  category: "Food" | "Water" | "Power" | "Shelter";
  /** Whether the user has marked this step complete. */
  isDone: boolean;
};

export type WeatherSourceResponseSample = {
  /** The name or identifier of the external weather or alert provider. */
  provider: string;
  /** Provider-specific identifier for the selected hazard or alert. */
  providerAlertId: string;
  /** The provider's returned location area. */
  locationArea: string;
  /** The provider's raw refresh timestamp. */
  refreshedAt: string;
  /** Whether the provider response is current or past its useful update window. */
  status: "current" | "stale" | "unavailable";
};

export type DisasterReadyRecord = {
  /** A stable fictional identifier for this sample record. */
  id: string;
  /** The user's entered, confirmed, or saved location. */
  location: LocationSample;
  /** The nearby natural-disaster or severe-weather hazard. */
  weatherRisk: WeatherRiskSample;
  /** The visible warning shown prominently in the app. */
  alert: AlertSample;
  /** The four-category preparation plan and its item states. */
  checklist: ChecklistItemSample[];
  /** Whether every checklist item is complete. */
  isPrepared: boolean;
  /** Sample metadata needed to display provider refresh state. */
  weatherSourceResponse: WeatherSourceResponseSample;
};

export const sampleDisasterRecords: DisasterReadyRecord[] = [
  {
    id: "sample-hurricane-coastal",
    location: {
      label: "Coastal Hudson County, New Jersey",
      coordinates: { latitude: 40.7178, longitude: -74.0431 },
      isSaved: true,
    },
    weatherRisk: {
      type: "Hurricane",
      affectedArea: "Low-lying coastal communities and barrier roads",
      severity: "Warning",
      expectedTiming: "Strong winds and flooding begin this evening",
      summary:
        "Heavy rain and storm surge may cause road flooding and prolonged power outages.",
      lastUpdated: "2026-11-24T14:30:00-05:00",
    },
    alert: {
      title: "Hurricane warning for coastal roads",
      instruction:
        "Prepare now, charge essential devices, and avoid flooded roads.",
      severity: "Extreme",
      location: "Coastal Hudson County",
      timestamp: "2026-11-24T14:30:00-05:00",
      isRead: false,
      isDismissed: false,
    },
    checklist: [
      { name: "Buy shelf-stable food for several days", category: "Food", isDone: true },
      { name: "Fill containers and bottles with drinking water", category: "Water", isDone: true },
      { name: "Charge batteries and keep a backup power bank", category: "Power", isDone: false },
      { name: "Confirm where to go if evacuation is ordered", category: "Shelter", isDone: false },
    ],
    isPrepared: false,
    weatherSourceResponse: {
      provider: "NOAA/NWS",
      providerAlertId: "example-hurricane-1001",
      locationArea: "Coastal Hudson County",
      refreshedAt: "2026-11-24T14:30:00-05:00",
      status: "current",
    },
  },
  {
    id: "sample-flood-river",
    location: {
      label: "Riverbend, Pennsylvania",
      coordinates: { latitude: 40.6023, longitude: -75.4714 },
      isSaved: true,
    },
    weatherRisk: {
      type: "Flood",
      affectedArea: "Riverfront streets and nearby basements",
      severity: "Watch",
      expectedTiming: "Flooding possible overnight into tomorrow morning",
      summary:
        "Persistent rain may overtake small streams and block low roads.",
      lastUpdated: "2026-11-24T13:45:00-05:00",
    },
    alert: {
      title: "Flood watch near the river",
      instruction:
        "Move food, supplies, and important items above the ground floor.",
      severity: "Moderate",
      location: "Riverbend and low-lying neighborhoods",
      timestamp: "2026-11-24T13:45:00-05:00",
      isRead: true,
      isDismissed: false,
    },
    checklist: [
      { name: "Move food supplies above the flood line", category: "Food", isDone: false },
      { name: "Store enough drinking water for two days", category: "Water", isDone: true },
      { name: "Keep flashlights and charged power banks ready", category: "Power", isDone: false },
      { name: "Identify a safe upper-floor meeting area", category: "Shelter", isDone: true },
    ],
    isPrepared: false,
    weatherSourceResponse: {
      provider: "NOAA/NWS",
      providerAlertId: "example-flood-2002",
      locationArea: "Riverbend, Pennsylvania",
      refreshedAt: "2026-11-24T13:45:00-05:00",
      status: "current",
    },
  },
  {
    id: "sample-storm-rural",
    location: {
      label: "Northfield, Virginia",
      coordinates: null,
      isSaved: false,
    },
    weatherRisk: {
      type: "Severe storm",
      affectedArea: "Northfield and surrounding rural roads",
      severity: "Advisory",
      expectedTiming: "Storm line expected for the next two hours",
      summary:
        "Strong winds may bring down tree branches and cause temporary power outages.",
      lastUpdated: "2026-11-24T12:10:00-05:00",
    },
    alert: {
      title: "Severe storm advisory",
      instruction:
        "Stay indoors, keep lights and phones charged, and avoid downed lines.",
      severity: "Severe",
      location: "Northfield area",
      timestamp: "2026-11-24T12:10:00-05:00",
      isRead: true,
      isDismissed: true,
    },
    checklist: [
      { name: "Check the emergency food supply", category: "Food", isDone: true },
      { name: "Prepare a sealed supply of drinking water", category: "Water", isDone: true },
      { name: "Charge phones and set aside backup batteries", category: "Power", isDone: true },
      { name: "Choose an interior room away from windows", category: "Shelter", isDone: true },
    ],
    isPrepared: true,
    weatherSourceResponse: {
      provider: "Comparable weather provider",
      providerAlertId: "example-storm-3003",
      locationArea: "Northfield, Virginia",
      refreshedAt: "2026-11-24T11:55:00-05:00",
      status: "stale",
    },
  },
];
