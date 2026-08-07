import Link from "next/link";
import Image from "next/image";
import type { BlogPost } from "@/types";

export default function BlogCard({ post }: { post: BlogPost }) {
  return (
    <article className="group overflow-hidden rounded-lg border border-transparent bg-surface shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-border hover:shadow-xl dark:bg-surface-dark">
      <Link href={`/blog/${post.slug}`} className="relative block aspect-[16/9] overflow-hidden bg-gradient-to-br from-surface-hover to-primary-50">
        {post.cover_image ? (
          <Image
            src={post.cover_image}
            alt={post.title}
            fill
            sizes="(max-width: 768px) 100vw, 33vw"
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
          />
        ) : (
          <span className="flex h-full items-center justify-center text-3xl" aria-hidden="true">📝</span>
        )}
      </Link>
      <div className="p-6">
        {post.category && (
          <span className="text-[11px] uppercase tracking-[0.08em] text-primary-dark">{post.category}</span>
        )}
        <Link href={`/blog/${post.slug}`}>
          <h3 className="mt-1.5 font-heading text-xl font-semibold leading-snug">{post.title}</h3>
        </Link>
        {post.excerpt && <p className="mt-2.5 line-clamp-2 text-sm text-ink-secondary">{post.excerpt}</p>}
        <div className="mt-4 flex items-center gap-2 text-xs text-ink-secondary">
          {post.author_name && <span>{post.author_name}</span>}
          {post.reading_time && <span>· {post.reading_time} min read</span>}
        </div>
      </div>
    </article>
  );
}
