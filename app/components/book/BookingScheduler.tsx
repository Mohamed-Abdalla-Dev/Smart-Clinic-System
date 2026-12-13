"use client";

import { AlertCircle, Calendar, Clock, Loader2 } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { useActionState, useOptimistic, useState, useTransition } from "react";
import type { Doctor } from "@/app/db/schema";
import { usePathname, useRouter } from "@/app/i18n/navigation";
import {
  createAppointmentAction,
  type BookingActionState,
} from "@/app/lib/actions";
import {
  CLINIC_TIME_SLOTS,
  formatSlotLabel,
  getNextSevenDays,
} from "@/app/lib/slots";
import { cn } from "@/app/lib/utils";
import { Button } from "@/app/components/ui/button";
import { Card } from "@/app/components/ui/card";
import { Input, Label, Textarea } from "@/app/components/ui/input";

const initialState: BookingActionState = { status: "idle" };

export function BookingScheduler({
  doctor,
  selectedDate,
  bookedSlots,
}: {
  doctor: Doctor;
  selectedDate: string;
  bookedSlots: string[];
}) {
  const t = useTranslations();
  const locale = useLocale() as "ar" | "en";
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  // Immediate response for the selected day using useOptimistic + useTransition
  const [isPendingDate, startDateTransition] = useTransition();
  const [optimisticDate, setOptimisticDate] = useOptimistic(selectedDate);

  const days = getNextSevenDays();
  const currentDayObj =
    days.find((d) => d.dateStr === optimisticDate) ?? days[0];
  const isWorkingDay = doctor.availableDays.includes(currentDayObj.dayOfWeek);
  const bookedSet = new Set(bookedSlots);

  const [selectedSlot, setSelectedSlot] = useState<string>("");

  const [state, formAction, isPending] = useActionState(
    createAppointmentAction,
    initialState,
  );

  // Real-time daily update in the interface + fetching appointments in the background
  const handleDateChange = (dateStr: string) => {
    if (dateStr === optimisticDate) return;
    setSelectedSlot("");
    const next = new URLSearchParams(searchParams.toString());
    next.set("date", dateStr);

    startDateTransition(() => {
      setOptimisticDate(dateStr);
      router.replace(`${pathname}?${next.toString()}`, { scroll: false });
    });
  };

  const activeSlot = bookedSet.has(selectedSlot) ? "" : selectedSlot;

  return (
    <div className="space-y-6">
      {/* Step 1: Instant Optimistic 7-Day Date Selector */}
      <Card className="p-6">
        <div className="flex items-center gap-2 text-base font-bold text-slate-900">
          <Calendar className="h-4 w-4 text-teal-600" />
          <h2>{t("selectDateTitle")}</h2>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-2.5 sm:grid-cols-7">
          {days.map((day) => {
            const active = day.dateStr === optimisticDate;
            const doctorWorks = doctor.availableDays.includes(day.dayOfWeek);
            return (
              <button
                key={day.dateStr}
                type="button"
                onClick={() => handleDateChange(day.dateStr)}
                className={cn(
                  "flex flex-col items-center justify-center rounded-xl border px-2 py-3 text-center transition-all duration-150 cursor-pointer",
                  active
                    ? "border-teal-600 bg-teal-600 text-white shadow-sm scale-[1.02]"
                    : doctorWorks
                      ? "border-slate-200 bg-white text-slate-800 hover:border-teal-600"
                      : "border-slate-200 bg-slate-50 text-slate-400 hover:border-slate-300",
                )}
              >
                <span className="text-[11px] font-medium">
                  {locale === "ar" ? day.weekdayAr : day.weekdayEn}
                </span>
                <span className="mt-1 text-lg font-bold tabular-nums">
                  {day.dayNum}
                </span>
                <span className="text-[11px] opacity-80">
                  {locale === "ar" ? day.monthAr : day.monthEn}
                </span>
              </button>
            );
          })}
        </div>
      </Card>

      {/* Step 2: Live Booked-Aware Time Slot Grid with Transition Feedback */}
      <Card className="p-6">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2 text-base font-bold text-slate-900">
            <Clock className="h-4 w-4 text-teal-600" />
            <h2>{t("selectSlotTitle")}</h2>
          </div>

          {isPendingDate && (
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-teal-700">
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              {locale === "ar" ? "جاري تحديث المواعيد..." : "Updating slots..."}
            </span>
          )}
        </div>

        <div
          className={cn(
            "transition-opacity duration-200",
            isPendingDate ? "opacity-50 pointer-events-none" : "opacity-100",
          )}
        >
          {!isWorkingDay ? (
            <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-6 text-center text-sm font-medium text-slate-600">
              {t("dayUnavailable")}
            </div>
          ) : (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4">
                {CLINIC_TIME_SLOTS.map((slot) => {
                  const isBooked = bookedSet.has(slot);
                  const isSelected = activeSlot === slot && !isBooked;
                  return (
                    <button
                      key={slot}
                      type="button"
                      disabled={isBooked}
                      onClick={() => setSelectedSlot(slot)}
                      className={cn(
                        "flex h-11 items-center justify-center rounded-lg border px-3 text-xs font-semibold transition-colors font-mono-tabular whitespace-nowrap",
                        isBooked
                          ? "cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400 line-through"
                          : isSelected
                            ? "border-teal-600 bg-teal-600 text-white cursor-pointer"
                            : "border-slate-200 bg-white text-slate-700 hover:border-teal-600 hover:text-teal-700 cursor-pointer",
                      )}
                    >
                      {formatSlotLabel(slot, locale)}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-slate-500">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-sm border border-slate-300 bg-white" />
                  {t("availableLabel")}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-sm bg-teal-600" />
                  {t("selectedLabel")}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-sm bg-slate-200" />
                  {t("bookedLabel")}
                </span>
              </div>
            </div>
          )}
        </div>
      </Card>

      {/* Step 3: Patient Details Form using useActionState */}
      <Card className="p-6">
        <h2 className="text-base font-bold text-slate-900">
          {t("patientDetailsTitle")}
        </h2>

        <form action={formAction} className="mt-4 space-y-4">
          <input type="hidden" name="locale" value={locale} />
          <input type="hidden" name="doctorId" value={doctor.id} />
          <input type="hidden" name="appointmentDate" value={optimisticDate} />
          <input type="hidden" name="timeSlot" value={activeSlot} />

          {!activeSlot && (
            <p className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs font-medium text-slate-600">
              {t("selectSlotFirst")}
            </p>
          )}

          {state.status === "error" && state.message && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-800"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
              <span>
                {state.message === "SLOT_CONFLICT"
                  ? t("slotConflictMsg")
                  : state.message}
              </span>
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="patientName">{t("patientNameLabel")}</Label>
              <Input
                id="patientName"
                name="patientName"
                required
                minLength={2}
                placeholder={t("patientNamePlaceholder")}
              />
              {state.fieldErrors?.patientName && (
                <p className="text-xs text-rose-600">
                  {state.fieldErrors.patientName[0]}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="patientPhone">{t("patientPhoneLabel")}</Label>
              <Input
                id="patientPhone"
                name="patientPhone"
                type="tel"
                dir="ltr"
                required
                placeholder={t("patientPhonePlaceholder")}
              />
              {state.fieldErrors?.patientPhone && (
                <p className="text-xs text-rose-600">
                  {state.fieldErrors.patientPhone[0]}
                </p>
              )}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="notes">{t("notesLabel")}</Label>
            <Textarea
              id="notes"
              name="notes"
              rows={3}
              placeholder={t("notesPlaceholder")}
            />
          </div>
          <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:items-center sm:justify-between">
            {activeSlot ? (
              <p className="text-xs font-semibold text-teal-800 tabular-nums">
                {selectedDate} · {formatSlotLabel(activeSlot, locale)}
              </p>
            ) : (
              <span />
            )}

            <Button
              type="submit"
              size="lg"
              disabled={!activeSlot || !isWorkingDay || isPending}
            >
              {isPending ? t("bookingSubmitting") : t("confirmBookingBtn")}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
