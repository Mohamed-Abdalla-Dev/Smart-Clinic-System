import { ArrowLeft, ArrowRight, CalendarDays } from "lucide-react";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { BookingScheduler } from "@/app/components/book/BookingScheduler";
import { DoctorAvatar } from "@/app/components/Doctors/DoctorAvatar";
import { Card } from "@/app/components/ui/card";
import { getBookedSlots, getDoctorById } from "@/app/db/queries";
import { Link } from "@/app/i18n/navigation";
import { getNextSevenDays, getTodayYMD } from "@/app/lib/slots";

type PageProps = {
  params: Promise<{ locale: string; doctorId: string }>;
  searchParams: Promise<{ date?: string }>;
};

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale, doctorId } = await params;
  const id = Number(doctorId);
  if (!Number.isInteger(id) || id <= 0) return {};

  const doctor = await getDoctorById(id);
  if (!doctor) return {};

  const docName = locale === "ar" ? doctor.nameAr : doctor.nameEn;
  const spec = locale === "ar" ? doctor.specialtyAr : doctor.specialtyEn;
  const clinic = locale === "ar" ? "عيادة الشفاء الذكية" : "Shifa Smart Clinic";

  return {
    title: `${docName} · ${spec} | ${clinic}`,
  };
}

export default async function BookDoctorPage({
  params,
  searchParams,
}: PageProps) {
  const { locale, doctorId } = await params;
  const { date: urlDate } = await searchParams;
  const t = await getTranslations();
  const id = Number(doctorId);

  if (!Number.isInteger(id) || id <= 0) {
    notFound();
  }

  const doctor = await getDoctorById(id);
  if (!doctor || !doctor.isActive) {
    notFound();
  }

  const days = getNextSevenDays();
  const selectedDate =
    urlDate && days.some((d) => d.dateStr === urlDate)
      ? urlDate
      : getTodayYMD();

  const bookedSlots = await getBookedSlots(doctor.id, selectedDate);

  const BackArrow = locale === "ar" ? ArrowRight : ArrowLeft;
  const name = locale === "ar" ? doctor.nameAr : doctor.nameEn;
  const specialty = locale === "ar" ? doctor.specialtyAr : doctor.specialtyEn;
  const bio = locale === "ar" ? doctor.bioAr : doctor.bioEn;
  const weekDays = t.raw("weekDays") as string[];
  const workingDayLabels = doctor.availableDays
    .map((d) => weekDays[d])
    .filter(Boolean)
    .join(" · ");

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <div className="mb-6">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-teal-700"
        >
          <BackArrow className="h-4 w-4" />
          <span>{t("backToDirectory")}</span>
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Doctor Summary Sidebar */}
        <aside className="lg:col-span-4">
          <Card className="sticky top-24 p-6">
            <div className="flex items-start gap-4">
              <DoctorAvatar
                src={doctor.avatarUrl}
                alt={name}
                className="h-20 w-20"
              />
              <div className="min-w-0">
                <p className="text-xs font-semibold text-teal-700">
                  {specialty}
                </p>
                <h1 className="mt-1 text-xl font-bold text-slate-900">
                  {name}
                </h1>
                <p className="mt-1.5 text-sm font-semibold text-slate-700 tabular-nums">
                  {t("consultationFee")}: {doctor.consultationFee}{" "}
                  {t("currency")}
                </p>
              </div>
            </div>

            <p className="mt-5 text-sm leading-relaxed text-slate-600">{bio}</p>

            <div className="mt-6 border-t border-slate-100 pt-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                <CalendarDays className="h-4 w-4 text-teal-600" />
                <span>{t("fieldDays")}</span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">
                {workingDayLabels}
              </p>
            </div>
          </Card>
        </aside>

        {/* Interactive Date & Slot Booking Panel */}
        <div className="lg:col-span-8">
          <BookingScheduler
            doctor={doctor}
            selectedDate={selectedDate}
            bookedSlots={bookedSlots}
          />
        </div>
      </div>
    </div>
  );
}
