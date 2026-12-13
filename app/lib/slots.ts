export const CLINIC_TIME_SLOTS = [
  "09:00 AM",
  "09:30 AM",
  "10:00 AM",
  "10:30 AM",
  "11:00 AM",
  "11:30 AM",
  "12:00 PM",
  "12:30 PM",
  "04:00 PM",
  "04:30 PM",
  "05:00 PM",
  "05:30 PM",
  "06:00 PM",
  "06:30 PM",
] as const;

export function getTodayYMD(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function getNextSevenDays(): {
  dateStr: string;
  dayOfWeek: number;
  dayNum: string;
  weekdayAr: string;
  weekdayEn: string;
  monthAr: string;
  monthEn: string;
}[] {
  const days: {
    dateStr: string;
    dayOfWeek: number;
    dayNum: string;
    weekdayAr: string;
    weekdayEn: string;
    monthAr: string;
    monthEn: string;
  }[] = [];

  const today = new Date();
  for (let i = 0; i < 7; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    const dateStr = `${y}-${m}-${day}`;

    days.push({
      dateStr,
      dayOfWeek: d.getDay(),
      dayNum: String(d.getDate()),
      weekdayAr: new Intl.DateTimeFormat("ar-LY", { weekday: "short" }).format(
        d,
      ),
      weekdayEn: new Intl.DateTimeFormat("en-US", { weekday: "short" }).format(
        d,
      ),
      monthAr: new Intl.DateTimeFormat("ar-LY", { month: "short" }).format(d),
      monthEn: new Intl.DateTimeFormat("en-US", { month: "short" }).format(d),
    });
  }
  return days;
}

export function formatSlotLabel(slot: string, lang: "ar" | "en"): string {
  if (lang === "en") return slot;
  return slot.replace("AM", "ص").replace("PM", "م");
}

export function formatFullDate(dateStr: string, lang: "ar" | "en"): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  if (!y || !m || !d) return dateStr;
  const dateObj = new Date(y, m - 1, d);
  return new Intl.DateTimeFormat(lang === "ar" ? "ar-LY" : "en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(dateObj);
}
