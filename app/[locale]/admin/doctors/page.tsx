import { Plus } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/app/i18n/navigation";
import { Suspense } from "react";
import { DoctorsList } from "@/app/components/Admin/Doctors/DoctorsList";
import { DoctorsListSkeleton } from "@/app/components/Admin/Doctors/DoctorsListSkeleton";

export default async function AdminDoctorsPage() {
  const t = await getTranslations();
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-xl font-bold text-slate-900">
          {t("doctorsMgmtTitle")}
        </h2>
        <Link
          href="/admin/doctors/new"
          className="inline-flex h-10 items-center gap-2 rounded-lg bg-teal-600 px-4 text-sm font-medium text-white hover:bg-teal-700 whitespace-nowrap shrink-0"
        >
          <Plus className="h-4 w-4" />
          <span>{t("addDoctorBtn")}</span>
        </Link>
      </div>
      <Suspense fallback={<DoctorsListSkeleton />}>
        <DoctorsList />
      </Suspense>
    </div>
  );
}
