import { getTranslations } from "next-intl/server";
import { SpecialtyFilter } from "@/app/components/ui/SpecialtyFilter";
import { SearchInput } from "@/app/components/ui/SearchInput";
import { DoctorsDirectoryList } from "@/app/components/Doctors/DoctorsDirectory";

export async function DoctorsSearchSection({
  searchParams,
}: {
  searchParams: Promise<{ query?: string; specialty?: string }>;
}) {
  const t = await getTranslations();
  const resolvedParams = await searchParams;
  const query = resolvedParams.query ?? "";
  const specialty = resolvedParams.specialty ?? "all";

  return (
    <section
      id="doctors"
      className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16"
    >
      <div className="mb-8 flex flex-col gap-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">
            {t("doctorsDirectoryTitle")}
          </h2>
        </div>

        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <SearchInput />
          <SpecialtyFilter />
        </div>
      </div>

      <DoctorsDirectoryList query={query} specialty={specialty} />
    </section>
  );
}
