import { CheckCircle2, MapPin } from "lucide-react";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { QRCodeSVG } from "qrcode.react";
import { DoctorAvatar } from "@/app/components/Doctors/DoctorAvatar";
import { PrintTicketButton } from "@/app/components/ui/PrintTicketButton";
import { StatusLabel } from "@/app/components/ui/StatusLabel";
import { Card } from "@/app/components/ui/card";
import { getAppointmentByRef } from "@/app/db/queries";
import { Link } from "@/app/i18n/navigation";
import { formatFullDate, formatSlotLabel } from "@/app/lib/slots";

type PageProps = {
  params: Promise<{ locale: string; bookingRef: string }>;
};

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale, bookingRef } = await params;
  const clinic = locale === "ar" ? "عيادة الشفاء الذكية" : "Shifa Smart Clinic";
  return {
    title: `${bookingRef.toUpperCase()} | ${clinic}`,
  };
}

export default async function ConfirmationTicketPage({ params }: PageProps) {
  const { locale, bookingRef } = await params;
  const lang = locale as "ar" | "en";
  const t = await getTranslations();

  const record = await getAppointmentByRef(decodeURIComponent(bookingRef));
  if (!record) {
    notFound();
  }

  const { appointment, doctor } = record;
  const docName = lang === "ar" ? doctor.nameAr : doctor.nameEn;
  const spec = lang === "ar" ? doctor.specialtyAr : doctor.specialtyEn;

  const qrPayload = JSON.stringify({
    ref: appointment.bookingRef,
    date: appointment.appointmentDate,
    slot: appointment.timeSlot,
    doctorId: doctor.id,
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <Card className="print-ticket mx-auto max-w-2xl overflow-hidden border-slate-200 bg-white">
        {/* Header Banner */}
        <div className="border-b border-slate-200 bg-teal-50/60 px-6 py-6 sm:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex items-center gap-2 text-teal-700">
                <CheckCircle2 className="h-5 w-5" />
                <span className="text-xs font-semibold">{t("clinicName")}</span>
              </div>
              <h1 className="mt-1.5 text-2xl font-bold text-slate-900">
                {t("ticketTitle")}
              </h1>
              <p className="mt-1 text-xs text-slate-600">
                {t("ticketSubtitle")}
              </p>
            </div>

            <div className="flex flex-col items-center rounded-xl border border-slate-200 bg-white p-3 shrink-0 self-start sm:self-auto">
              <QRCodeSVG value={qrPayload} size={88} level="M" />
              <span className="mt-2 font-mono-tabular text-xs font-bold text-slate-900">
                {appointment.bookingRef}
              </span>
            </div>
          </div>
        </div>

        {/* Ticket Body */}
        <div className="p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-5">
            <div>
              <p className="text-xs text-slate-500">{t("bookingRefLabel")}</p>
              <p className="mt-0.5 font-mono-tabular text-2xl font-bold text-teal-700">
                {appointment.bookingRef}
              </p>
            </div>
            <div className="text-end">
              <p className="text-xs text-slate-500">{t("tableStatus")}</p>
              <div className="mt-1">
                <StatusLabel status={appointment.status} />
              </div>
            </div>
          </div>

          {/* Doctor Summary Row */}
          <div className="flex items-center gap-4 border-b border-slate-100 pb-5">
            <DoctorAvatar
              src={doctor.avatarUrl}
              alt={docName}
              className="h-16 w-16"
            />
            <div>
              <p className="text-xs font-medium text-teal-700">{spec}</p>
              <p className="text-lg font-bold text-slate-900">{docName}</p>
              <p className="text-xs text-slate-500 tabular-nums">
                {t("consultationFee")} · {doctor.consultationFee}{" "}
                {t("currency")}
              </p>
            </div>
          </div>

          {/* Visit Metadata Grid */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <p className="text-xs text-slate-500">{t("dateLabel")}</p>
              <p className="mt-1 text-sm font-semibold text-slate-900 tabular-nums">
                {formatFullDate(appointment.appointmentDate, lang)}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">{t("timeLabel")}</p>
              <p className="mt-1 font-mono-tabular text-sm font-semibold text-slate-900">
                {formatSlotLabel(appointment.timeSlot, lang)}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">{t("patientLabel")}</p>
              <p className="mt-1 text-sm font-semibold text-slate-900">
                {appointment.patientName}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">{t("phoneLabel")}</p>
              <p
                className="mt-1 font-mono-tabular text-end text-sm font-semibold text-slate-900"
                dir="ltr"
              >
                {appointment.patientPhone}
              </p>
            </div>
          </div>

          {/* Clinic Address */}
          <div className="flex items-start gap-2.5 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-600">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-teal-600" />
            <div>
              <span className="font-semibold text-slate-800">
                {t("clinicAddressLabel")}:{" "}
              </span>
              <span>{t("clinicAddressValue")}</span>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 no-print">
            <PrintTicketButton bookingRef={bookingRef} />
            <Link
              href="/"
              className="inline-flex h-10 items-center justify-center rounded-lg bg-teal-600 px-5 text-sm font-medium text-white hover:bg-teal-700"
            >
              {t("bookAnother")}
            </Link>
          </div>
        </div>
      </Card>
    </div>
  );
}
