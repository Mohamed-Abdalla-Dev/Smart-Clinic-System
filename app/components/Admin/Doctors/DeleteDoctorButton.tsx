"use client";

import { Trash2 } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useState, useTransition } from "react";
import { deleteDoctorAction } from "@/app/lib/actions";
import { cn } from "@/app/lib/utils";
import { Button } from "@/app/components/ui/button";

export function DeleteDoctorButton({ doctorId }: { doctorId: number }) {
  const t = useTranslations();
  const locale = useLocale();
  const [confirming, setConfirming] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleDelete = () => {
    setErrorMsg(null);
    startTransition(async () => {
      const res = await deleteDoctorAction(doctorId);
      setConfirming(false);
      if (!res.ok) {
        setErrorMsg(
          locale === "ar"
            ? "لا يمكن حذف طبيب لديه مواعيد مسجلة؛ يمكنك إيقاف تفعيله بدلاً من ذلك."
            : "Cannot delete a doctor with existing appointments; deactivate instead.",
        );
      }
    });
  };

  return (
    <div className="flex flex-col items-end gap-1">
      {confirming ? (
        <div
          className={cn(
            "flex items-center gap-1",
            isPending && "animate-pulse",
          )}
        >
          <Button
            size="sm"
            variant="destructive"
            disabled={isPending}
            onClick={handleDelete}
          >
            {t("actionConfirm")}
          </Button>
          <Button
            size="sm"
            variant="ghost"
            disabled={isPending}
            onClick={() => setConfirming(false)}
          >
            {t("cancelBtn")}
          </Button>
        </div>
      ) : (
        <Button
          size="sm"
          variant="ghost"
          className="text-rose-600 hover:bg-rose-50 hover:text-rose-700"
          onClick={() => setConfirming(true)}
        >
          <Trash2 className="h-3.5 w-3.5" />
          <span>{t("deleteDoctorBtn")}</span>
        </Button>
      )}
      {errorMsg && (
        <p className="text-[11px] text-rose-600 max-w-50 text-end">
          {errorMsg}
        </p>
      )}
    </div>
  );
}
