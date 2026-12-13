"use client";

import { Search } from "lucide-react";
import { useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { useDebouncedCallback } from "use-debounce";
import { usePathname, useRouter } from "@/app/i18n/navigation";

export function SearchInput() {
  const t = useTranslations();
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const { replace } = useRouter();

  const handleSearch = useDebouncedCallback((term: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (term.trim()) {
      params.set("query", term.trim());
    } else {
      params.delete("query");
    }
    const qs = params.toString();
    replace(`${pathname}${qs ? `?${qs}` : ""}`, { scroll: false });
  }, 300);

  return (
    <div className="relative w-full md:max-w-md">
      <Search className="pointer-events-none absolute top-1/2 -translate-y-1/2 inset-s-3.5 h-4 w-4 text-slate-400" />
      <input
        type="search"
        onChange={(e) => handleSearch(e.target.value)}
        defaultValue={searchParams.get("query")?.toString()}
        placeholder={t("searchPlaceholder")}
        aria-label={t("searchPlaceholder")}
        className="h-11 w-full rounded-lg border border-slate-200 bg-white ps-10 pe-4 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:border-teal-600"
      />
    </div>
  );
}
