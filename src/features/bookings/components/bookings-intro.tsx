import Link from "next/link";
import { ArrowUpRightIcon, CalendarIcon, HandshakeIcon, RobotIcon } from "@phosphor-icons/react";

import { Button } from "@/components/ui/button";
import { Chip } from "@/components/ui/chip";

/** Shown on Bookings until the creator saves their availability for the first time. */
export function BookingsIntro() {
  return (
    <div className="flex flex-col gap-5">
      <section className="relative overflow-hidden rounded-3xl bg-ink px-6 py-10 sm:px-14 sm:py-[52px]">
        <div className="relative grid items-center gap-10 md:grid-cols-[minmax(0,1fr)_360px]">
          <div className="flex flex-col items-start gap-[18px]">
            <p className="text-xs font-semibold tracking-[2px] text-[#aaa8b4]">
              BOOKINGS · 1:1 CALLS
            </p>
            <h2 className="max-w-[492px] text-[30px] leading-9 font-semibold text-white sm:text-5xl">
              Get paid for your time, and let brands come to you
            </h2>
            <p className="max-w-[520px] text-lg leading-[25px] text-on-dark">
              Fans book paid video or voice calls with you. Brands book calls to talk collabs. You
              set the hours and prices — and approve every request.
            </p>
            <Button asChild variant="inverse" className="h-12 rounded-xl px-[22px] text-md">
              <Link href="/dashboard/bookings/availability">
                Set up bookings <ArrowUpRightIcon />
              </Link>
            </Button>
            <p className="text-sm text-on-dark-faint">
              Takes about 3 minutes. Nothing goes live until you share your link.
            </p>
          </div>

          <HeroIllustration />
        </div>
      </section>

      <section className="rounded-[20px] border border-line">
        <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-[18px] sm:px-7">
          <p className="text-xs font-semibold tracking-[1.6px] text-muted">
            GET STARTED · 2 STEPS + 1 OPTIONAL
          </p>
          <div className="flex items-center gap-2.5">
            <span className="flex gap-1" aria-hidden>
              <span className="h-1 w-7 rounded-sm bg-line" />
              <span className="h-1 w-7 rounded-sm bg-line" />
            </span>
            <span className="text-xs font-medium text-muted">0 of 2 done</span>
          </div>
        </div>
        <ol className="grid border-t border-line md:grid-cols-2">
          <SetupStep
            number={1}
            title="Set your hours & prices"
            description="Pick when people can book you and what each call costs — all on one page."
            action={
              <Button asChild size="sm">
                <Link href="/dashboard/bookings/availability">
                  <CalendarIcon /> Set hours & prices
                </Link>
              </Button>
            }
          />
          <SetupStep
            number={2}
            optional
            title="Let AI take brand calls"
            description="Your AI agent talks to brands in your voice, finds out their budget and timeline, and books you only when it fits."
            action={
              <Button asChild variant="secondary" size="sm">
                <Link href="/dashboard/brands">
                  <RobotIcon /> Set up AI agent
                </Link>
              </Button>
            }
          />
        </ol>
      </section>
    </div>
  );
}

type SetupStepProps = {
  number: number;
  title: string;
  description: string;
  action: React.ReactNode;
  optional?: boolean;
};

function SetupStep({ number, title, description, action, optional }: SetupStepProps) {
  return (
    <li className="flex flex-col items-start gap-2.5 px-6 pt-6 pb-7 not-first:border-t not-first:border-line sm:px-7 md:not-first:border-t-0 md:not-first:border-l">
      <span className="flex size-[30px] items-center justify-center rounded-lg bg-surface-muted text-sm font-semibold text-ink-soft">
        {number}
      </span>
      <h3 className="flex items-center gap-2 text-[17px] leading-[22px] font-semibold text-ink">
        {title}
        {optional && <Chip>Optional</Chip>}
      </h3>
      <p className="text-base leading-[21px] text-muted">{description}</p>
      <div className="mt-1">{action}</div>
    </li>
  );
}

function HeroIllustration() {
  return (
    <div aria-hidden className="relative hidden h-[300px] md:block">
      <span className="absolute -top-[60px] left-5 size-[420px] rounded-full border-[1.5px] border-white/[0.07]" />
      <span className="absolute top-0 left-20 size-[300px] rounded-full border-[1.5px] border-white/[0.09]" />
      <span className="absolute top-[60px] left-[140px] size-[180px] rounded-full border-[1.5px] border-white/[0.12]" />

      <div className="absolute top-[70px] left-[34px] flex w-[260px] flex-col gap-2.5 rounded-card bg-white p-4 shadow-[0_8px_24px_rgb(0_0_0/0.25)]">
        <div className="flex items-center gap-2">
          <span className="flex size-6 items-center justify-center rounded-full bg-surface-muted text-[9px] font-semibold text-ink-soft">
            P
          </span>
          <div className="flex-1">
            <p className="text-sm font-semibold text-ink">Priya Sharma</p>
            <p className="text-2xs text-muted">Video · 30 min · Thu 4:00 PM</p>
          </div>
          <span className="text-sm font-semibold text-ink">₹1,500</span>
        </div>
        <div className="grid grid-cols-2 gap-1.5 text-sm font-semibold">
          <span className="rounded-btn border border-line py-2 text-center text-ink">Decline</span>
          <span className="rounded-btn bg-ink py-2 text-center text-white">Accept</span>
        </div>
      </div>

      <span className="absolute top-[210px] left-[150px] flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1.5 text-2xs font-semibold text-ink shadow-modal">
        <HandshakeIcon className="size-3" /> Nike wants a collab call
      </span>
    </div>
  );
}
