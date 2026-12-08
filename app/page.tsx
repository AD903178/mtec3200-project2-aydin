"use client";

import { Button } from "@/components/ui/button";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  BellRing,
  CloudRain,
  CloudSun,
  Globe2,
  MapPin,
  MessageCircle,
  RefreshCw,
  X,
} from "lucide-react";
import {
  FormEvent,
  RefObject,
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { DisasterReadyRecord, sampleDisasterRecords } from "../lib/sample-data";
import CommunityRoom from "./community/community-room";
import { isWeatherStoriesResponse } from "../lib/weather-news";
import type {
  LiveStorySource,
  LiveWeatherStory,
  StoryFilter,
} from "../lib/weather-news";

const defaultLocation = sampleDisasterRecords[0].location.label;
const locationStorageKey = "disaster-ready-location";

type Screen = "welcome" | "feed" | "article";
type FeedSection = "local" | "international";
type FeedTab = "weather" | "community";
type Story = Omit<LiveWeatherStory, "sourceName" | "sourceUrl"> & {
  sourceName?: LiveStorySource;
  sourceUrl?: string;
  record?: DisasterReadyRecord;
};

function appendNewStories(
  existingStories: Story[],
  newStories: LiveWeatherStory[]
): Story[] {
  const seenIds = new Set(existingStories.map((story) => story.id));
  const unseenStories = newStories.filter((story) => {
    if (seenIds.has(story.id)) return false;
    seenIds.add(story.id);
    return true;
  });

  return [...existingStories, ...unseenStories];
}

function getCoordinates(location: string) {
  const match = location
    .trim()
    .match(/^(-?\d+(?:\.\d+)?)\s*[, ]\s*(-?\d+(?:\.\d+)?)$/);
  if (!match) return null;

  const latitude = Number(match[1]);
  const longitude = Number(match[2]);
  if (
    !Number.isFinite(latitude) ||
    !Number.isFinite(longitude) ||
    latitude < -90 ||
    latitude > 90 ||
    longitude < -180 ||
    longitude > 180
  ) {
    return null;
  }

  return { latitude, longitude };
}

function playAlertTone(audioContext: AudioContext | null): boolean {
  if (!audioContext || audioContext.state !== "running") return false;

  try {
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    const now = audioContext.currentTime;

    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(880, now);
    oscillator.frequency.setValueAtTime(660, now + 0.22);
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(0.28, now + 0.03);
    gain.gain.setValueAtTime(0.28, now + 0.14);
    gain.gain.linearRampToValueAtTime(0, now + 0.18);
    gain.gain.setValueAtTime(0, now + 0.24);
    gain.gain.linearRampToValueAtTime(0.28, now + 0.27);
    gain.gain.setValueAtTime(0.28, now + 0.38);
    gain.gain.linearRampToValueAtTime(0, now + 0.42);
    oscillator.connect(gain);
    gain.connect(audioContext.destination);
    oscillator.start(now);
    oscillator.stop(now + 0.45);
    return true;
  } catch {
    return false;
  }
}

function getLocalStoryFilters(
  weatherType: DisasterReadyRecord["weatherRisk"]["type"]
): StoryFilter[] {
  switch (weatherType) {
    case "Hurricane":
      return ["Storms", "Hurricanes"];
    case "Flood":
      return ["Floods"];
    case "Severe storm":
      return ["Storms", "Severe storms"];
  }
}

const localStories: Story[] = sampleDisasterRecords.map((record) => ({
  id: record.id,
  title: record.alert.title,
  summary: record.weatherRisk.summary,
  location: record.alert.location,
  label: record.weatherRisk.type,
  filters: getLocalStoryFilters(record.weatherRisk.type),
  record,
}));

const additionalLocalStories: Story[] = [
  {
    id: "sample-local-flood-riverbend",
    title: "Sample: River levels rise after overnight rain",
    summary:
      "Illustrative scenario: persistent rain could raise streams and flood low roads. This is not a current forecast.",
    location: "Riverbend, Pennsylvania",
    label: "Illustrative sample",
    filters: ["Floods"],
  },
  {
    id: "sample-local-hurricane-coast",
    title: "Sample: Coastal winds strengthen ahead of a storm",
    summary:
      "Illustrative scenario: a coastal storm could bring strong winds and heavy rain. Follow official local alerts for real conditions.",
    location: "Coastal Hudson County, New Jersey",
    label: "Illustrative sample",
    filters: ["Storms", "Hurricanes"],
  },
  {
    id: "sample-local-tornado-northfield",
    title: "Sample: Severe storms bring a tornado risk",
    summary:
      "Illustrative scenario: a strong storm could produce dangerous winds. Check official alerts for current conditions.",
    location: "Northfield, Virginia",
    label: "Illustrative sample",
    filters: ["Severe storms", "Tornadoes"],
  },
  {
    id: "sample-local-wildfire-pineridge",
    title: "Sample: Dry, windy weather raises wildfire concern",
    summary:
      "Illustrative scenario: dry, windy conditions could help fires spread. Check local fire guidance and official alerts for current conditions.",
    location: "Pine Ridge (sample area)",
    label: "Illustrative sample",
    filters: ["Wildfires"],
  },
  {
    id: "sample-local-heat-southvalley",
    title: "Sample: A heat wave puts extra strain on the area",
    summary:
      "Illustrative scenario: several hot days could increase heat-related risks. Follow local health and weather guidance for current conditions.",
    location: "South Valley (sample area)",
    label: "Illustrative sample",
    filters: ["Heat"],
  },
  {
    id: "sample-local-winter-pineridge",
    title: "Sample: Snow and ice could disrupt travel",
    summary:
      "Illustrative scenario: a winter system could make roads slippery and reduce visibility. Check official forecasts for current conditions.",
    location: "Pine Ridge (sample area)",
    label: "Illustrative sample",
    filters: ["Winter weather"],
  },
];

const localFeedStories = [...localStories, ...additionalLocalStories];

const internationalStories: Story[] = [
  {
    id: "wireframe-international-rainstorm",
    title: "Sample: Heavy rainstorm scenario in Italy",
    summary:
      "Illustrative scenario: heavy rain could cause localized flooding. This is not a current report.",
    location: "Italy",
    label: "Illustrative sample",
    filters: ["Europe"],
  },
  {
    id: "sample-international-asia",
    title: "Sample: Heavy rain may affect hillside roads",
    summary:
      "Illustrative scenario in Asia: prolonged rain could raise flood and landslide concerns. This is not a current report.",
    location: "Nepal",
    label: "Illustrative sample",
    filters: ["Asia"],
  },
  {
    id: "sample-international-africa",
    title: "Sample: Seasonal rains may raise river levels",
    summary:
      "Illustrative scenario in Africa: persistent rain could lead to localized flooding. This is not a current report.",
    location: "Kenya",
    label: "Illustrative sample",
    filters: ["Africa"],
  },
  {
    id: "sample-international-americas",
    title: "Sample: Tropical storm brings heavy-rain scenario",
    summary:
      "Illustrative scenario in the Americas: a tropical system could bring heavy rain and strong winds. This is not a current report.",
    location: "Caribbean",
    label: "Illustrative sample",
    filters: ["Americas"],
  },
  {
    id: "sample-international-oceania",
    title: "Sample: Coastal storm scenario for Pacific islands",
    summary:
      "Illustrative scenario in Oceania: a coastal storm could bring rough seas and heavy rain. This is not a current report.",
    location: "Pacific Islands",
    label: "Illustrative sample",
    filters: ["Oceania"],
  },
];

function subscribeToLocation(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener("disasterready-location-change", callback);

  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener("disasterready-location-change", callback);
  };
}

