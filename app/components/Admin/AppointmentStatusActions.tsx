"use client";

import { useTranslations } from "next-intl";
import { useTransition } from "react";
import type { AppointmentStatus } from "@/app/db/schema";
import { updateAppointmentStatusAction } from "@/app/lib/actions";
import { cn } from "@/app/lib/utils";
import { Button } from "@/app/components/ui/button";

export function AppointmentStatusActions({
  appointmentId,
  currentStatus,
}: {
  appointmentId: number;
  currentStatus: AppointmentStatus;
}) {
  const t = useTranslations();
  const [isPending, startTransition] = useTransition();

  const handleStatusChange = (nextStatus: AppointmentStatus) => {
    startTransition(async () => {
      await updateAppointmentStatusAction(appointmentId, nextStatus);
    });
  };

  return (
    <div
      className={cn(
        "inline-flex items-center gap-1.5",
        isPending && "animate-pulse",
      )}
    >
      {currentStatus !== "confirmed" && currentStatus !== "completed" && (
        <Button
          size="sm"
          variant="outline"
          disabled={isPending}
          onClick={() => handleStatusChange("confirmed")}
        >
          {t("actionConfirm")}
        </Button>
      )}
      {currentStatus !== "completed" && currentStatus !== "cancelled" && (
        <Button
          size="sm"
          variant="secondary"
          disabled={isPending}
          onClick={() => handleStatusChange("completed")}
        >
          {t("actionComplete")}
        </Button>
      )}
      {currentStatus !== "cancelled" && currentStatus !== "completed" && (
        <Button
          size="sm"
          variant="ghost"
          disabled={isPending}
          className="text-rose-600 hover:bg-rose-50 hover:text-rose-700"
          onClick={() => handleStatusChange("cancelled")}
        >
          {t("actionCancel")}
        </Button>
      )}
    </div>
  );
}
