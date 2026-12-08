"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { Info, MessageCircle, RefreshCw, Send } from "lucide-react";
import { Button } from "../../components/ui/button";
import { isCommunityPost, type CommunityPost } from "../../lib/community";
import { ensureAnonymousSession } from "../../lib/firebase-session";

const maximumTitleLength = 120;
const maximumStoryLength = 2000;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function getResponseError(value: unknown) {
  return isRecord(value) && typeof value.error === "string"
    ? value.error
    : null;
}

function formatPostDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Recently";

  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export default function CommunityRoom() {
  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [title, setTitle] = useState("");
  const [story, setStory] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [formError, setFormError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const fetchPosts = useCallback(async () => {
    const response = await fetch("/api/community-posts", {
      cache: "no-store",
    });
    const payload: unknown = await response.json();
    if (!response.ok) {
      throw new Error(
        getResponseError(payload) ?? "Community stories could not be loaded."
      );
    }
    if (!isRecord(payload) || !Array.isArray(payload.posts)) {
      throw new Error("The community forum returned an unexpected response.");
    }

    const validPosts = payload.posts.filter(isCommunityPost);
    if (validPosts.length !== payload.posts.length) {
      throw new Error("The community forum returned an unexpected response.");
    }
    return validPosts;
  }, []);

  useEffect(() => {
    let isActive = true;

    void fetchPosts()
      .then((loadedPosts) => {
        if (isActive) setPosts(loadedPosts);
      })
      .catch((error: unknown) => {
        if (!isActive) return;
        setLoadError(
          error instanceof Error
            ? error.message
            : "Community stories could not be loaded."
        );
      })
      .finally(() => {
        if (isActive) setIsLoading(false);
      });

    return () => {
      isActive = false;
    };
  }, [fetchPosts]);

  async function refreshPosts() {
    setIsLoading(true);
    setLoadError("");

    try {
      setPosts(await fetchPosts());
    } catch (error) {
      setLoadError(
        error instanceof Error
          ? error.message
          : "Community stories could not be loaded."
      );
    } finally {
      setIsLoading(false);
    }
  }

  async function submitStory(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError("");
    setSuccessMessage("");

    const trimmedTitle = title.trim();
    const trimmedStory = story.trim();
    if (!trimmedTitle || !trimmedStory) {
      setFormError("Add a title and story before posting.");
      return;
    }

    setIsSubmitting(true);
    try {
      await ensureAnonymousSession();
      const response = await fetch("/api/community-posts", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ title: trimmedTitle, story: trimmedStory }),
      });
      const payload: unknown = await response.json();
      if (!response.ok) {
        throw new Error(
          getResponseError(payload) ?? "Your story could not be published."
        );
      }
      if (!isRecord(payload) || !isCommunityPost(payload.post)) {
        throw new Error("The community forum returned an unexpected response.");
      }

      const newPost = payload.post;
      setPosts((currentPosts) =>
        [newPost, ...currentPosts].slice(0, 50)
      );
      setTitle("");
      setStory("");
      setSuccessMessage("Your story is now visible in the community.");
    } catch (error) {
      setFormError(
        error instanceof Error
          ? error.message
          : "Your story could not be published."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="community-content" aria-labelledby="community-heading">
      <header className="community-intro">
        <p className="eyebrow">Neighbors helping neighbors</p>
        <h1 id="community-heading">Community Stories</h1>
        <p>
          Share a firsthand experience or a practical tip that could help
          someone prepare.
        </p>
      </header>

      <div className="community-layout">
        <section
          className="community-composer"
          aria-labelledby="community-compose-heading"
        >
          <div className="community-section-heading">
            <span className="community-heading-icon" aria-hidden="true">
              <MessageCircle />
            </span>
            <div>
              <h2 id="community-compose-heading">Share your story</h2>
              <p>Your post appears without a username.</p>
            </div>
          </div>

          <form className="community-form" onSubmit={submitStory}>
            <div className="community-field">
              <label htmlFor="community-title">Title</label>
              <input
                id="community-title"
                name="title"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                maxLength={maximumTitleLength}
                required
              />
              <span className="community-character-count">
                {title.length}/{maximumTitleLength}
              </span>
            </div>

            <div className="community-field">
              <label htmlFor="community-story">Your story</label>
              <textarea
                id="community-story"
                name="story"
                value={story}
                onChange={(event) => setStory(event.target.value)}
                rows={6}
                maxLength={maximumStoryLength}
                required
              />
              <span className="community-character-count">
                {story.length}/{maximumStoryLength}
              </span>
            </div>

            {(formError || successMessage) && (
              <p
                className={formError ? "community-form-message error" : "community-form-message"}
                role={formError ? "alert" : "status"}
              >
                {formError || successMessage}
              </p>
            )}

            <Button
              className="community-submit-button"
              type="submit"
              disabled={isSubmitting}
            >
              <Send aria-hidden="true" />
              {isSubmitting ? "Checking and posting..." : "Post story"}
            </Button>
          </form>

          <p className="community-posting-note">
            <Info aria-hidden="true" />
            <span>
              Stories publish without automated moderation. Avoid sharing
              private information, and rely on official sources for emergency
              guidance.
            </span>
          </p>
        </section>

        <section
          className="community-posts-section"
          aria-labelledby="community-posts-heading"
        >
          <div className="community-posts-heading">
            <div>
              <p className="eyebrow">Shared experiences</p>
              <h2 id="community-posts-heading">Latest stories</h2>
            </div>
            <Button
              variant="outline"
              className="community-refresh-button"
              disabled={isLoading}
              onClick={() => void refreshPosts()}
            >
              <RefreshCw aria-hidden="true" />
              {isLoading ? "Loading..." : "Refresh"}
            </Button>
          </div>

          {loadError ? (
            <div className="community-load-error" role="alert">
              <p>{loadError}</p>
              <p>
                Check that Firebase is configured and try refreshing the list.
              </p>
            </div>
          ) : isLoading ? (
            <p className="community-empty-state" role="status">
              Loading community stories...
            </p>
          ) : posts.length === 0 ? (
            <p className="community-empty-state" role="status">
              No stories yet. Be the first to share an experience.
            </p>
          ) : (
            <ol className="community-post-list">
              {posts.map((post) => (
                <li className="community-post" key={post.id}>
                  <div className="community-post-meta">
                    <span className="community-anonymous-avatar" aria-hidden="true">
                      <MessageCircle />
                    </span>
                    <span className="community-post-author">
                      Anonymous neighbor
                    </span>
                    <time dateTime={post.createdAt}>
                      {formatPostDate(post.createdAt)}
                    </time>
                  </div>
                  <h3>{post.title}</h3>
                  <p>{post.story}</p>
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>
    </div>
  );
}
