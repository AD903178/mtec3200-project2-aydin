export type CommunityPost = {
  id: string;
  title: string;
  story: string;
  createdAt: string;
};

export function isCommunityPost(value: unknown): value is CommunityPost {
  if (typeof value !== "object" || value === null) return false;

  const post = value as Record<string, unknown>;
  return (
    typeof post.id === "string" &&
    typeof post.title === "string" &&
    typeof post.story === "string" &&
    typeof post.createdAt === "string"
  );
}
