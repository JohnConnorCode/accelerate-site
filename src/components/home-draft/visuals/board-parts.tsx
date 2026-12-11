import {
  ArrowUpRight,
  BadgePercent,
  Bell,
  CalendarCheck,
  Calculator,
  CircleDollarSign,
  ClipboardList,
  Droplets,
  FileCheck,
  FileSignature,
  Hammer,
  HardHat,
  Handshake,
  MessageCircle,
  Package,
  PiggyBank,
  Search,
  TrendingUp,
  UserPlus,
  Mail,
  Star,
  Users,
  ListChecks,
  BarChart3,
  Send,
  type LucideIcon,
} from "lucide-react";
import type { CSSProperties } from "react";
import type { LandingPhaseId, LandingSceneIcon } from "@/content/home-draft";

/** The one plain line a phase circle shows above itself when it is hovered or focused. */
export const PHASE_HINTS: Record<LandingPhaseId, string> = {
  acquire: "Inquiries, replies and estimates",
  execute: "Scheduling, crews and tasks",
  manage: "Invoices, payments and reminders",
  grow: "Reports, reviews and repeat work",
};

export const ICONS: Record<LandingSceneIcon, LucideIcon> = {
  search: Search,
  hammer: Hammer,
  clipboard: ClipboardList,
  trend: TrendingUp,
  lead: UserPlus,
  handshake: Handshake,
  calculator: Calculator,
  message: MessageCircle,
  calendar: CalendarCheck,
  hardhat: HardHat,
  permit: FileCheck,
  package: Package,
  dollar: CircleDollarSign,
  lease: FileSignature,
  bell: Bell,
  droplets: Droplets,
  percent: BadgePercent,
  piggy: PiggyBank,
  arrowup: ArrowUpRight,
  mail: Mail,
  star: Star,
  users: Users,
  tasks: ListChecks,
  chart: BarChart3,
  send: Send,
};

const DIGITS = "0\n1\n2\n3\n4\n5\n6\n7\n8\n9";

/**
 * A number that rolls: each digit is a column of 0 to 9 that slides to its place, so a change reads
 * as the figure ticking over (transform only). The visible figure is hidden from assistive
 * technology; the plain value follows it for them.
 */
export function Odometer({ value, money }: { value: number; money: boolean }) {
  const text = `${money ? "$" : ""}${value.toLocaleString("en-US")}`;
  const chars = [...text];
  return (
    <>
      <span className="hb-odo" aria-hidden="true">
        {chars.map((char, index) => {
          const key = chars.length - index;
          if (/\d/.test(char)) {
            return (
              <span
                key={key}
                className="hb-digit"
                style={{ "--n": Number(char), "--k": index } as CSSProperties}
              >
                <span className="hb-strip">{DIGITS}</span>
              </span>
            );
          }
          return (
            <span key={key} className="hb-sym">
              {char}
            </span>
          );
        })}
      </span>
      <span className="sr-only">{text}</span>
    </>
  );
}
