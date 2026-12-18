import { LockIcon, PlayIcon } from "@phosphor-icons/react";

import { Avatar } from "@/components/ui/avatar";
import { fullName } from "@/hooks/use-current-user";
import type { ThemeColor, ThemeFont, User } from "@/types/domain";

import { themeColorHex, themeFontFamily } from "../theme";

// Sample content so the creator can judge colour and font. Real posts replace
// this once they publish.
const SAMPLE_POSTS = [
  { title: "5-minute morning stretch", locked: false, gradient: "from-stone-300 to-stone-400" },
  { title: "My weekly meal prep", locked: true, gradient: "from-amber-200 to-orange-300" },
  { title: "Breathwork for focus", locked: true, gradient: "from-sky-200 to-indigo-300" },
  { title: "Behind the scenes", locked: false, gradient: "from-rose-200 to-rose-300" },
];

const SAMPLE_TIERS = [
  { name: "Founding fan", price: "₹199" },
  { name: "Inner circle", price: "₹499" },
];

type WebsitePreviewProps = { user?: User; color: ThemeColor; font: ThemeFont };

export function WebsitePreview({ user, color, font }: WebsitePreviewProps) {
  const name = fullName(user) || "Your Name";
  const accent = { backgroundColor: "var(--site-accent)" };

  return (
    <div
      className="@container overflow-hidden rounded-2xl border border-line bg-white shadow-[0_8px_24px_rgb(0_0_0/0.08)]"
      style={
        {
          "--site-accent": themeColorHex(color),
          fontFamily: themeFontFamily(font),
        } as React.CSSProperties
      }
    >
      <div className="flex h-11 items-center gap-2 bg-surface-sand pl-4">
        <span className="flex gap-1.5" aria-hidden>
          {[1, 2, 3].map((dot) => (
            <span key={dot} className="size-2.5 rounded-full bg-line-strong" />
          ))}
        </span>
        <span className="ml-2 rounded-full bg-white px-3 py-[5px] font-inter text-xs leading-[15px] text-[#6c6c77]">
          creators.app/{user?.username ?? "you"}
        </span>
      </div>

      <div className="flex items-center justify-between border-b border-line px-5 py-3 text-xs">
        <nav className="flex gap-4">
          <span className="font-semibold">Home</span>
          <span className="text-muted">Exclusive</span>
        </nav>
        <div className="flex items-center gap-3">
          <span className="text-muted">Log in</span>
          <span className="rounded-lg px-3 py-1.5 font-semibold text-white" style={accent}>
            Join
          </span>
        </div>
      </div>

      <div className="grid gap-4 p-5 @xl:grid-cols-[180px_1fr_170px]">
        <div className="flex flex-col items-center rounded-xl border border-line pb-4 text-center">
          <div
            className="h-24 w-full rounded-t-xl bg-gradient-to-br from-stone-300 via-stone-400 to-stone-600"
            aria-hidden
          />
          <Avatar name={name} src={user?.avatarUrl} size="lg" className="-mt-7 ring-4 ring-white" />
          <p className="mt-2 text-sm font-semibold">{name}</p>
          <p className="px-3 text-2xs text-muted">Wellness, slow mornings and honest routines.</p>
          <div className="mt-3 flex gap-1.5 text-2xs font-semibold">
            <span className="rounded-md px-2.5 py-1 text-white" style={accent}>
              Follow
            </span>
            <span className="rounded-md border border-line px-2.5 py-1">Message</span>
          </div>
        </div>

        <div className="min-w-0">
          <div className="mb-3 flex gap-1.5 text-2xs">
            <span className="rounded-full bg-ink px-2.5 py-0.5 text-white">All</span>
            <span className="rounded-full border border-line px-2.5 py-0.5">Wellness diary</span>
            <span className="rounded-full border border-line px-2.5 py-0.5">Posts</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {SAMPLE_POSTS.map((post) => (
              <div
                key={post.title}
                className={`relative flex aspect-[4/3] items-end rounded-lg bg-gradient-to-br p-2 ${post.gradient}`}
              >
                {post.locked && (
                  <span className="absolute top-1.5 right-1.5 flex size-5 items-center justify-center rounded-full bg-black/40 text-white">
                    <LockIcon weight="fill" className="size-3" aria-label="Members only" />
                  </span>
                )}
                <span className="text-2xs font-medium text-ink/80">{post.title}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <div
            className="rounded-xl p-3 text-white"
            style={{ background: "linear-gradient(135deg, var(--site-accent), #18171d)" }}
          >
            <span className="rounded-full bg-white/20 px-2 py-0.5 text-[9px] font-semibold tracking-wide uppercase">
              Live session
            </span>
            <p className="mt-2 text-xs leading-snug font-semibold">
              Live Q&A: Building a Slow Morning Routine
            </p>
            <span className="mt-2 inline-flex items-center gap-1 rounded-md bg-white px-2 py-0.5 text-[10px] font-medium text-ink">
              <PlayIcon weight="fill" className="size-2.5" /> Remind me
            </span>
          </div>
          <p className="mt-1 text-2xs font-semibold">Subscriptions</p>
          {SAMPLE_TIERS.map((tier) => (
            <div key={tier.name} className="rounded-lg border border-line p-2 text-2xs">
              <p className="text-muted">{tier.name}</p>
              <p className="font-semibold">
                {tier.price}
                <span className="font-normal text-muted">/month</span>
              </p>
              <span
                className="mt-1.5 block rounded-md py-1 text-center text-[10px] font-semibold text-white"
                style={accent}
              >
                Subscribe
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
