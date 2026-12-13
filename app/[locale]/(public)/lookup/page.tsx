import type { Metadata } from "next";
import { Suspense } from "react";
import { getTranslations } from "next-intl/server";
import { LookupSearchForm } from "@/app/components/lookup/LookupSearchForm";
import { LookupResults } from "@/app/components/lookup/LookupResults";

type PageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ q?: string }>;
};

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale } = await params;
  return {
    title:
      locale === "ar"
        ? "استعلام عن حجز | عيادة الشفاء الذكية"
        : "Booking Lookup | Shifa Smart Clinic",
  };
}

export default async function LookupPage({ searchParams }: PageProps) {
  const t = await getTranslations();

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="text-center">
        <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
          {t("lookupTitle")}
        </h1>
        <p className="mt-2 text-sm text-slate-600">{t("lookupSubtitle")}</p>
      </div>

      <Suspense
        fallback={
          <div className="mt-8 h-11 w-full animate-pulse rounded-lg bg-slate-100" />
        }
      >
        <LookupSearchForm />
      </Suspense>

      <Suspense
        fallback={
          <div className="mt-8 text-center text-slate-500">
            جاري البحث في قاعدة البيانات...
          </div>
        }
      >
        <LookupResults searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
