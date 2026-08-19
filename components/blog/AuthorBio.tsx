import Image from "next/image";

export default function AuthorBio({
  name,
  avatar
}: {
  name: string | null;
  avatar: string | null;
}) {
  if (!name) return null;

  return (
    <div className="flex items-center gap-4 rounded-[2px] border border-border bg-surface p-5 dark:bg-surface-dark">
      <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-full bg-primary-light">
        {avatar && <Image src={avatar} alt={name} fill sizes="56px" className="object-cover" />}
      </div>
      <div>
        <p className="text-xs uppercase tracking-wide text-ink-secondary">Written by</p>
        <p className="font-heading text-lg font-semibold">{name}</p>
      </div>
    </div>
  );
}
