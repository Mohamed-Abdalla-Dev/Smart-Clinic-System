"use client";

import { Search } from "lucide-react";
import { useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { usePathname, useRouter } from "@/app/i18n/navigation";
import { Button } from "../ui/button";
import { Input } from "../ui/input";

export function LookupSearchForm() {
  const t = useTranslations();
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const initialQuery = searchParams.get("q") ?? "";
  const [query, setQuery] = useState(initialQuery);

  const handleSearch = (formData: FormData) => {
    const q = formData.get("q") as string;
    const cleaned = q?.trim();

    if (!cleaned || cleaned.length < 3) return;

    const params = new URLSearchParams(searchParams.toString());
    params.set("q", cleaned);

    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  };

  return (
    <form
      action={handleSearch}
      className="mt-8 flex flex-col gap-3 sm:flex-row"
    >
      <div className="relative flex-1">
        <Search className="pointer-events-none absolute top-1/2 -translate-y-1/2 inset-s-3.5 h-4 w-4 text-slate-400" />
        <Input
          name="q"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t("lookupPlaceholder")}
          className="ps-10"
          required
          minLength={3}
        />
      </div>
      <Button
        type="submit"
        size="lg"
        className=" h-10 cursor-pointer"
        disabled={query.trim().length < 3}
      >
        {t("lookupBtn")}
      </Button>
    </form>
  );
}
