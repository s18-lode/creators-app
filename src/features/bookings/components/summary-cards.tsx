import { BellIcon, CalendarIcon, WalletIcon } from "@phosphor-icons/react";

import { formatINR } from "@/lib/format";

type SummaryCardsProps = {
  fanRequests: number;
  brandRequests: number;
  upcomingThisWeek: number;
  nextCallLabel?: string;
  earnedThisMonth: number;
  earnedChangePct: number;
};

export function SummaryCards(props: SummaryCardsProps) {
  const month = new Intl.DateTimeFormat("en-US", { month: "short" }).format(new Date());
  const lastMonth = new Intl.DateTimeFormat("en-US", { month: "long" }).format(
    new Date(new Date().getFullYear(), new Date().getMonth() - 1, 1),
  );

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-4">
        <SummaryCard
          icon={<BellIcon />}
          label="Needs your response"
          value={String(props.fanRequests + props.brandRequests)}
          footnote={`${props.fanRequests} from fans · ${props.brandRequests} from brands`}
        />
        <SummaryCard
          icon={<CalendarIcon />}
          label="Upcoming this week"
          value={String(props.upcomingThisWeek)}
          footnote={props.nextCallLabel ? `Next: ${props.nextCallLabel}` : "Nothing booked yet"}
        />
      </div>
      <SummaryCard
        className="p-5"
        icon={<WalletIcon />}
        label={`Earned from calls · ${month}`}
        value={formatINR(props.earnedThisMonth)}
        footnote={`+${props.earnedChangePct}% vs ${lastMonth}`}
      />
    </div>
  );
}

type SummaryCardProps = {
  icon: React.ReactNode;
  label: string;
  value: string;
  footnote: string;
  className?: string;
};

function SummaryCard({ icon, label, value, footnote, className = "p-3" }: SummaryCardProps) {
  return (
    <div className={`flex flex-col gap-2 rounded-card border border-line ${className}`}>
      <p className="flex items-center gap-2 text-sm font-medium text-muted [&_svg]:size-4 [&_svg]:shrink-0">
        {icon}
        {label}
      </p>
      <p className="text-3xl font-semibold text-ink">{value}</p>
      <p className="text-xs text-subtle">{footnote}</p>
    </div>
  );
}
