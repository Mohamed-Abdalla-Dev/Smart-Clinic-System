import { StatusLabel } from "@/app/components/ui/StatusLabel";
import { Card } from "@/app/components/ui/card";
import { lookupAppointments } from "@/app/db/queries";
import { Link } from "@/app/i18n/navigation";
import { formatSlotLabel } from "@/app/lib/slots";
import { getTranslations } from "next-intl/server";

export async function LookupResults({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const t = await getTranslations();
  const { q } = await searchParams;
  const cleanedQuery = (q ?? "").trim();

  if (cleanedQuery.length < 3) return null;

  const results = await lookupAppointments(cleanedQuery);

  const lang = "ar";

  if (results.length === 0) {
    return (
      <Card className="mt-8 p-8 text-center text-sm text-slate-600">
        {t("lookupEmpty")}
      </Card>
    );
  }

  return (
    <div className="mt-8 space-y-4">
      {results.map(({ appointment, doctor }) => {
        const docName = lang === "ar" ? doctor.nameAr : doctor.nameEn;
        const spec = lang === "ar" ? doctor.specialtyAr : doctor.specialtyEn;
        return (
          <Card
            key={appointment.id}
            className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
          >
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-3">
                <span className="font-mono-tabular text-sm font-bold text-teal-700">
                  {appointment.bookingRef}
                </span>
                <span className="text-slate-300">·</span>
                <StatusLabel status={appointment.status} />
              </div>
              <p className="text-base font-bold text-slate-900">
                {docName} ·{" "}
                <span className="font-medium text-slate-600">{spec}</span>
              </p>
              <p className="text-xs text-slate-500 tabular-nums">
                {appointment.appointmentDate} ·{" "}
                {formatSlotLabel(appointment.timeSlot, lang)} ·{" "}
                {appointment.patientName}
              </p>
            </div>
            <Link
              href={`/ticket/${appointment.bookingRef}`}
              className="inline-flex h-10 items-center justify-center rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-800 hover:border-teal-600 hover:text-teal-700 whitespace-nowrap shrink-0"
            >
              {t("viewTicket")}
            </Link>
          </Card>
        );
      })}
    </div>
  );
}
