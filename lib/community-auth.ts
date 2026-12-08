export const communitySessionCookieName = "disasterready_session";

const sessionDurationMs = 5 * 24 * 60 * 60 * 1000;
const sessionDurationSeconds = sessionDurationMs / 1000;

export function getCommunitySessionCookie(request: Request) {
  const cookieHeader = request.headers.get("cookie");
  if (!cookieHeader) return null;

  const cookiePrefix = `${communitySessionCookieName}=`;
  const matchingCookie = cookieHeader
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(cookiePrefix));

  return matchingCookie ? matchingCookie.slice(cookiePrefix.length) : null;
}

export function serializeCommunitySessionCookie(value: string) {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  return `${communitySessionCookieName}=${value}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${sessionDurationSeconds}${secure}`;
}
