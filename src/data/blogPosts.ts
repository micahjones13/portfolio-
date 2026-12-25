export interface BlogPostMeta {
  id: number;
  title: string;
  excerpt: string;
  date: string;
  link?: string;
  slug?: string;
}

export const BLOG_POSTS: BlogPostMeta[] = [
  {
    id: 1,
    title: "My View on AI",
    excerpt: "Not a revolutionary or hot take, but this one is mine.",
    date: "2026-07-31",
    slug: "my-view-on-ai",
  },
    {
    id: 2,
    title: "Styling an Input Range to Have Different Track Heights Before and After the Thumb",
    excerpt: "A guide to styling an input range to have different track heights before and after the thumb. (Outdated - written in 2022)",
    date: "2022-04-18",
    link: "https://medium.com/astrouxds/styling-an-input-range-to-have-different-track-heights-before-and-after-the-thumb-a03975d15bd0",
  },
];

export function getPostBySlug(slug: string): BlogPostMeta | undefined {
  return BLOG_POSTS.find((post) => post.slug === slug);
}

// Date-only strings parse as UTC, so format in UTC or US readers see the day before.
export const formatPostDate = (date: string) =>
  new Date(date).toLocaleDateString(undefined, { dateStyle: 'long', timeZone: 'UTC' });
