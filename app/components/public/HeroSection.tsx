import {
  ArrowLeft,
  ArrowRight,
  CalendarCheck2,
  Clock3,
  ShieldCheck,
} from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/app/i18n/navigation";
import Image from "next/image";

export function HeroSection() {
  const t = useTranslations();
  const locale = useLocale();
  const ArrowIcon = locale === "ar" ? ArrowLeft : ArrowRight;

  return (
    <section className="border-b border-slate-200 bg-slate-50/50">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12">
          <div className="flex flex-col justify-center lg:col-span-7">
            <p className="text-xs font-semibold text-teal-700">
              {t("heroKicker")}
            </p>
            <h1
              className="mt-3 max-w-2xl text-3xl font-bold leading-tight tracking-tight text-slate-900 sm:text-4xl lg:text-5xl"
              style={{ textWrap: "balance" }}
            >
              {t("heroTitle")}
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-600">
              {t("heroSubtitle")}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a
                href="#doctors"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-teal-600 px-6 text-sm font-semibold text-white transition-colors hover:bg-teal-700 whitespace-nowrap shrink-0"
              >
                <span>{t("heroCta")}</span>
                <ArrowIcon className="h-4 w-4" />
              </a>
              <Link
                href="/lookup"
                className="inline-flex h-11 items-center justify-center rounded-lg border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
              >
                {t("heroLookupCta")}
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="h-64 overflow-hidden rounded-xl border border-slate-200 bg-teal-50 sm:h-80 lg:h-full">
              <Image
                loading="eager"
                src="/images/hero_clinic_lobby_1795703715863.jpg"
                width={1200}
                height={800}
                priority
                className="h-full w-full object-cover"
                alt="عيادة الشفاء الذكية | Shifa Smart Clinic"
              />
            </div>
          </div>
        </div>

        {/* Full-Width 3-Column Clinic Proof Strip */}
        <div className="mt-10 grid grid-cols-1 gap-4 border-t border-slate-200 pt-8 sm:grid-cols-3">
          <div className="flex items-center gap-3">
            <ShieldCheck className="h-5 w-5 shrink-0 text-teal-600" />
            <p className="text-sm font-medium text-slate-700">
              {t("statSpecialists")}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <CalendarCheck2 className="h-5 w-5 shrink-0 text-teal-600" />
            <p className="text-sm font-medium text-slate-700">
              {t("statConfirmation")}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Clock3 className="h-5 w-5 shrink-0 text-teal-600" />
            <p className="text-sm font-medium text-slate-700">
              {t("statWaitTime")}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
