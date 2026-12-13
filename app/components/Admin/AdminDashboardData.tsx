import { AppointmentStatusActions } from "@/app/components/Admin/AppointmentStatusActions";
import { StatusLabel } from "@/app/components/ui/StatusLabel";
import { Card } from "@/app/components/ui/card";
import { getAdminAppointments } from "@/app/db/queries";
import { formatSlotLabel } from "@/app/lib/slots";
import { getTranslations } from "next-intl/server";
import { Phone } from "lucide-react";

export async function AdminDashboardData({
  searchParams,
  locale,
  today,
}: {
  searchParams: Promise<{ date?: string; status?: string }>;
  locale: string;
  today: string;
}) {
  const resolvedSearch = await searchParams;
  const lang = locale as "ar" | "en";
  const t = await getTranslations();

  const selectedDate = resolvedSearch.date || today;
  const selectedStatus = resolvedSearch.status || "all";

  const data = await getAdminAppointments({
    date: selectedDate,
    status: selectedStatus,
  });

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Card className="p-5">
          <p className="text-xs font-medium text-slate-500">{t("kpiTotal")}</p>
          <p className="mt-2 text-3xl font-bold text-slate-900 tabular-nums">
            {data.kpis.total}
          </p>
        </Card>
        <Card className="p-5">
          <p className="text-xs font-medium text-teal-700">
            {t("kpiConfirmed")}
          </p>
          <p className="mt-2 text-3xl font-bold text-teal-700 tabular-nums">
            {data.kpis.confirmed}
          </p>
        </Card>
        <Card className="p-5">
          <p className="text-xs font-medium text-amber-700">
            {t("kpiPending")}
          </p>
          <p className="mt-2 text-3xl font-bold text-amber-700 tabular-nums">
            {data.kpis.pending}
          </p>
        </Card>
        <Card className="p-5">
          <p className="text-xs font-medium text-rose-700">
            {t("kpiCancelled")}
          </p>
          <p className="mt-2 text-3xl font-bold text-rose-700 tabular-nums">
            {data.kpis.cancelled}
          </p>
        </Card>
      </div>

      {/* Appointments Table */}
      <Card className="overflow-hidden">
        {data.appointments.length === 0 ? (
          <div className="px-6 py-14 text-center text-sm text-slate-500">
            {t("noAppointmentsDay")}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-start text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                <tr>
                  <th className="px-4 py-3.5 text-start">{t("tableRef")}</th>
                  <th className="px-4 py-3.5 text-start">
                    {t("tablePatient")}
                  </th>
                  <th className="px-4 py-3.5 text-start">{t("tablePhone")}</th>
                  <th className="px-4 py-3.5 text-start">{t("tableDoctor")}</th>
                  <th className="px-4 py-3.5 text-start">{t("tableTime")}</th>
                  <th className="px-4 py-3.5 text-start">{t("tableStatus")}</th>
                  <th className="px-4 py-3.5 text-end">{t("tableActions")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.appointments.map(({ appointment, doctor }) => {
                  const docName = lang === "ar" ? doctor.nameAr : doctor.nameEn;

                  return (
                    <tr key={appointment.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3.5 font-mono-tabular text-xs font-bold text-teal-700 whitespace-nowrap">
                        {appointment.bookingRef}
                      </td>
                      <td className="px-4 py-3.5 font-medium text-slate-900">
                        <div>{appointment.patientName}</div>
                        {appointment.notes && (
                          <p className="mt-0.5 text-xs text-slate-500 truncate max-w-50">
                            {appointment.notes}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <a
                          href={`tel:${appointment.patientPhone}`}
                          dir="ltr"
                          className="inline-flex items-center gap-1.5 font-mono-tabular text-xs font-medium text-slate-700 hover:text-teal-700"
                        >
                          <Phone className="h-3.5 w-3.5 text-teal-600" />
                          <span>{appointment.patientPhone}</span>
                        </a>
                      </td>
                      <td className="px-4 py-3.5 text-slate-700 whitespace-nowrap">
                        {docName}
                      </td>
                      <td className="px-4 py-3.5 font-mono-tabular text-xs font-semibold text-slate-800 whitespace-nowrap">
                        {formatSlotLabel(appointment.timeSlot, lang)}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <StatusLabel status={appointment.status} />
                      </td>
                      <td className="px-4 py-3.5 text-end whitespace-nowrap">
                        <AppointmentStatusActions
                          appointmentId={appointment.id}
                          currentStatus={appointment.status}
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
