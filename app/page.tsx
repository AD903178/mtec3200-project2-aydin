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
  X,
} from "lucide-react";
import {
  FormEvent,
  RefObject,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { DisasterReadyRecord, sampleDisasterRecords } from "../lib/sample-data";

const defaultLocation = sampleDisasterRecords[0].location.label;
const locationStorageKey = "disaster-ready-location";

type Screen = "welcome" | "feed" | "article";
type FeedSection = "local" | "international";
type StoryFilter =
  | "Storms"
  | "Hurricanes"
  | "Floods"
  | "Severe storms"
  | "Tornadoes"
  | "Wildfires"
  | "Heat"
  | "Winter weather"
  | "Europe"
  | "Asia"
  | "Africa"
  | "Americas"
  | "Oceania";

type Story = {
  id: string;
  title: string;
  summary: string;
  location: string;
  label: string;
  filters: StoryFilter[];
  record?: DisasterReadyRecord;
};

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

const internationalStories: Story[] = [
  {
    id: "wireframe-international-rainstorm",
    title: "Heavy rainstorm hits Italy, 2 people injured",
    summary:
      "This is an illustrative headline from the wireframe. Live international news is not connected in this prototype.",
    location: "Italy",
    label: "Sample headline",
    filters: ["Europe"],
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
  scrollRef,
  onSelect,
}: {
  title: string;
  stories: Story[];
  filters: StoryFilter[];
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
                  {story.record ? <CloudRain /> : <Globe2 />}
                </span>
                <span className="story-card-copy">
                  <span className="story-label">{story.label}</span>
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
          No sample stories for {selectedFilter} yet.
        </p>
      )}
    </section>
  );
}

export default function Home() {
  const [screen, setScreen] = useState<Screen>("welcome");
  const [selectedSection, setSelectedSection] = useState<FeedSection>("local");
  const [selectedStory, setSelectedStory] = useState<Story | null>(null);
  const [locationMessage, setLocationMessage] = useState("");
  const [locationDraft, setLocationDraft] = useState<string | null>(null);
  const [isEditingLocation, setIsEditingLocation] = useState(false);
  const [isAlertOpen, setIsAlertOpen] = useState(false);
  const storedLocation = useSyncExternalStore(
    subscribeToLocation,
    getStoredLocation,
    getServerLocation
  );
  const localStoriesRef = useRef<HTMLDivElement>(null);
  const internationalStoriesRef = useRef<HTMLDivElement>(null);
  const alertDialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [screen]);

  useEffect(() => {
    const dialog = alertDialogRef.current;
    if (!dialog) return;

    if (isAlertOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isAlertOpen && dialog.open) {
      dialog.close();
    }

    if (!isAlertOpen) return;

    const timeoutId = window.setTimeout(() => setIsAlertOpen(false), 30000);
    return () => window.clearTimeout(timeoutId);
  }, [isAlertOpen]);

  function requestLocation() {
    if (!navigator.geolocation) {
      setLocationMessage("Location sharing is unavailable. Enter your location instead.");
      return;
    }

    setLocationMessage("Waiting for location permission...");
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const coordinates = `${coords.latitude.toFixed(4)}, ${coords.longitude.toFixed(4)}`;
        saveLocation(coordinates);
        setLocationMessage("Coordinates saved. The weather cards use illustrative sample data.");
      },
      () => {
        setLocationMessage("Location was not shared. You can enter a location manually.");
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 }
    );
  }

  function startExperience() {
    setScreen("feed");
    requestLocation();
  }

  function openManualLocation() {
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
    setLocationMessage("Location saved. The weather cards use illustrative sample data.");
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
                onClick={() => setIsAlertOpen(true)}
                aria-haspopup="dialog"
              >
                <BellRing />
                <span>Alert!</span>
              </Button>
            </div>
          </header>

          <div className="feed-content">
            <div className="feed-intro">
              <p className="eyebrow">Local updates &amp; weather stories</p>
              <h1>Weather News</h1>
              <p>
                Browse the latest sample stories for your area or explore the
                international feed.
              </p>
            </div>

            {locationMessage && (
              <p className="feed-message" role="status">
                {locationMessage}
              </p>
            )}

            <StoryRow
              title="Weather News By You"
              stories={localStories}
              filters={["Storms", "Floods"]}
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
              scrollRef={localStoriesRef}
              onSelect={(story) => openStory(story, "local")}
            />
            <StoryRow
              title="International Weather News"
              stories={internationalStories}
              filters={["Europe", "Asia", "Africa", "Americas", "Oceania"]}
              scrollRef={internationalStoriesRef}
              onSelect={(story) => openStory(story, "international")}
            />

            <p className="sample-note">
              Weather risk cards use fictional sample records. International news
              is an illustrative wireframe headline, not a live feed.
            </p>
          </div>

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
            <p className="eyebrow">Weather alert</p>
            <h2 id="alert-title">A storm is approaching!</h2>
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
              This alert closes automatically after 30 seconds.
            </p>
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
              <span>{selectedStory.label}</span>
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
                ) : (
                  <p className="sample-note">
                    This example is included to match the supplied wireframe. It is
                    not verified reporting.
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
