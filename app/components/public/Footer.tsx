import { useTranslations } from "next-intl";
import { Link } from "@/app/i18n/navigation";

export function Footer() {
  const t = useTranslations();

  return (
    <footer className="border-t border-slate-200 bg-slate-50/70 py-8 no-print">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-4 text-sm text-slate-600 sm:flex-row sm:items-center sm:px-6 lg:px-8">
        <div>
          <p className="font-semibold text-slate-800">{t("footerRights")}</p>
          <p className="mt-1 text-xs text-slate-500">{t("footerHours")}</p>
        </div>
        <div className="flex items-center gap-6 text-xs font-medium text-slate-600">
          <Link href="/" className="hover:text-teal-700 whitespace-nowrap">
            {t("navHome")}
          </Link>
          <Link
            href="/lookup"
            className="hover:text-teal-700 whitespace-nowrap"
          >
            {t("navLookup")}
          </Link>
          <Link href="/admin" className="hover:text-teal-700 whitespace-nowrap">
            {t("navReception")}
          </Link>
        </div>
      </div>
    </footer>
  );
}
