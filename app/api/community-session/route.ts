import { getCommunityAuth } from "../../../lib/firebase-admin";
import {
  getCommunitySessionCookie,
  serializeCommunitySessionCookie,
} from "../../../lib/community-auth";
const sessionDurationMs = 5 * 24 * 60 * 60 * 1000;

function isSameOrigin(request: Request, originHeader: string) {
  try {
    const origin = new URL(originHeader);
    const requestHost =
      request.headers.get("x-forwarded-host")?.split(",")[0].trim() ??
      request.headers.get("host");
    const forwardedProtocol = request.headers
      .get("x-forwarded-proto")
      ?.split(",")[0]
      .trim();

    return (
      Boolean(requestHost) &&
      origin.host.toLowerCase() === requestHost?.toLowerCase() &&
      (!forwardedProtocol || origin.protocol === `${forwardedProtocol}:`)
    );
  } catch {
    return false;
  }
}

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (origin && !isSameOrigin(request, origin)) {
    return Response.json({ error: "Cross-origin sign-in is not allowed." }, { status: 403 });
  }

  let communityAuth: ReturnType<typeof getCommunityAuth>;
  try {
    communityAuth = getCommunityAuth();
  } catch (error) {
    console.error("Firebase anonymous sign-in is not configured.", error);
    return Response.json(
      { error: "Firebase anonymous sign-in is not configured." },
      { status: 503 }
    );
  }

  const existingSession = getCommunitySessionCookie(request);
  if (existingSession) {
    try {
      await communityAuth.verifySessionCookie(existingSession);
      return Response.json(
        { ok: true },
        { headers: { "Cache-Control": "no-store" } }
      );
    } catch {
      // Create a new anonymous session when the existing cookie is invalid or expired.
    }
  }

  const apiKey = process.env.FIREBASE_WEB_API_KEY;
  if (!apiKey) {
    return Response.json(
      { error: "FIREBASE_WEB_API_KEY is not configured on the server." },
      { status: 503 }
    );
  }

  let signInResponse: Response;
  try {
    signInResponse = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ returnSecureToken: true }),
        signal: AbortSignal.timeout(10000),
      }
    );
  } catch (error) {
    console.error("Firebase anonymous sign-in could not be reached.", error);
    return Response.json(
      { error: "Firebase anonymous sign-in is temporarily unavailable." },
      { status: 503 }
    );
  }

  if (!signInResponse.ok) {
    console.error("Firebase anonymous sign-in returned HTTP", signInResponse.status);
    return Response.json(
      { error: "Firebase could not create an anonymous session." },
      { status: 503 }
    );
  }

  let signInPayload: unknown;
  try {
    signInPayload = await signInResponse.json();
  } catch {
    return Response.json(
      { error: "Firebase returned an invalid sign-in response." },
      { status: 502 }
    );
  }

  if (
    typeof signInPayload !== "object" ||
    signInPayload === null ||
    !("idToken" in signInPayload) ||
    typeof signInPayload.idToken !== "string"
  ) {
    return Response.json(
      { error: "Firebase returned an unexpected sign-in response." },
      { status: 502 }
    );
  }

  let cookie: string;
  try {
    cookie = await communityAuth.createSessionCookie(signInPayload.idToken, {
      expiresIn: sessionDurationMs,
    });
  } catch (error) {
    console.error("Firebase anonymous session cookie could not be created.", error);
    return Response.json(
      { error: "Firebase could not create an anonymous session." },
      { status: 503 }
    );
  }

  return Response.json(
    { ok: true },
    {
      headers: {
        "Cache-Control": "no-store",
        "Set-Cookie": serializeCommunitySessionCookie(cookie),
      },
    }
  );
}
