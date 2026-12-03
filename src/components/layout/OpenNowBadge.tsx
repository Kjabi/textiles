"use client";

import { useEffect, useState } from "react";
import { Clock } from "lucide-react";
import { business } from "@/config/business";

type DayKey = keyof typeof business.openingHours;

const DAY_KEYS: DayKey[] = [
  "sunday",
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
];

function parseTime(time: string): { hours: number; minutes: number } {
  const [timePart, period] = time.split(" ");
  const [hoursStr, minutesStr] = timePart.split(":");
  let hours = parseInt(hoursStr, 10);
  const minutes = parseInt(minutesStr, 10);
  if (period === "PM" && hours < 12) hours += 12;
  if (period === "AM" && hours === 12) hours = 0;
  return { hours, minutes };
}

function isShopOpen(openingHours: Record<DayKey, string>): boolean {
  const now = new Date();
  const dayKey = DAY_KEYS[now.getDay()];
  const hoursStr = openingHours[dayKey];
  if (!hoursStr) return false;

  const [openStr, closeStr] = hoursStr.split(" – ");
  const open = parseTime(openStr);
  const close = parseTime(closeStr);

  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const openMinutes = open.hours * 60 + open.minutes;
  const closeMinutes = close.hours * 60 + close.minutes;

  if (closeMinutes <= openMinutes) {
    return nowMinutes >= openMinutes || nowMinutes < closeMinutes;
  }
  return nowMinutes >= openMinutes && nowMinutes < closeMinutes;
}

export function OpenNowBadge({ className }: { className?: string }) {
  const [isOpen, setIsOpen] = useState<boolean | null>(null);

  useEffect(() => {
    setIsOpen(isShopOpen(business.openingHours));
    const timer = setInterval(() => setIsOpen(isShopOpen(business.openingHours)), 60_000);
    return () => clearInterval(timer);
  }, []);

  if (isOpen === null) return null;

  return (
    <span
      className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-[10px] font-semibold uppercase tracking-wider transition-colors ${
        isOpen
          ? "bg-[var(--color-brown)]/10 text-[var(--color-brown)] border border-[var(--color-brown)]/30"
          : "bg-[var(--color-muted)]/10 text-[var(--color-muted)] border border-[var(--color-muted)]/30"
      } ${className ?? ""}`}
      title={isOpen ? "Shop is open now" : "Shop is currently closed"}
    >
      <Clock size={12} strokeWidth={2} aria-hidden="true" />
      {isOpen ? "Open now" : "Closed"}
    </span>
  );
}
