/** Grey row with the email or phone being used, plus an "Edit" link. */
export function IdentityChip({ value, onEdit }: { value: string; onEdit: () => void }) {
  return (
    <div className="flex h-14 items-center justify-between gap-3 rounded-lg bg-surface-sand px-4 text-lg leading-6">
      <span className="truncate text-ink-soft">{value}</span>
      <button
        type="button"
        onClick={onEdit}
        className="shrink-0 font-semibold text-ink hover:underline"
      >
        Edit
      </button>
    </div>
  );
}
