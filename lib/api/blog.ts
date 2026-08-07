import { cache } from "react";
import { createPublicSupabase } from "@/lib/supabase/public";
import type { BlogPost } from "@/types";

const PAGE_SIZE = 9;

export async function getPublishedPosts({
  page = 1,
  category,
  search
}: {
  page?: number;
  category?: string;
  search?: string;
} = {}) {
  const supabase = createPublicSupabase();
  let query = supabase
    .from("blog_posts")
    .select("*", { count: "exact" })
    .not("published_at", "is", null)
    .lte("published_at", new Date().toISOString());

  if (category) query = query.eq("category", category);
  if (search) query = query.or(`title.ilike.%${search}%,excerpt.ilike.%${search}%`);

  const from = (page - 1) * PAGE_SIZE;
  const { data, count, error } = await query
    .order("published_at", { ascending: false })
    .range(from, from + PAGE_SIZE - 1);

  if (error) throw new Error("Could not load blog posts");

  return {
    posts: (data ?? []) as BlogPost[],
    total: count ?? 0,
    totalPages: Math.max(1, Math.ceil((count ?? 0) / PAGE_SIZE))
  };
}

// Wrapped in cache() — called from both generateMetadata and the page
// component; without memoization that's two identical queries per request.
export const getPostBySlug = cache(async (slug: string): Promise<BlogPost | null> => {
  const supabase = createPublicSupabase();
  const { data } = await supabase
    .from("blog_posts")
    .select("*")
    .eq("slug", slug)
    .not("published_at", "is", null)
    .maybeSingle();
  return data as BlogPost | null;
});

export async function getRelatedPosts(post: BlogPost, limit = 3): Promise<BlogPost[]> {
  const supabase = createPublicSupabase();
  const { data } = await supabase
    .from("blog_posts")
    .select("*")
    .not("published_at", "is", null)
    .neq("id", post.id)
    .eq("category", post.category)
    .order("published_at", { ascending: false })
    .limit(limit);

  return (data ?? []) as BlogPost[];
}

export async function getAllCategories(): Promise<string[]> {
  const supabase = createPublicSupabase();
  const { data } = await supabase
    .from("blog_posts")
    .select("category")
    .not("published_at", "is", null)
    .not("category", "is", null);

  return Array.from(new Set((data ?? []).map((p) => p.category as string)));
}
