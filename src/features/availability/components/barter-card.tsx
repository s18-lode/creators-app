export function BarterCard() {
  return (
    <section
      aria-labelledby="barter"
      className="flex flex-col gap-3 rounded-card border border-line p-5"
    >
      <div className="flex flex-col gap-1">
        <h2 id="barter" className="text-md font-semibold text-ink">
          Barter collaborations
        </h2>
        <p className="text-xs leading-[17px] text-muted">
          Whether brands can offer a product exchange instead of a paid deal. Based on your
          Instagram followers.
        </p>
      </div>
      <p className="flex items-center gap-2 text-sm font-medium text-ink">
        <span className="size-1.5 rounded-full bg-success" aria-hidden />
        Available to you — under 10,000 followers
      </p>
      <p className="text-2xs text-muted">
        Your AI agent never takes barter calls. You handle these yourself.
      </p>
    </section>
  );
}
