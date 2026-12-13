import { CheckCircle2, Clock, ShieldCheck, XCircle } from "lucide-react";
import { useTranslations } from "next-intl";
import type { AppointmentStatus } from "@/app/db/schema";
import { cn } from "@/app/lib/utils";

export function StatusLabel({ status }: { status: AppointmentStatus }) {
  const t = useTranslations("statusLabels");

  const styles: Record<AppointmentStatus, string> = {
    pending: "text-amber-700",
    confirmed: "text-teal-700",
    completed: "text-slate-700",
    cancelled: "text-rose-700",
  };

  const icons: Record<AppointmentStatus, typeof Clock> = {
    pending: Clock,
    confirmed: ShieldCheck,
    completed: CheckCircle2,
    cancelled: XCircle,
  };

  const Icon = icons[status] || Clock;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap",
        styles[status],
      )}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" />
      <span>{t(status)}</span>
    </span>
  );
}
