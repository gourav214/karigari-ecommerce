import Breadcrumbs from "./Breadcrumbs";

export default function PageHeader({
  eyebrow,
  title,
  intro,
  crumbs
}: {
  eyebrow: string;
  title: string;
  intro?: string;
  crumbs?: { name: string; path: string }[];
}) {
  return (
    <div className="max-w-2xl">
      {crumbs && <Breadcrumbs items={crumbs} />}
      <span className="eyebrow">{eyebrow}</span>
      <h1 className="mt-4 font-heading text-4xl leading-[1.1] text-primary-dark sm:text-5xl">
        {title}
      </h1>
      {intro && <p className="mt-5 text-[15px] leading-relaxed text-ink-secondary">{intro}</p>}
    </div>
  );
}
