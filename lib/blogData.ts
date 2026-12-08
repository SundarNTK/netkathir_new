// Cached reads of the published blog posts. The admin API calls revalidateTag(BLOG_TAG, { expire: 0 }) after every
// create / update / delete, so visitors get instant pages and still see changes straight away.
import { cacheLife, cacheTag } from "next/cache";
import { plainHtml, plainText, plainTitle } from "@/lib/plainDashes";
import { getPublishedPost, getPublishedPosts } from "@/lib/supabase";

export const BLOG_TAG = "blogs";

export async function cachedPosts() {
  "use cache";
  cacheTag(BLOG_TAG);
  cacheLife("hours");
  const posts = await getPublishedPosts();
  return posts.map((p) => ({ ...p, title: plainTitle(p.title), excerpt: plainText(p.excerpt ?? "") }));
}

export async function cachedPost(slug: string) {
  "use cache";
  cacheTag(BLOG_TAG);
  cacheLife("hours");
  const post = await getPublishedPost(slug);
  return post && { ...post, title: plainTitle(post.title), excerpt: plainText(post.excerpt ?? ""), body_html: plainHtml(post.body_html ?? "") };
}
