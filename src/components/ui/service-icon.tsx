import {
  AppWindow,
  Code,
  Database,
  Gauge,
  Layers,
  MessagesSquare,
  Monitor,
  Plug,
  Server,
  ShieldCheck,
  Smartphone,
  Wrench,
  type LucideIcon,
} from "lucide-react";

import type { ServiceIconKey } from "@/data/site";

export const SERVICE_ICONS: Record<ServiceIconKey, { icon: LucideIcon; label: string }> = {
  layers: { icon: Layers, label: "Layers" },
  monitor: { icon: Monitor, label: "Monitor" },
  server: { icon: Server, label: "Server" },
  "app-window": { icon: AppWindow, label: "App window" },
  plug: { icon: Plug, label: "Plug" },
  gauge: { icon: Gauge, label: "Gauge" },
  "messages-square": { icon: MessagesSquare, label: "Conversation" },
  wrench: { icon: Wrench, label: "Wrench" },
  code: { icon: Code, label: "Code" },
  database: { icon: Database, label: "Database" },
  "shield-check": { icon: ShieldCheck, label: "Shield" },
  smartphone: { icon: Smartphone, label: "Phone" },
};

export function ServiceIcon({ name, className, strokeWidth = 1.5 }: { name: string; className?: string; strokeWidth?: number }) {
  const entry = SERVICE_ICONS[name as ServiceIconKey] ?? SERVICE_ICONS.layers;
  const Icon = entry.icon;
  return <Icon className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
}
