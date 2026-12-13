"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useActionState, useState } from "react";
import type { Doctor } from "@/app/db/schema";
import { Link } from "@/app/i18n/navigation";
import { saveDoctorAction, type DoctorActionState } from "@/app/lib/actions";
import { CLINIC_SPECIALTIES } from "@/app/lib/validators";
import { Button } from "@/app/components/ui/button";
import { Card } from "@/app/components/ui/card";
import { Input, Label, Textarea } from "@/app/components/ui/input";
import Image from "next/image";

const AVATAR_PRESETS = [
  {
    label: "Dentistry Portrait",
    url: "/images/doctor_dental_female_1795703716458.jpg",
  },
  {
    label: "Dermatology Portrait",
    url: "/images/doctor_dermatology_male_1795703716638.jpg",
  },
  {
    label: "Pediatrics Portrait",
    url: "/images/doctor_pediatrics_female_1795703716770.jpg",
  },
  {
    label: "Laboratory Portrait",
    url: "/images/doctor_lab_male_1795703716348.jpg",
  },
];

export function DoctorForm({ doctor }: { doctor?: Doctor | null }) {
  const t = useTranslations();
  const locale = useLocale();
  const BackArrow = locale === "ar" ? ArrowRight : ArrowLeft;
  const doctorId = doctor?.id ?? null;

  const [selectedAvatar, setSelectedAvatar] = useState(
    doctor?.avatarUrl || AVATAR_PRESETS[0].url,
  );
  const [selectedDays, setSelectedDays] = useState<number[]>(
    doctor?.availableDays || [0, 1, 2, 3, 4, 6],
  );
  const [isActive, setIsActive] = useState<boolean>(
    doctor ? Boolean(doctor.isActive) : true,
  );

  const boundSaveAction = saveDoctorAction.bind(null, doctorId);
  const [state, formAction, isPending] = useActionState<
    DoctorActionState,
    FormData
  >(boundSaveAction, { status: "idle" });

  const weekDays = t.raw("weekDays") as string[];

  const toggleDay = (dayIdx: number) => {
    setSelectedDays((prev) =>
      prev.includes(dayIdx)
        ? prev.filter((d) => d !== dayIdx)
        : [...prev, dayIdx].sort((a, b) => a - b),
    );
  };

  return (
    <div className="max-w-3xl space-y-6">
      <Link
        href="/admin/doctors"
        className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-teal-700"
      >
        <BackArrow className="h-4 w-4" />
        <span>{t("adminDoctorsBtn")}</span>
      </Link>

      <Card className="p-6 sm:p-8">
        <h2 className="text-xl font-bold text-slate-900">
          {!doctor
            ? t("addDoctorBtn")
            : `${t("editDoctorBtn")}: ${doctor.nameAr}`}
        </h2>

        <form action={formAction} className="mt-6 space-y-5">
          <input type="hidden" name="locale" value={locale} />

          {state.status === "error" && state.message && (
            <p className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm text-rose-700">
              {state.message}
            </p>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="nameAr">{t("fieldNameAr")}</Label>
              <Input
                id="nameAr"
                name="nameAr"
                required
                defaultValue={doctor?.nameAr || ""}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="nameEn">{t("fieldNameEn")}</Label>
              <Input
                id="nameEn"
                name="nameEn"
                dir="ltr"
                required
                defaultValue={doctor?.nameEn || ""}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="specialtyAr">{t("fieldSpecAr")}</Label>
              <Input
                id="specialtyAr"
                name="specialtyAr"
                list="specialties-ar"
                required
                defaultValue={doctor?.specialtyAr || CLINIC_SPECIALTIES[0].ar}
              />
              <datalist id="specialties-ar">
                {CLINIC_SPECIALTIES.map((s) => (
                  <option key={s.ar} value={s.ar} />
                ))}
              </datalist>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="specialtyEn">{t("fieldSpecEn")}</Label>
              <Input
                id="specialtyEn"
                name="specialtyEn"
                dir="ltr"
                list="specialties-en"
                required
                defaultValue={doctor?.specialtyEn || CLINIC_SPECIALTIES[0].en}
              />
              <datalist id="specialties-en">
                {CLINIC_SPECIALTIES.map((s) => (
                  <option key={s.en} value={s.en} />
                ))}
              </datalist>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="bioAr">{t("fieldBioAr")}</Label>
              <Textarea
                id="bioAr"
                name="bioAr"
                required
                defaultValue={doctor?.bioAr || ""}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="bioEn">{t("fieldBioEn")}</Label>
              <Textarea
                id="bioEn"
                name="bioEn"
                dir="ltr"
                required
                defaultValue={doctor?.bioEn || ""}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="consultationFee">{t("fieldFee")}</Label>
              <Input
                id="consultationFee"
                name="consultationFee"
                type="number"
                min={10}
                max={10000}
                required
                defaultValue={doctor?.consultationFee || 120}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="avatarUrl">{t("fieldAvatar")}</Label>
              <Input
                id="avatarUrl"
                name="avatarUrl"
                dir="ltr"
                value={selectedAvatar}
                onChange={(e) => setSelectedAvatar(e.target.value)}
                required
              />
              <div className="flex items-center gap-2 pt-1">
                {AVATAR_PRESETS.map((preset) => (
                  <button
                    key={preset.url}
                    type="button"
                    onClick={() => setSelectedAvatar(preset.url)}
                    className={`h-10 w-10 overflow-hidden rounded-lg border-2 cursor-pointer ${
                      selectedAvatar === preset.url
                        ? "border-teal-600"
                        : "border-slate-200"
                    }`}
                  >
                    <Image
                      src={preset.url}
                      alt={preset.label}
                      width={40}
                      height={40}
                    />
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <Label>{t("fieldDays")}</Label>
            <div className="flex flex-wrap gap-2">
              {weekDays.map((dayLabel, idx) => {
                const checked = selectedDays.includes(idx);
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => toggleDay(idx)}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-semibold cursor-pointer transition-colors ${
                      checked
                        ? "border-teal-600 bg-teal-600 text-white"
                        : "border-slate-200 bg-white text-slate-600 hover:border-teal-600"
                    }`}
                  >
                    {dayLabel}
                  </button>
                );
              })}
            </div>
            {selectedDays.map((d) => (
              <input key={d} type="hidden" name="availableDays" value={d} />
            ))}
          </div>

          <div className="flex items-center gap-2.5 pt-1">
            <input
              id="isActive"
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-teal-600 focus:ring-teal-600"
            />
            <input type="hidden" name="isActive" value={String(isActive)} />
            <Label htmlFor="isActive" className="cursor-pointer">
              {t("fieldActive")}
            </Label>
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-5">
            <Link
              href="/admin/doctors"
              className="inline-flex h-10 items-center justify-center rounded-lg border border-slate-200 px-4 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              {t("cancelBtn")}
            </Link>
            <Button
              type="submit"
              disabled={isPending || selectedDays.length === 0}
            >
              {t("saveDoctorBtn")}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
