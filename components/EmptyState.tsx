import Link from "next/link";

interface EmptyStateProps {
  icon?: string;
  title: string;
  description?: string;
  actionLabel?: string;
  actionHref?: string;
}

export default function EmptyState({
  icon = "🧶",
  title,
  description,
  actionLabel,
  actionHref
}: EmptyStateProps) {
  return (
    <div className="rounded-[2px] border border-border bg-surface p-10 text-center dark:bg-surface-dark">
      <span className="text-3xl" aria-hidden="true">{icon}</span>
      <p className="mt-3 font-heading text-xl">{title}</p>
      {description && <p className="mt-2 text-sm text-ink-secondary">{description}</p>}
      {actionLabel && actionHref && (
        <Link href={actionHref} className="btn btn-primary mt-5">
          {actionLabel}
        </Link>
      )}
    </div>
  );
}
