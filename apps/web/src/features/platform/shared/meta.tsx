import { BadgeCheck, type LucideIcon, Mail, MessageCircle, MessageSquareText } from "lucide-react";
import { cn } from "@/lib/cn";
import type { Channel, Stage } from "../model";

/** Colour and icon for each channel. Colour only marks things; text stays in the ink colour. */
export const channelMeta: Record<
  Channel,
  { icon: LucideIcon; text: string; tint: string; dot: string; note: string }
> = {
  WhatsApp: {
    icon: MessageCircle,
    text: "text-whatsapp",
    tint: "bg-whatsapp/15",
    dot: "bg-whatsapp",
    note: "Read receipts, buttons and 24-hour reply windows",
  },
  Email: {
    icon: Mail,
    text: "text-email",
    tint: "bg-email/15",
    dot: "bg-email",
    note: "The only channel with a subject line",
  },
  SMS: {
    icon: MessageSquareText,
    text: "text-sms",
    tint: "bg-sms/18",
    dot: "bg-sms",
    note: "Reaches every phone, billed in 160-character parts",
  },
  RCS: {
    icon: BadgeCheck,
    text: "text-rcs",
    tint: "bg-rcs/15",
    dot: "bg-rcs",
    note: "Rich cards and buttons in the phone's own messages app",
  },
};

export const stageMeta: Record<Stage, { dot: string; tint: string; bar: string; hint: string }> = {
  New: {
    dot: "bg-stage-new",
    tint: "bg-stage-new/15",
    bar: "border-t-stage-new",
    hint: "Just came in",
  },
  Contacted: {
    dot: "bg-stage-contacted",
    tint: "bg-stage-contacted/20",
    bar: "border-t-stage-contacted",
    hint: "We said hello",
  },
  Qualified: {
    dot: "bg-stage-qualified",
    tint: "bg-stage-qualified/15",
    bar: "border-t-stage-qualified",
    hint: "A real need and budget",
  },
  Proposal: {
    dot: "bg-stage-proposal",
    tint: "bg-stage-proposal/18",
    bar: "border-t-stage-proposal",
    hint: "Price is with them",
  },
  Won: {
    dot: "bg-stage-won",
    tint: "bg-stage-won/15",
    bar: "border-t-stage-won",
    hint: "Signed up",
  },
  Lost: {
    dot: "bg-stage-lost",
    tint: "bg-stage-lost/18",
    bar: "border-t-stage-lost",
    hint: "Not this time",
  },
};

export function ChannelIcon({ channel, className }: { channel: Channel; className?: string }) {
  const { icon: Icon, text } = channelMeta[channel];
  return <Icon aria-hidden className={cn("size-4 shrink-0", text, className)} />;
}

export function StageDot({ stage }: { stage: Stage }) {
  return (
    <span aria-hidden className={cn("size-2.5 shrink-0 rounded-full", stageMeta[stage].dot)} />
  );
}
