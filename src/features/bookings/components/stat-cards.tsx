import { BroadcastIcon, TrendUpIcon } from "@phosphor-icons/react";

import { formatNumber } from "@/lib/format";
import type { BookingStats } from "@/types/domain";

// These cards use their own greys in the Figma component (#EDEDED, #757575,
// #339933), separate from the rest of the dashboard. Kept as designed.

export function StatCards({ stats }: { stats: BookingStats }) {
  const items = [
    { label: "Total live streams", value: stats.liveStreams },
    { label: "Total video calls", value: stats.videoCalls },
    { label: "Total audio calls", value: stats.audioCalls },
    { label: "Total bookings", value: stats.totalBookings },
  ];

  return (
    <div className="flex flex-col gap-6">
      <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4 xl:gap-x-6">
        {items.map(({ label, value }) => (
          <div
            key={label}
            className="flex flex-col gap-5 rounded-[7px] border border-[#ededed] bg-white px-2.5 pt-2.5 pb-6"
          >
            <div className="flex items-start gap-[5px] rounded bg-[#f5f5f5] p-1.5">
              <span className="rounded bg-[#e5deeb] p-0.5">
                <BroadcastIcon className="size-[15px] text-ink-soft" aria-hidden />
              </span>
              <div className="flex flex-col gap-[3px]">
                <dt className="text-md leading-[140%] text-[#757575]">{label}</dt>
                <dd className="text-xl leading-[140%] font-semibold text-black">
                  {formatNumber(value)}
                </dd>
              </div>
            </div>
            <p className="flex items-center gap-1 text-lg leading-[140%] font-medium text-[#339933]">
              <TrendUpIcon className="size-[17px]" aria-hidden />+{stats.weeklyChange} from last
              week
            </p>
          </div>
        ))}
      </dl>
      <hr className="border-[#ededed]" />
    </div>
  );
}
