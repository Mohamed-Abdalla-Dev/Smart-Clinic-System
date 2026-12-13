import { Pencil } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import { DeleteDoctorButton } from "@/app/components/Admin/Doctors/DeleteDoctorButton";
import { DoctorAvatar } from "@/app/components/Doctors/DoctorAvatar";
import { Card } from "@/app/components/ui/card";
import { listDoctors } from "@/app/db/queries";
import { Link } from "@/app/i18n/navigation";
import { connection } from "next/server";

export async function DoctorsList() {
  await connection();
  const t = await getTranslations();
  const locale = await getLocale();
  const doctors = await listDoctors({ includeInactive: true });

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      {doctors.map((doc) => {
        const name = locale === "ar" ? doc.nameAr : doc.nameEn;
        const spec = locale === "ar" ? doc.specialtyAr : doc.specialtyEn;

        return (
          <Card
            key={doc.id}
            className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
          >
            <div className="flex items-center gap-4 min-w-0">
              <DoctorAvatar
                src={doc.avatarUrl}
                alt={name}
                className="h-16 w-16"
              />
              <div className="min-w-0">
                <p className="text-xs font-medium text-teal-700">
                  {spec} ·{" "}
                  <span
                    className={
                      doc.isActive ? "text-teal-700" : "text-slate-400"
                    }
                  >
                    {doc.isActive ? t("doctorActive") : t("doctorInactive")}
                  </span>
                </p>
                <h3 className="mt-0.5 truncate text-base font-bold text-slate-900">
                  {name}
                </h3>
                <p className="mt-0.5 text-xs text-slate-500 tabular-nums">
                  {doc.consultationFee} {t("currency")}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <Link
                href={`/admin/doctors/${doc.id}/edit`}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 hover:border-teal-600 hover:text-teal-700"
              >
                <Pencil className="h-3.5 w-3.5" />
                <span>{t("editDoctorBtn")}</span>
              </Link>

              <DeleteDoctorButton doctorId={doc.id} />
            </div>
          </Card>
        );
      })}
    </div>
  );
}
