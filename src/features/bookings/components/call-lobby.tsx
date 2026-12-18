"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeftIcon,
  MicrophoneIcon,
  MicrophoneSlashIcon,
  PhoneDisconnectIcon,
  VideoCameraIcon,
  VideoCameraSlashIcon,
} from "@phosphor-icons/react";

import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { PageContainer } from "@/features/dashboard/components/page-header";
import { useNow } from "@/hooks/use-now";
import { formatDuration, formatTime } from "@/lib/format";
import { firstName } from "@/lib/utils";

import { getCallPhase, joinOpensAt, minutesUntil } from "../call-timing";
import { useBookings } from "../queries";
import { callTypeLabel } from "./call-meta";
import { BookingsSkeleton } from "./states";

// The lobby isn't designed in the file. This is a placeholder pre-join screen
// where a video SDK (Daily, LiveKit, Twilio…) would plug in.
export function CallLobby({ bookingId }: { bookingId: string }) {
  const now = useNow(5_000);
  const { data, isLoading } = useBookings();
  const [micOn, setMicOn] = useState(true);
  const [cameraOn, setCameraOn] = useState(true);
  const [joined, setJoined] = useState(false);

  const booking = [...(data?.upcoming ?? []), ...(data?.past ?? [])].find(
    (b) => b.id === bookingId,
  );

  if (isLoading) {
    return (
      <PageContainer>
        <BookingsSkeleton />
      </PageContainer>
    );
  }

  if (!booking) {
    return (
      <PageContainer>
        <p className="text-base">This call couldn&apos;t be found. It may have been cancelled.</p>
        <Button asChild variant="secondary" size="sm" className="self-start">
          <Link href="/dashboard/bookings">Back to Bookings</Link>
        </Button>
      </PageContainer>
    );
  }

  const phase = getCallPhase(booking, now);
  const canJoin = phase === "joinable" || phase === "live";
  const name = firstName(booking.requester.name);

  const status = {
    scheduled: `The call opens at ${formatTime(joinOpensAt(booking.startAt))}.`,
    joinable: `Starts in ${formatDuration(minutesUntil(booking.startAt, now))}. Check your camera and mic, then join.`,
    live: `${name} is waiting for you.`,
    ended: "This call has ended.",
  }[phase];

  return (
    <PageContainer>
      <Link
        href="/dashboard/bookings"
        className="flex items-center gap-1.5 self-start text-sm font-medium text-muted hover:text-ink"
      >
        <ArrowLeftIcon className="size-3.5" /> Bookings
      </Link>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="relative flex aspect-video items-center justify-center overflow-hidden rounded-card bg-ink text-white">
          {cameraOn ? (
            <p className="text-xs text-white/50">Camera preview</p>
          ) : (
            <Avatar name="You" size="lg" tone="onDark" />
          )}
          {joined && (
            <span className="absolute top-3 right-3 rounded-lg bg-white/10 px-2 py-1 text-2xs">
              {phase === "live" ? `Connected with ${name}` : `Waiting for ${name}…`}
            </span>
          )}
          <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-2">
            <Button
              size="icon"
              variant="inverse"
              pill
              onClick={() => setMicOn((on) => !on)}
              aria-label={micOn ? "Mute" : "Unmute"}
              aria-pressed={!micOn}
            >
              {micOn ? <MicrophoneIcon /> : <MicrophoneSlashIcon />}
            </Button>
            {booking.type === "video" && (
              <Button
                size="icon"
                variant="inverse"
                pill
                onClick={() => setCameraOn((on) => !on)}
                aria-label={cameraOn ? "Turn camera off" : "Turn camera on"}
                aria-pressed={!cameraOn}
              >
                {cameraOn ? <VideoCameraIcon /> : <VideoCameraSlashIcon />}
              </Button>
            )}
            {joined && (
              <Button
                size="icon"
                variant="danger"
                pill
                onClick={() => setJoined(false)}
                aria-label="Leave call"
              >
                <PhoneDisconnectIcon />
              </Button>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-4 self-start rounded-card border border-line p-5">
          <div className="flex items-center gap-3">
            <Avatar name={booking.requester.name} size="md" />
            <div>
              <p className="text-md font-semibold text-ink">{booking.requester.name}</p>
              <p className="text-xs text-muted">
                {callTypeLabel(booking.type)} · {booking.durationMin} min ·{" "}
                {formatTime(booking.startAt)}
              </p>
            </div>
          </div>
          <p className="text-sm text-muted">{status}</p>
          <Button
            block
            variant={phase === "live" ? "danger" : "primary"}
            disabled={!canJoin || joined}
            onClick={() => setJoined(true)}
          >
            {joined ? "In call" : phase === "live" ? "Join now" : "Join call"}
          </Button>
        </div>
      </div>
    </PageContainer>
  );
}
