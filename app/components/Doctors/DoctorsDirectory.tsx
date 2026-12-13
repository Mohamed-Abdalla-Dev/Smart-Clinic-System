import { ArrowLeft, ArrowRight } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import { listDoctors } from "@/app/db/queries";
import { Link } from "@/app/i18n/navigation";
import { DoctorAvatar } from "@/app/components/Doctors/DoctorAvatar";
import { Card } from "@/app/components/ui/card";

export async function DoctorsDirectoryList({
  query = "",
  specialty = "all",
}: {
  query?: string;
  specialty?: string;
}) {
  const doctors = await listDoctors({ query, specialty });
  const t = await getTranslations();
  const locale = await getLocale();
  const ArrowIcon = locale === "ar" ? ArrowLeft : ArrowRight;

  const hasFilters = Boolean(query || (specialty && specialty !== "all"));

  if (doctors.length === 0) {
    return (
      <div className="rounded-xl border border-slate-200 bg-slate-50/70 px-6 py-14 text-center">
        <p className="text-base font-medium text-slate-700">
          {t("noDoctorsFound")}
        </p>
        {hasFilters && (
          <Link
            href="/"
            className="mt-4 inline-flex h-10 items-center justify-center rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
          >
            {t("clearFilters")}
          </Link>
        )}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
      {doctors.map((doc) => {
        const name = locale === "ar" ? doc.nameAr : doc.nameEn;
        const spec = locale === "ar" ? doc.specialtyAr : doc.specialtyEn;
        const bio = locale === "ar" ? doc.bioAr : doc.bioEn;

        return (
          <Card
            key={doc.id}
            className="flex flex-col justify-between p-6 transition-colors duration-150 hover:border-teal-300"
          >
            <div>
              <div className="flex items-start gap-4">
                <DoctorAvatar
                  src={doc.avatarUrl}
                  alt={name}
                  className="h-20 w-20"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-medium text-teal-700">{spec}</p>
                  <h3 className="mt-1 truncate text-lg font-bold text-slate-900">
                    {name}
                  </h3>
                  <p className="mt-1 text-xs text-slate-500 tabular-nums">
                    {t("consultationFee")} · {doc.consultationFee}{" "}
                    {t("currency")}
                  </p>
                </div>
              </div>
              <p className="mt-4 line-clamp-3 text-sm leading-relaxed text-slate-600">
                {bio}
              </p>
            </div>

            <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4">
              <div className="text-sm font-bold text-slate-900 tabular-nums">
                {doc.consultationFee}{" "}
                <span className="text-xs font-medium text-slate-500">
                  {t("currency")}
                </span>
              </div>
              <Link
                href={`/book/${doc.id}`}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-teal-600 px-4 text-sm font-medium text-white transition-colors hover:bg-teal-700 whitespace-nowrap shrink-0"
              >
                <span>{t("selectTime")}</span>
                <ArrowIcon className="h-4 w-4" />
              </Link>
            </div>
          </Card>
        );
      })}
    </div>
  );
}
