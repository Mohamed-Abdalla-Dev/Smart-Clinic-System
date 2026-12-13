import { FileQuestion } from "lucide-react";
import { useLocale } from "next-intl";
import { Card } from "@/app/components/ui/card";
import { Link } from "@/app/i18n/navigation";

export default function NotFoundPage() {
  const locale = useLocale();
  const isAr = locale === "ar";

  return (
    <div className="flex min-h-screen flex-col bg-slate-50/50">
      <main className="flex flex-1 items-center justify-center px-4 py-16">
        <Card className="w-full max-w-md p-8 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-teal-50 text-teal-700">
            <FileQuestion className="h-7 w-7" />
          </div>
          <p className="mt-4 font-mono-tabular text-sm font-bold text-teal-700">
            404
          </p>
          <h1 className="mt-1 text-2xl font-bold text-slate-900">
            {isAr ? "الصفحة أو السجل غير موجود" : "Page or Record Not Found"}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            {isAr
              ? "عذراً، الرابط الذي تحاول الوصول إليه غير صحيح أو أن الطبيب/التذكرة المطلوبة غير متوفرة."
              : "Sorry, the page you are looking for does not exist or the requested doctor/ticket is unavailable."}
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/"
              className="inline-flex h-10 items-center justify-center rounded-lg bg-teal-600 px-5 text-sm font-medium text-white hover:bg-teal-700"
            >
              {isAr ? "العودة للرئيسية" : "Back to Home"}
            </Link>
            <Link
              href="/lookup"
              className="inline-flex h-10 items-center justify-center rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              {isAr ? "استعلام عن حجز" : "Lookup Booking"}
            </Link>
          </div>
        </Card>
      </main>
    </div>
  );
}
