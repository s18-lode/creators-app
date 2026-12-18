import { ArrowLeftIcon } from "@phosphor-icons/react";

export function AuthHeading({ title, subtitle }: { title: string; subtitle?: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <h1 className="text-xl leading-7 font-medium text-ink-soft">{title}</h1>
      {subtitle && <p className="text-lg leading-6 text-muted">{subtitle}</p>}
    </div>
  );
}

export function BackButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Back"
      className="-m-1 self-start rounded-md p-1 text-ink-soft hover:bg-surface-muted"
    >
      <ArrowLeftIcon className="size-4" />
    </button>
  );
}
