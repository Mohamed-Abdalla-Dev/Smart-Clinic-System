"use client";

import { CalendarCheck, LogOut, Users } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname } from "@/app/i18n/navigation";
import { logoutAction } from "@/app/lib/actions";
import { cn } from "@/app/lib/utils";
import { Button } from "@/app/components/ui/button";

export function AdminNavHeader() {
  const t = useTranslations();
  const locale = useLocale();
  const pathname = usePathname();

  const isDoctorsTab = pathname.startsWith("/admin/doctors");

  return (
    <div className="mb-8 flex flex-col gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">{t("adminTitle")}</h1>
        <p className="mt-1 text-sm text-slate-600">{t("adminSubtitle")}</p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
          <Link
            href="/admin"
            className={cn(
              "inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap",
              !isDoctorsTab
                ? "bg-white text-teal-700 shadow-sm"
                : "text-slate-600 hover:text-slate-900",
            )}
          >
            <CalendarCheck className="h-3.5 w-3.5" />
            <span>{t("adminScheduleBtn")}</span>
          </Link>
          <Link
            href="/admin/doctors"
            className={cn(
              "inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap",
              isDoctorsTab
                ? "bg-white text-teal-700 shadow-sm"
                : "text-slate-600 hover:text-slate-900",
            )}
          >
            <Users className="h-3.5 w-3.5" />
            <span>{t("adminDoctorsBtn")}</span>
          </Link>
        </div>

        <form action={() => logoutAction(locale)}>
          <Button type="submit" variant="outline" size="sm">
            <LogOut className="h-3.5 w-3.5" />
            <span>{t("adminSignOut")}</span>
          </Button>
        </form>
      </div>
    </div>
  );
}
