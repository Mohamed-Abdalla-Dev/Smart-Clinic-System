"use client";

import { format } from "date-fns";
import { arSA, enUS } from "date-fns/locale";
import { Calendar as CalendarIcon } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { useOptimistic, useTransition } from "react";
import { usePathname, useRouter } from "@/app/i18n/navigation";
import { getTodayYMD } from "@/app/lib/slots";
import { cn } from "@/app/lib/utils";
import { APPOINTMENT_STATUSES } from "@/app/lib/validators";
import { Calendar } from "@/app/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/app/components/ui/popover";

export function AdminScheduleFilters() {
  const t = useTranslations();
  const locale = useLocale() as "ar" | "en";
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();

  // The actual values ​​from the link
  const currentDateStr = searchParams.get("date") || getTodayYMD();
  const currentStatus = searchParams.get("status") || "all";

  // The Optimistic Update
  const [optimisticDateStr, setOptimisticDateStr] = useOptimistic(currentDateStr);
  const [optimisticStatus, setOptimisticStatus] = useOptimistic(currentStatus);

  // Converting text into a Date object for a Calendar component
  const optimisticDateObj = new Date(optimisticDateStr);

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams.toString());
    if (!value || value === "all") {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    const qs = next.toString();

    startTransition(() => {
      if (key === "date") {
        setOptimisticDateStr(value || getTodayYMD());
      } else if (key === "status") {
        setOptimisticStatus(value || "all");
      }
      router.replace(`${pathname}${qs ? `?${qs}` : ""}`, { scroll: false });
    });
  };

  const handleDateSelect = (date: Date | undefined) => {
    if (!date) return;
    // Convert the selected date to YYYY-MM-DD format
    const dateStr = format(date, "yyyy-MM-dd");
    updateParam("date", dateStr);
  };

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-3">

        <Popover>
          <PopoverTrigger
            className={cn(
              "inline-flex h-11 w-60 items-center justify-start whitespace-nowrap rounded-md border border-input bg-background px-4 py-2 text-start text-sm font-normal shadow-sm transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring",
              !optimisticDateObj && "text-muted-foreground",
              isPending && "opacity-70 animate-pulse"
            )}
          >
            <CalendarIcon className="me-2 h-4 w-4" />
            {optimisticDateObj ? (
              format(optimisticDateObj, "PPP", {
                locale: locale === "ar" ? arSA : enUS,
              })
            ) : (
              <span>{t("pickDate") || "اختر تاريخاً"}</span>
            )}
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <Calendar
              mode="single"
              selected={optimisticDateObj}
              onSelect={handleDateSelect}
              locale={locale === "ar" ? arSA : enUS}
              dir={locale === "ar" ? "rtl" : "ltr"}
            />
          </PopoverContent>
        </Popover>
      </div>

      <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1">
        <button
          type="button"
          onClick={() => updateParam("status", "all")}
          className={cn(
            "rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer",
            optimisticStatus === "all"
              ? cn(
                  "bg-white text-teal-700 shadow-sm",
                  isPending && "animate-pulse"
                )
              : "text-slate-600 hover:text-slate-900"
          )}
        >
          {t("filterAll")}
        </button>
        {APPOINTMENT_STATUSES.map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => updateParam("status", st)}
            className={cn(
              "rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer",
              optimisticStatus === st
                ? cn(
                    "bg-white text-teal-700 shadow-sm",
                    isPending && "animate-pulse"
                  )
                : "text-slate-600 hover:text-slate-900"
            )}
          >
            {t(`statusLabels.${st}`)}
          </button>
        ))}
      </div>
    </div>
  );
}