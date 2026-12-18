import { PhoneIcon, VideoCameraIcon } from "@phosphor-icons/react";

import type { CallType } from "@/types/domain";

export const callTypeLabel = (type: CallType) => (type === "video" ? "Video" : "Voice");

export function CallTypeIcon({ type, className }: { type: CallType; className?: string }) {
  const Icon = type === "video" ? VideoCameraIcon : PhoneIcon;
  return <Icon className={className} aria-hidden />;
}
