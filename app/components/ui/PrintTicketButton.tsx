"use client";

import { Check, Copy, Printer } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { Button } from "@/app/components/ui/button";

export function PrintTicketButton({ bookingRef }: { bookingRef: string }) {
  const t = useTranslations();
  const locale = useLocale();
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(bookingRef);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <Button type="button" variant="outline" onClick={() => window.print()}>
        <Printer className="h-4 w-4" />
        <span>{t("printTicket")}</span>
      </Button>

      <Button type="button" variant="outline" onClick={handleCopy}>
        {copied ? (
          <>
            <Check className="h-4 w-4 text-teal-600" />
            <span className="text-teal-700">
              {locale === "ar" ? "تم النسخ" : "Copied"}
            </span>
          </>
        ) : (
          <>
            <Copy className="h-4 w-4" />
            <span>{locale === "ar" ? "نسخ الرقم" : "Copy Ref"}</span>
          </>
        )}
      </Button>
    </div>
  );
}
