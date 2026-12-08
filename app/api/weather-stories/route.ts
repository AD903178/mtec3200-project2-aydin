import type {
  LiveWeatherStory,
  StoryFilter,
  WeatherStoriesResponse,
} from "../../../lib/weather-news";

const sourceCacheSeconds = 240;
const sourceTimeoutMs = 12000;

type SourceResult = {
  stories: LiveWeatherStory[];
  error: string | null;
};

function asObject(value: unknown): Record<string, unknown> | null {
  return typeof value === "object" && value !== null
    ? (value as Record<string, unknown>)
    : null;
}

function text(value: unknown, maxLength = 1000): string | null {
  if (typeof value !== "string") return null;
  const normalized = value.replace(/\s+/g, " ").trim();
  return normalized ? normalized.slice(0, maxLength) : null;
}

function externalUrl(value: unknown): string | null {
  if (typeof value !== "string") return null;

  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:"
      ? url.toString()
      : null;
  } catch {
    return null;
  }
}

function localFilters(event: string): StoryFilter[] {
  const normalized = event.toLowerCase();

  if (/hurricane|tropical|cyclone/.test(normalized)) {
    return ["Storms", "Hurricanes"];
  }
  if (/flood|inundation/.test(normalized)) return ["Floods"];
  if (/tornado/.test(normalized)) return ["Severe storms", "Tornadoes"];
  if (/wildfire|fire weather|red flag/.test(normalized)) return ["Wildfires"];
  if (/heat|excessive temperature/.test(normalized)) return ["Heat"];
  if (/snow|winter|ice|freeze|blizzard/.test(normalized)) {
    return ["Winter weather"];
  }
  if (/storm|wind/.test(normalized)) return ["Storms", "Severe storms"];
  return [];
}

async function fetchLocalStories(
  latitude: number,
  longitude: number
): Promise<LiveWeatherStory[]> {
  const url = new URL("https://api.weather.gov/alerts/active");
  url.searchParams.set("point", `${latitude},${longitude}`);

  const response = await fetch(url, {
    headers: {
      Accept: "application/geo+json",
      "User-Agent": "DisasterReady/1.0 (school weather preparedness project)",
    },
    signal: AbortSignal.timeout(sourceTimeoutMs),
    next: { revalidate: sourceCacheSeconds },
  });

  if (!response.ok) {
    throw new Error(`NOAA/NWS returned HTTP ${response.status}.`);
  }

  const payload: unknown = await response.json();
  const features = asObject(payload)?.features;
  if (!Array.isArray(features)) {
    throw new Error("NOAA/NWS returned an unexpected alert response.");
  }

  return features.flatMap((feature): LiveWeatherStory[] => {
    const featureData = asObject(feature);
    const properties = asObject(featureData?.properties);
    if (!featureData || !properties) return [];

    const alertId = text(featureData.id) ?? text(properties.id);
    const sourceUrl = externalUrl(alertId);
    const event = text(properties.event, 100) ?? "Weather alert";
    if (!alertId || !sourceUrl) return [];
    const sourceHost = new URL(sourceUrl).hostname;
    if (sourceHost !== "weather.gov" && !sourceHost.endsWith(".weather.gov")) {
      return [];
    }

    const headline =
      text(properties.headline, 240) ?? event;
    const summary =
      text(properties.description, 700) ??
      text(properties.instruction, 700) ??
      headline;

    return [
      {
        id: `noaa-${alertId}`,
        title: headline,
        summary,
        location:
          text(properties.areaDesc, 180) ?? "Affected area not specified",
        label: event,
        filters: localFilters(event),
        sourceName: "NOAA/NWS",
        sourceUrl,
      },
    ];
  });
}

function regionFilter(country: string): StoryFilter[] {
  const normalized = country.trim().toLowerCase();
  const countryGroups: Record<string, StoryFilter> = {
    "united states": "Americas",
    "united states of america": "Americas",
    canada: "Americas",
    mexico: "Americas",
    brazil: "Americas",
    argentina: "Americas",
    chile: "Americas",
    colombia: "Americas",
    peru: "Americas",
    "united kingdom": "Europe",
    uk: "Europe",
    france: "Europe",
    germany: "Europe",
    italy: "Europe",
    spain: "Europe",
    portugal: "Europe",
    ukraine: "Europe",
    india: "Asia",
    china: "Asia",
    japan: "Asia",
    nepal: "Asia",
    indonesia: "Asia",
    philippines: "Asia",
    thailand: "Asia",
    pakistan: "Asia",
    "south korea": "Asia",
    australia: "Oceania",
    "new zealand": "Oceania",
    fiji: "Oceania",
    "south africa": "Africa",
    kenya: "Africa",
    nigeria: "Africa",
    egypt: "Africa",
    ghana: "Africa",
    morocco: "Africa",
  };
  const region = Object.hasOwn(countryGroups, normalized)
    ? countryGroups[normalized]
    : undefined;
  return region ? [region] : [];
}

