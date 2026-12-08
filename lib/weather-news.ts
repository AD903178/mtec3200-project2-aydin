export const storyFilterValues = [
  "Storms",
  "Hurricanes",
  "Floods",
  "Severe storms",
  "Tornadoes",
  "Wildfires",
  "Heat",
  "Winter weather",
  "Europe",
  "Asia",
  "Africa",
  "Americas",
  "Oceania",
] as const;

export type StoryFilter = (typeof storyFilterValues)[number];
export type LiveStorySource = "NOAA/NWS" | "GDELT";

export type LiveWeatherStory = {
  id: string;
  title: string;
  summary: string;
  location: string;
  label: string;
  filters: StoryFilter[];
  sourceName: LiveStorySource;
  sourceUrl: string;
};

export type WeatherStoriesResponse = {
  localStories: LiveWeatherStory[];
  internationalStories: LiveWeatherStory[];
  errors: {
    local: string | null;
    international: string | null;
  };
};

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isStoryFilter(value: unknown): value is StoryFilter {
  return (
    typeof value === "string" &&
    storyFilterValues.some((filter) => filter === value)
  );
}

function isLiveWeatherStory(value: unknown): value is LiveWeatherStory {
  if (!isObject(value) || !Array.isArray(value.filters)) return false;

  const isAllowedSource =
    value.sourceName === "NOAA/NWS" || value.sourceName === "GDELT";
  const isSafeUrl =
    typeof value.sourceUrl === "string" &&
    /^https?:\/\//i.test(value.sourceUrl);

  return (
    typeof value.id === "string" &&
    typeof value.title === "string" &&
    typeof value.summary === "string" &&
    typeof value.location === "string" &&
    typeof value.label === "string" &&
    value.filters.every(isStoryFilter) &&
    isAllowedSource &&
    isSafeUrl
  );
}

export function isWeatherStoriesResponse(
  value: unknown
): value is WeatherStoriesResponse {
  if (
    !isObject(value) ||
    !Array.isArray(value.localStories) ||
    !Array.isArray(value.internationalStories) ||
    !isObject(value.errors) ||
    !value.localStories.every(isLiveWeatherStory) ||
    !value.internationalStories.every(isLiveWeatherStory)
  ) {
    return false;
  }

  return (
    (typeof value.errors.local === "string" ||
      value.errors.local === null) &&
    (typeof value.errors.international === "string" ||
      value.errors.international === null)
  );
}
