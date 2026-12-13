import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminScheduleFilters } from "@/app/components/Admin/AdminScheduleFilters";
import { TodayDateResolver } from "@/app/components/Admin/TodayDateResolver";
import { AdminDashboardData } from "@/app/components/Admin/AdminDashboardData";

type PageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ date?: string; status?: string }>;
};

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale } = await params;
  return {
    title:
      locale === "ar"
        ? "لوحة الاستقبال | عيادة الشفاء الذكية"
        : "Reception Dashboard | Shifa Smart Clinic",
  };
}

export default async function AdminDashboardPage({
  params,
  searchParams,
}: PageProps) {
  const { locale } = await params;

  return (
    <div className="space-y-6">
      <Suspense
        fallback={
          <div className="h-10 w-full animate-pulse rounded-lg bg-slate-100" />
        }
      >
        <AdminScheduleFilters />
      </Suspense>

      <Suspense
        fallback={
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="h-24 animate-pulse rounded-xl bg-slate-100"
                />
              ))}
            </div>
            <div className="h-96 animate-pulse rounded-xl bg-slate-100" />
          </div>
        }
      >
        <TodayDateResolver>
          {(today) => (
            <AdminDashboardData
              searchParams={searchParams}
              locale={locale}
              today={today}
            />
          )}
        </TodayDateResolver>
      </Suspense>
    </div>
  );
}
