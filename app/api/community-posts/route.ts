import { Timestamp } from "firebase-admin/firestore";
import type { CommunityPost } from "../../../lib/community";
import { getCommunitySessionCookie } from "../../../lib/community-auth";
import {
  FieldValue,
  getCommunityAuth,
  getCommunityDatabase,
} from "../../../lib/firebase-admin";

const maximumTitleLength = 120;
const maximumStoryLength = 2000;
const maximumPosts = 50;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function toCommunityPost(
  id: string,
  data: Record<string, unknown>
): CommunityPost {
  const createdAt = data.createdAt;
  if (
    typeof data.title !== "string" ||
    typeof data.story !== "string" ||
    !(createdAt instanceof Timestamp)
  ) {
    throw new Error(`Community post ${id} has invalid stored data.`);
  }

  return {
    id,
    title: data.title,
    story: data.story,
    createdAt: createdAt.toDate().toISOString(),
  };
}

function parseSubmission(value: unknown) {
  if (!isRecord(value)) return null;

  const title = value.title;
  const story = value.story;
  if (typeof title !== "string" || typeof story !== "string") return null;

  const trimmedTitle = title.trim();
  const trimmedStory = story.trim();
  if (
    !trimmedTitle ||
    trimmedTitle.length > maximumTitleLength ||
    !trimmedStory ||
    trimmedStory.length > maximumStoryLength
  ) {
    return null;
  }

  return { title: trimmedTitle, story: trimmedStory };
}

export async function GET() {
  try {
    const snapshot = await getCommunityDatabase()
      .collection("communityPosts")
      .orderBy("createdAt", "desc")
      .limit(maximumPosts)
      .get();
    const posts = snapshot.docs.map((document) =>
      toCommunityPost(document.id, document.data())
    );

    return Response.json(
      { posts },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error("Community posts could not be loaded.", error);
    return Response.json(
      { error: "The community forum is unavailable. Check its Firebase setup." },
      { status: 503 }
    );
  }
}

export async function POST(request: Request) {
  let requestBody: unknown;
  try {
    requestBody = await request.json();
  } catch {
    return Response.json({ error: "The post must be valid JSON." }, { status: 400 });
  }

  const submission = parseSubmission(requestBody);
  if (!submission) {
    return Response.json(
      {
        error: `Enter a title (up to ${maximumTitleLength} characters) and story (up to ${maximumStoryLength} characters).`,
      },
      { status: 400 }
    );
  }

  const sessionCookie = getCommunitySessionCookie(request);
  if (!sessionCookie) {
    return Response.json(
      { error: "Start an anonymous session before posting." },
      { status: 401 }
    );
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

  let authorId: string;
  try {
    const decodedToken = await communityAuth.verifySessionCookie(sessionCookie);
    authorId = decodedToken.uid;
  } catch (error) {
    console.error("Firebase could not verify the anonymous session.", error);
    return Response.json(
      { error: "Your anonymous session could not be verified. Try again." },
      { status: 401 }
    );
  }

  try {
    const document = await getCommunityDatabase()
      .collection("communityPosts")
      .add({
        title: submission.title,
        story: submission.story,
        authorId,
        createdAt: FieldValue.serverTimestamp(),
      });

    return Response.json(
      {
        post: {
          id: document.id,
          ...submission,
          createdAt: new Date().toISOString(),
        } satisfies CommunityPost,
      },
      { status: 201, headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error("Community post could not be saved.", error);
    return Response.json(
      { error: "The story could not be saved. Try again." },
      { status: 503 }
    );
  }
}
