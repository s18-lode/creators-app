export function SectionHeading({
  id,
  title,
  count,
}: {
  id?: string;
  title: string;
  count?: number;
}) {
  return (
    <h2
      id={id}
      className="flex items-center gap-2 text-2xs font-semibold tracking-[0.6px] text-muted uppercase"
    >
      {title}
      {count !== undefined && (
        <span className="rounded-full bg-surface-muted px-[7px] py-0.5 text-ink tabular-nums">
          {count}
        </span>
      )}
    </h2>
  );
}
