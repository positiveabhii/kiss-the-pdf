import Link from "next/link";

import { CATEGORY_STYLE, readingMinutes, type BlogPost } from "@/content/blog";

const formatDate = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric", timeZone: "UTC" });

/** Category pill in the category's pastel. */
export function CategoryPill({ category, className = "" }: { category: BlogPost["category"]; className?: string }) {
  return (
    <span
      className={`inline-flex w-fit items-center rounded-full border-2 border-ink px-2.5 py-0.5 font-display text-[11px] font-extrabold uppercase tracking-wide text-ink ${CATEGORY_STYLE[category].band} ${className}`}
    >
      {category}
    </span>
  );
}

export function PostCard({ post, priority = false }: { post: BlogPost; priority?: boolean }) {
  return (
    <Link
      href={`/blog/${post.slug}`}
      className="kp-card kp-card-hover group flex h-full flex-col overflow-hidden focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-lilac"
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- generated static cover */}
      <img
        src={`/blog/${post.slug}/cover.png`}
        alt=""
        width={1200}
        height={630}
        loading={priority ? "eager" : "lazy"}
        className="aspect-[1200/630] w-full border-b-2 border-ink object-cover"
      />
      <div className="flex flex-1 flex-col gap-2.5 p-5">
        <CategoryPill category={post.category} />
        <h3 className="font-display text-xl font-extrabold leading-snug tracking-tight text-ink group-hover:underline group-hover:decoration-butter group-hover:decoration-4 group-hover:underline-offset-4">
          {post.title}
        </h3>
        <p className="line-clamp-2 text-sm leading-relaxed text-ink-soft">{post.description}</p>
        <p className="mt-auto pt-2 font-display text-xs font-bold text-ink-muted">
          {formatDate(post.updated ?? post.published)} · {readingMinutes(post)} min read
        </p>
      </div>
    </Link>
  );
}

export { formatDate };
