/**
 * Icon registry — maps the string icon names used in domain constants
 * (categories, public stages) to concrete lucide-react components, so the data
 * layer can stay free of React imports.
 */
import {
  Wind,
  Droplets,
  Zap,
  Wifi,
  Sparkles,
  KeyRound,
  DoorOpen,
  AppWindow,
  Refrigerator,
  Grid3x3,
  Square,
  Lightbulb,
  Bug,
  ShieldAlert,
  Siren,
  Building2,
  CircleParking,
  Snowflake,
  Trees,
  Wrench,
  CircleHelp,
  Inbox,
  ClipboardCheck,
  CalendarClock,
  CheckCircle2,
  type LucideIcon,
} from "lucide-react";

const REGISTRY: Record<string, LucideIcon> = {
  Wind,
  Droplets,
  Zap,
  Wifi,
  Sparkles,
  KeyRound,
  DoorOpen,
  AppWindow,
  Refrigerator,
  Grid3x3,
  Square,
  Lightbulb,
  Bug,
  ShieldAlert,
  Siren,
  Building2,
  CircleParking,
  Snowflake,
  Trees,
  Wrench,
  CircleHelp,
  Inbox,
  ClipboardCheck,
  CalendarClock,
  CheckCircle2,
};

export function DynamicIcon({
  name,
  className,
  strokeWidth = 2,
}: {
  name: string;
  className?: string;
  strokeWidth?: number;
}) {
  const Cmp = REGISTRY[name] ?? CircleHelp;
  return <Cmp className={className} strokeWidth={strokeWidth} aria-hidden />;
}