async function fetchInternationalStories(): Promise<LiveWeatherStory[]> {
  const url = new URL("https://api.gdeltproject.org/api/v2/doc/doc");
  url.searchParams.set(
    "query",
    "(weather OR flood OR storm OR hurricane OR wildfire OR tornado OR earthquake)"
  );
  url.searchParams.set("mode", "artlist");
  url.searchParams.set("format", "json");
  url.searchParams.set("maxrecords", "20");
  url.searchParams.set("timespan", "24h");
  url.searchParams.set("sort", "datedesc");

  const response = await fetch(url, {
    headers: { Accept: "application/json" },
    signal: AbortSignal.timeout(sourceTimeoutMs),
    next: { revalidate: sourceCacheSeconds },
  });

  if (!response.ok) {
    throw new Error(`GDELT returned HTTP ${response.status}.`);
  }

  const payload: unknown = await response.json();
  const articles = asObject(payload)?.articles;
  if (!Array.isArray(articles)) {
    throw new Error("GDELT returned an unexpected article response.");
  }

  return articles.flatMap((article): LiveWeatherStory[] => {
    const item = asObject(article);
    if (!item) return [];

    const title = text(item.title, 240);
    const sourceUrl = externalUrl(item.url);
    if (!title || !sourceUrl) return [];

    const domain = text(item.domain, 80);
    const country = text(item.sourcecountry, 80);

    return [
      {
        id: `gdelt-${sourceUrl}`,
        title,
        summary:
          "Live international weather-related news coverage. Open the publisher's article for details; this is not an official alert.",
        location: country ?? domain ?? "International",
        label: domain ?? "Weather news",
        filters: country ? regionFilter(country) : [],
        sourceName: "GDELT",
        sourceUrl,
      },
    ];
  });
}

async function captureSource(
  loadStories: () => Promise<LiveWeatherStory[]>
): Promise<SourceResult> {
  try {
    return { stories: await loadStories(), error: null };
  } catch (error) {
    return {
      stories: [],
      error:
        error instanceof Error
          ? error.message
          : "The source returned an unexpected error.",
    };
  }
}

export async function GET(request: Request) {
  const requestUrl = new URL(request.url);
  const latitudeValue = requestUrl.searchParams.get("latitude");
  const longitudeValue = requestUrl.searchParams.get("longitude");

  if ((latitudeValue === null) !== (longitudeValue === null)) {
    return Response.json(
      { error: "Provide both latitude and longitude." },
      { status: 400 }
    );
  }

  let coordinates: { latitude: number; longitude: number } | null = null;

  if (latitudeValue !== null && longitudeValue !== null) {
    const latitude = Number(latitudeValue);
    const longitude = Number(longitudeValue);

    if (
      !latitudeValue.trim() ||
      !longitudeValue.trim() ||
      !Number.isFinite(latitude) ||
      !Number.isFinite(longitude) ||
      latitude < -90 ||
      latitude > 90 ||
      longitude < -180 ||
      longitude > 180
    ) {
      return Response.json(
        { error: "Latitude or longitude is invalid." },
        { status: 400 }
      );
    }

    coordinates = { latitude, longitude };
  }

  const localRequest = coordinates
      ? captureSource(() =>
          fetchLocalStories(coordinates.latitude, coordinates.longitude)
        )
      : Promise.resolve({
          stories: [],
          error:
            "Share your location or enter latitude, longitude to load local alerts.",
        });

  const [localResult, internationalResult] = await Promise.all([
    localRequest,
    captureSource(fetchInternationalStories),
  ]);

  const result: WeatherStoriesResponse = {
    localStories: localResult.stories,
    internationalStories: internationalResult.stories,
    errors: {
      local: localResult.error,
      international: internationalResult.error,
    },
  };

  return Response.json(result, {
    headers: { "Cache-Control": "no-store" },
  });
}
