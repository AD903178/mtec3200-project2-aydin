function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

export async function ensureAnonymousSession() {
  const response = await fetch("/api/community-session", {
    method: "POST",
    cache: "no-store",
    credentials: "same-origin",
  });
  const payload: unknown = await response.json();

  if (!response.ok) {
    const message =
      isRecord(payload) && typeof payload.error === "string"
        ? payload.error
        : "Anonymous sign-in could not be completed.";
    throw new Error(message);
  }
}