function getStoredLocation() {
  return window.localStorage.getItem(locationStorageKey) ?? defaultLocation;
}

function getServerLocation() {
  return defaultLocation;
}

function saveLocation(location: string) {
  window.localStorage.setItem(locationStorageKey, location);
  window.dispatchEvent(new Event("disasterready-location-change"));
}

function StoryRow({
  title,
  stories,
  filters,
  section,
  scrollRef,
  onSelect,
}: {
  title: string;
  stories: Story[];
  filters: StoryFilter[];
  section: FeedSection;
  scrollRef: RefObject<HTMLDivElement | null>;
  onSelect: (story: Story) => void;
}) {
  const [selectedFilter, setSelectedFilter] = useState<StoryFilter | null>(null);
  const visibleStories = stories.filter(
    (story) =>
      selectedFilter === null || story.filters.includes(selectedFilter)
  );

  useEffect(() => {
    scrollRef.current?.scrollTo({ left: 0 });
  }, [scrollRef, selectedFilter]);

  function scrollStories(direction: "back" | "forward") {
    scrollRef.current?.scrollBy({
      left: direction === "forward" ? 280 : -280,
      behavior: "smooth",
    });
  }

  return (
    <section className="story-section" aria-label={title}>
      <div className="section-heading">
        <h2>{title}</h2>
        <div className="carousel-controls">
          <Button
            variant="outline"
            size="icon"
            aria-label={`Previous ${title.toLowerCase()}`}
            disabled={visibleStories.length < 2}
            onClick={() => scrollStories("back")}
          >
            <ArrowLeft />
          </Button>
          <Button
            variant="outline"
            size="icon"
            aria-label={`Next ${title.toLowerCase()}`}
            disabled={visibleStories.length < 2}
            onClick={() => scrollStories("forward")}
          >
            <ArrowRight />
          </Button>
        </div>
      </div>

      <div className="story-filters" role="group" aria-label={`${title} filters`}>
        <button
          className="story-filter"
          type="button"
          aria-pressed={selectedFilter === null}
          onClick={() => setSelectedFilter(null)}
        >
          All
        </button>
        {filters.map((filter) => (
          <button
            className="story-filter"
            key={filter}
            type="button"
            aria-pressed={selectedFilter === filter}
            onClick={() => setSelectedFilter(filter)}
          >
            {filter}
          </button>
        ))}
      </div>

      {visibleStories.length > 0 ? (
        <div className="story-track" ref={scrollRef} role="list">
          {visibleStories.map((story) => (
            <div className="story-track-item" key={story.id} role="listitem">
              <Button
                variant="outline"
                className="story-card"
                onClick={() => onSelect(story)}
              >
                <span className="story-art" aria-hidden="true">
                  {section === "local" ? <CloudRain /> : <Globe2 />}
                </span>
                <span className="story-card-copy">
                  <span className="story-label">
                    {story.sourceName ? `${story.sourceName} · ` : ""}
                    {story.label}
                  </span>
                  <span className="story-title">{story.title}</span>
                  <span className="story-location">{story.location}</span>
                </span>
                <ArrowRight className="story-card-arrow" aria-hidden="true" />
              </Button>
            </div>
          ))}
        </div>
      ) : (
        <p className="story-empty-state" role="status">
          No stories for {selectedFilter} yet.
        </p>
      )}
    </section>
  );
}

export default function Home() {
  const [screen, setScreen] = useState<Screen>("welcome");
  const [activeTab, setActiveTab] = useState<FeedTab>("weather");
  const [selectedSection, setSelectedSection] = useState<FeedSection>("local");
  const [selectedStory, setSelectedStory] = useState<Story | null>(null);
  const [locationMessage, setLocationMessage] = useState("");
  const [locationDraft, setLocationDraft] = useState<string | null>(null);
  const [isEditingLocation, setIsEditingLocation] = useState(false);
  const [isAlertOpen, setIsAlertOpen] = useState(false);
  const [alertTrigger, setAlertTrigger] = useState(0);
  const [alertSoundMessage, setAlertSoundMessage] = useState("");
  const [liveLocalStories, setLiveLocalStories] = useState<Story[]>([]);
  const [liveInternationalStories, setLiveInternationalStories] = useState<
    Story[]
  >([]);
  const [isRefreshingStories, setIsRefreshingStories] = useState(false);
  const [storyRefreshMessage, setStoryRefreshMessage] = useState(
    "Live stories load when the feed opens and automatically refresh every 5 minutes."
  );
  const [refreshSequence, setRefreshSequence] = useState(0);
  const storedLocation = useSyncExternalStore(
    subscribeToLocation,
    getStoredLocation,
    getServerLocation
  );
  const localStoriesRef = useRef<HTMLDivElement>(null);
  const internationalStoriesRef = useRef<HTMLDivElement>(null);
  const alertDialogRef = useRef<HTMLDialogElement>(null);
  const alertAudioContextRef = useRef<AudioContext | null>(null);
  const alertSoundIntervalRef = useRef<number | null>(null);

  const stopAlertSound = useCallback(() => {
    if (alertSoundIntervalRef.current !== null) {
      window.clearInterval(alertSoundIntervalRef.current);
      alertSoundIntervalRef.current = null;
    }
  }, []);

  const startAlertSound = useCallback(
    (audioContext: AudioContext | null): boolean => {
      stopAlertSound();
      if (!playAlertTone(audioContext) || !audioContext) return false;

      alertSoundIntervalRef.current = window.setInterval(() => {
        if (!playAlertTone(audioContext)) stopAlertSound();
      }, 600);
      return true;
    },
    [stopAlertSound]
  );

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [screen]);

  useEffect(() => {
    if (screen !== "feed" || activeTab !== "weather") return;

    let isActive = true;
    let requestInProgress = false;
    const controller = new AbortController();
    const coordinates = getCoordinates(storedLocation);

    async function refreshLiveStories() {
      if (requestInProgress) return;
      requestInProgress = true;
      setIsRefreshingStories(true);
      setStoryRefreshMessage("Checking NOAA/NWS and GDELT for new stories...");

      try {
        const query = new URLSearchParams();
        if (coordinates) {
          query.set("latitude", String(coordinates.latitude));
          query.set("longitude", String(coordinates.longitude));
        }

        const queryString = query.size > 0 ? `?${query.toString()}` : "";
        const response = await fetch(`/api/weather-stories${queryString}`, {
          cache: "no-store",
          signal: controller.signal,
        });
        if (!response.ok) {
          throw new Error(`The live-story service returned HTTP ${response.status}.`);
        }

        const payload: unknown = await response.json();
        if (!isWeatherStoriesResponse(payload)) {
          throw new Error("The live-story service returned an unexpected response.");
        }
        if (!isActive) return;

        setLiveLocalStories((existing) =>
          appendNewStories(existing, payload.localStories)
        );
        setLiveInternationalStories((existing) =>
          appendNewStories(existing, payload.internationalStories)
        );

        const checkedAt = new Intl.DateTimeFormat("en-US", {
          hour: "numeric",
          minute: "2-digit",
        }).format(new Date());
        const sourceErrors = [
          payload.errors.local && `NOAA/NWS: ${payload.errors.local}`,
          payload.errors.international && `GDELT: ${payload.errors.international}`,
        ].filter((message): message is string => Boolean(message));
        const emptyFeedNotes = [
          !payload.errors.local &&
            payload.localStories.length === 0 &&
            "No active NOAA/NWS alerts were found for this location.",
          !payload.errors.international &&
            payload.internationalStories.length === 0 &&
            "No matching GDELT stories were returned.",
        ].filter((message): message is string => Boolean(message));
        const details = [...sourceErrors, ...emptyFeedNotes];

        setStoryRefreshMessage(
          `Checked at ${checkedAt}. ${
            details.length > 0
              ? `${details.join(" ")}`
              : "Live results are up to date."
          } Automatic checks repeat every 5 minutes; previously loaded and sample stories are kept.`
        );
      } catch (error) {
        if (!isActive || controller.signal.aborted) return;

        const detail =
          error instanceof Error
            ? error.message
            : "The live-story service returned an unexpected error.";
        setStoryRefreshMessage(
          `Live stories could not be refreshed: ${detail} Previously loaded and sample stories are still shown.`
        );
      } finally {
        requestInProgress = false;
        if (isActive) setIsRefreshingStories(false);
      }
    }

    void refreshLiveStories();
    const intervalId = window.setInterval(
      () => void refreshLiveStories(),
      5 * 60 * 1000
    );

    return () => {
      isActive = false;
      window.clearInterval(intervalId);
      controller.abort();
    };
  }, [activeTab, refreshSequence, screen, storedLocation]);

  useEffect(() => {
    if (screen !== "feed" || activeTab !== "weather") return;

    const intervalId = window.setInterval(() => {
      setIsAlertOpen(true);
      setAlertTrigger((trigger) => trigger + 1);
      if (!startAlertSound(alertAudioContextRef.current)) {
        setAlertSoundMessage(
          "The alert appeared, but browser audio is unavailable. Use the Alert! button after interacting with the page to enable sound."
        );
      }
    }, 60 * 1000);

    return () => window.clearInterval(intervalId);
  }, [activeTab, screen, startAlertSound]);

  useEffect(() => {
    const dialog = alertDialogRef.current;
    if (!isAlertOpen) {
      stopAlertSound();
      if (dialog?.open) dialog.close();
      return;
    }
    if (!dialog) return;

    if (!dialog.open) {
      dialog.showModal();
    }

    const timeoutId = window.setTimeout(() => setIsAlertOpen(false), 15000);
    return () => window.clearTimeout(timeoutId);
  }, [alertTrigger, isAlertOpen, stopAlertSound]);

  function prepareAlertSound(): Promise<AudioContext | null> {
    if (typeof window.AudioContext === "undefined") {
      setAlertSoundMessage(
        "Alert sound is not supported by this browser. The visual alert will still appear."
      );
      return Promise.resolve(null);
    }

    try {
      let audioContext = alertAudioContextRef.current;
      if (!audioContext || audioContext.state === "closed") {
        audioContext = new window.AudioContext();
        alertAudioContextRef.current = audioContext;
      }

      return audioContext
        .resume()
        .then(() => {
          if (audioContext.state !== "running") {
            setAlertSoundMessage(
              "Browser audio is blocked. Check your browser or device sound settings."
            );
            return null;
          }

          setAlertSoundMessage("");
          return audioContext;
        })
        .catch(() => {
          setAlertSoundMessage(
            "Browser audio is blocked. Check your browser or device sound settings."
          );
          return null;
        });
    } catch {
      setAlertSoundMessage(
        "Alert sound could not be enabled. The visual alert will still appear."
      );
      return Promise.resolve(null);
    }
  }

  function openAlert() {
    setIsAlertOpen(true);
    setAlertTrigger((trigger) => trigger + 1);

    if (alertAudioContextRef.current?.state === "running") {
      if (!startAlertSound(alertAudioContextRef.current)) {
        setAlertSoundMessage("Alert sound could not be played.");
      }
      return;
    }

    void prepareAlertSound().then((audioContext) => {
      if (alertDialogRef.current?.open && !startAlertSound(audioContext)) {
        setAlertSoundMessage("Alert sound could not be played.");
      }
    });
  }

  function requestLocation() {
    if (!navigator.geolocation) {
      setLocationMessage(
        "Location sharing is unavailable. Enter a location manually; live local alerts need coordinates."
      );
      return;
    }

    setLocationMessage("Waiting for location permission...");
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const coordinates = `${coords.latitude.toFixed(4)}, ${coords.longitude.toFixed(4)}`;
        saveLocation(coordinates);
        setLocationMessage("Coordinates saved. Checking for live NOAA/NWS alerts.");
      },
      () => {
        setLocationMessage(
          "Location was not shared. You can enter a location manually; international news remains available."
        );
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 }
    );
  }

  function startExperience() {
    void prepareAlertSound();
    setScreen("feed");
    requestLocation();
  }

  function openManualLocation() {
    void prepareAlertSound();
    setScreen("feed");
    setIsEditingLocation(true);
    setLocationMessage("");
  }

  function saveManualLocation(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextLocation = locationDraft?.trim() ?? storedLocation;

    if (!nextLocation) {
      setLocationMessage("Enter a city, area, or zip code.");
      return;
    }

    saveLocation(nextLocation);
    setLocationDraft(null);
    setIsEditingLocation(false);
    setLocationMessage(
      "Location saved. Enter latitude, longitude for live NOAA/NWS alerts; international news does not need your location."
    );
  }

  function openStory(story: Story, section: FeedSection) {
    setSelectedStory(story);
    setSelectedSection(section);
    setScreen("article");
  }

  function goBackToFeed() {
    setScreen("feed");
  }

  return (
    <main className="app-shell">
      {screen === "welcome" && (
        <section className="welcome-screen" aria-labelledby="welcome-heading">
          <div className="welcome-brand">
            <span className="brand-icon" aria-hidden="true">
              <CloudSun />
            </span>
            <span>DisasterReady</span>
          </div>

          <div className="welcome-panel">
            <div className="welcome-main">
              <p className="eyebrow">Weather, made clearer</p>
              <h1 id="welcome-heading">
                Welcome to
                <br />
                <span>DisasterReady.</span>
              </h1>
              <Button className="welcome-button" onClick={startExperience}>
                Let&apos;s Go!
                <ArrowRight />
              </Button>
              <button
                className="manual-location-link"
                type="button"
                onClick={openManualLocation}
              >
                Enter a location instead
              </button>
            </div>

            <p className="location-consent">
              <span aria-hidden="true">*</span>
              By pressing &ldquo;Let&apos;s Go!&rdquo;, you agree to let us use your
              location to provide weather information. You can choose not to share
              it and enter a location manually.
            </p>
          </div>
        </section>
      )}

      {screen === "feed" && (
        <div className="feed-screen">
          <header className="feed-header">
            <Link className="feed-brand" href="/" aria-label="DisasterReady home">
              <span className="brand-icon" aria-hidden="true">
                <CloudSun />
              </span>
              <span>DisasterReady</span>
            </Link>
            <nav className="feed-tabs" aria-label="Main sections">
              <Button
                className="feed-tab"
                variant="ghost"
                aria-current={activeTab === "weather" ? "page" : undefined}
                onClick={() => setActiveTab("weather")}
              >
                <CloudRain aria-hidden="true" />
                Weather news
              </Button>
              <Button
                className="feed-tab"
                variant="ghost"
                aria-current={activeTab === "community" ? "page" : undefined}
                onClick={() => setActiveTab("community")}
              >
                <MessageCircle aria-hidden="true" />
                Community
              </Button>
            </nav>
            <div className="header-actions">
              {isEditingLocation ? (
                <form className="location-edit-form" onSubmit={saveManualLocation}>
                  <label className="sr-only" htmlFor="manual-location">
                    City, area, or zip code
                  </label>
                  <input
                    id="manual-location"
                    value={locationDraft ?? storedLocation}
                    onChange={(event) => setLocationDraft(event.target.value)}
                    autoComplete="postal-code"
                  />
                  <Button type="submit" size="sm">
                    Save
                  </Button>
                </form>
              ) : (
                <div className="location-summary">
                  <MapPin aria-hidden="true" />
                  <span>{storedLocation}</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setIsEditingLocation(true)}
                  >
                    Edit
                  </Button>
                </div>
              )}
              <Button
                className="alert-open-button"
                onClick={openAlert}
                aria-haspopup="dialog"
              >
                <BellRing />
                <span>Alert!</span>
              </Button>
            </div>
          </header>

          {activeTab === "weather" ? (
            <div className="feed-content">
            <div className="feed-intro">
              <p className="eyebrow">Local updates &amp; weather stories</p>
              <h1>Weather News</h1>
              <p>
                Browse location-based NOAA/NWS alerts and international
                weather-related news alongside the sample stories.
              </p>
              </div>

            {locationMessage && (
              <p className="feed-message" role="status">
                {locationMessage}
              </p>
            )}

            <div className="story-refresh-panel">
              <p className="story-refresh-status" role="status" aria-live="polite">
                {storyRefreshMessage}
              </p>
              <Button
                className="story-refresh-button"
                variant="outline"
                size="sm"
                disabled={isRefreshingStories}
                onClick={() => setRefreshSequence((sequence) => sequence + 1)}
              >
                <RefreshCw aria-hidden="true" />
                {isRefreshingStories ? "Refreshing..." : "Refresh stories"}
              </Button>
            </div>

            <StoryRow
              title="Weather News By You"
              stories={[...localFeedStories, ...liveLocalStories]}
              filters={[
                "Storms",
                "Hurricanes",
                "Floods",
                "Severe storms",
                "Tornadoes",
                "Wildfires",
                "Heat",
                "Winter weather",
              ]}
              section="local"
              scrollRef={localStoriesRef}
              onSelect={(story) => openStory(story, "local")}
            />
            <StoryRow
              title="International Weather News"
              stories={[...internationalStories, ...liveInternationalStories]}
              filters={["Europe", "Asia", "Africa", "Americas", "Oceania"]}
              section="international"
              scrollRef={internationalStoriesRef}
              onSelect={(story) => openStory(story, "international")}
            />

            <p className="sample-note">
              NOAA/NWS stories are official U.S. alerts. GDELT links to external
              reporting and is not an official alert source. Clearly labeled
              sample stories are not live news or forecasts.
            </p>
          </div>
          ) : (
          <CommunityRoom />
          )}

          <dialog
            className="alert-dialog"
            ref={alertDialogRef}
            aria-labelledby="alert-title"
            onCancel={() => setIsAlertOpen(false)}
            onClose={() => setIsAlertOpen(false)}
          >
            <div className="alert-dialog-top">
              <span className="alert-dialog-icon" aria-hidden="true">
                <BellRing />
              </span>
              <Button
                variant="ghost"
                size="icon"
                className="dialog-close"
                aria-label="Close alert"
                onClick={() => setIsAlertOpen(false)}
              >
                <X />
              </Button>
            </div>
            <p className="eyebrow">Sample weather alert</p>
            <h2 id="alert-title">Sample: a storm is approaching</h2>
            <dl className="alert-facts">
              <div>
                <dt>What kind of storm is this?</dt>
                <dd>{sampleDisasterRecords[0].weatherRisk.type}</dd>
              </div>
              <div>
                <dt>Here&apos;s what we know</dt>
                <dd>{sampleDisasterRecords[0].weatherRisk.summary}</dd>
              </div>
              <div>
                <dt>What to do in this situation?</dt>
                <dd>{sampleDisasterRecords[0].alert.instruction}</dd>
              </div>
            </dl>
            <p className="dialog-sample-note">
              Illustrative alert using sample data; not a live emergency warning.
              This popup repeats every minute while the feed is open and closes
              after 15 seconds. Its sound repeats until the popup closes.
            </p>
            {alertSoundMessage && (
              <p className="dialog-sample-note" role="status">
                {alertSoundMessage}
              </p>
            )}
            <div className="dialog-actions">
              <Button variant="outline" onClick={() => setIsAlertOpen(false)}>
                Close alert
              </Button>
              <Button
                onClick={() => {
                  setIsAlertOpen(false);
                  openStory(localStories[0], "local");
                }}
              >
                View details
                <ArrowRight />
              </Button>
            </div>
          </dialog>
        </div>
      )}

      {screen === "article" && selectedStory && (
        <article className="article-screen">
          <header className="article-header">
            <Button variant="outline" onClick={goBackToFeed}>
              <ArrowLeft />
              Go Back
            </Button>
            <Link className="feed-brand" href="/" aria-label="DisasterReady home">
              <span className="brand-icon" aria-hidden="true">
                <CloudSun />
              </span>
              <span>DisasterReady</span>
            </Link>
            <span className="article-header-spacer" aria-hidden="true" />
          </header>

          <div className="article-content">
            <p className="eyebrow">
              {selectedSection === "local"
                ? "Weather News By You"
                : "International Weather News"}
            </p>
            <h1>{selectedStory.title}</h1>
            <div className="article-meta">
              <span>
                <MapPin aria-hidden="true" />
                {selectedStory.location}
              </span>
              <span>
                {selectedStory.sourceName
                  ? `${selectedStory.sourceName} · `
                  : ""}
                {selectedStory.label}
              </span>
            </div>

            <div className="article-layout">
              <section className="article-copy" aria-label="Story details">
                <p className="article-lead">{selectedStory.summary}</p>
                {selectedStory.record ? (
                  <>
                    <p>{selectedStory.record.weatherRisk.expectedTiming}.</p>
                    <p>
                      Affected area: {selectedStory.record.weatherRisk.affectedArea}.
                      Check official local guidance for current instructions.
                    </p>
                    <div className="article-status">
                      <span className="status-dot" />
                      Sample update{" "}
                      {new Intl.DateTimeFormat("en-US", {
                        hour: "numeric",
                        minute: "2-digit",
                      }).format(new Date(selectedStory.record.weatherRisk.lastUpdated))}
                    </div>
                  </>
                ) : selectedStory.sourceUrl ? (
                  <>
                    <p className="sample-note">
                      {selectedStory.sourceName === "NOAA/NWS"
                        ? "This alert may have changed or expired since it was fetched. Confirm its current status with NOAA/NWS."
                        : "This is an external news article, not official emergency guidance. Check local authorities for current instructions."}
                    </p>
                    <a
                      className="article-source-link"
                      href={selectedStory.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Read the original from {selectedStory.sourceName}
                    </a>
                  </>
                ) : (
                  <p className="sample-note">
                    This is an illustrative sample story, not verified reporting
                    or a live update.
                  </p>
                )}
              </section>

              <div className="article-art" aria-hidden="true">
                <CloudRain />
                <span className="rain-line rain-line-one" />
                <span className="rain-line rain-line-two" />
                <span className="rain-line rain-line-three" />
                <span className="article-art-label">Weather update</span>
              </div>
            </div>

            <Button className="article-back-button" onClick={goBackToFeed}>
              <ArrowLeft />
              Go Back to Weather News
            </Button>
          </div>
        </article>
      )}
    </main>
  );
}
