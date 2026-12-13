import crypto from "crypto";
import { and, asc, desc, eq, ilike, ne, or } from "drizzle-orm";
import { db } from "./index";
import {
  appointments,
  doctors,
  type AppointmentStatus,
  type Doctor,
  type NewDoctor,
} from "./schema";

export class SlotConflictError extends Error {
  constructor(message = "Selected time slot is already booked.") {
    super(message);
    this.name = "SlotConflictError";
  }
}

export class NotFoundError extends Error {
  constructor(message = "Resource not found.") {
    super(message);
    this.name = "NotFoundError";
  }
}

export async function listDoctors(params?: {
  query?: string;
  specialty?: string;
  includeInactive?: boolean;
}): Promise<Doctor[]> {
  try {
    const conditions = [];
    if (!params?.includeInactive) {
      conditions.push(eq(doctors.isActive, true));
    }

    const q = params?.query?.trim();
    if (q) {
      const pattern = `%${q}%`;
      conditions.push(
        or(
          ilike(doctors.nameAr, pattern),
          ilike(doctors.nameEn, pattern),
          ilike(doctors.specialtyAr, pattern),
          ilike(doctors.specialtyEn, pattern),
          ilike(doctors.bioAr, pattern),
          ilike(doctors.bioEn, pattern),
        )!,
      );
    }

    const spec = params?.specialty?.trim();
    if (spec && spec !== "all") {
      conditions.push(
        or(eq(doctors.specialtyAr, spec), eq(doctors.specialtyEn, spec))!,
      );
    }

    return await db
      .select()
      .from(doctors)
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(asc(doctors.id));
  } catch (error) {
    console.error("Database query failed in listDoctors:", error);
    throw new Error("Unable to load doctors directory.", { cause: error });
  }
}

export async function getDoctorById(id: number): Promise<Doctor | null> {
  try {
    const rows = await db
      .select()
      .from(doctors)
      .where(eq(doctors.id, id))
      .limit(1);
    return rows[0] ?? null;
  } catch (error) {
    console.error("Database query failed in getDoctorById:", error);
    throw new Error("Unable to load doctor details.", { cause: error });
  }
}

export async function getBookedSlots(
  doctorId: number,
  appointmentDate: string,
): Promise<string[]> {
  try {
    const rows = await db
      .select({ timeSlot: appointments.timeSlot })
      .from(appointments)
      .where(
        and(
          eq(appointments.doctorId, doctorId),
          eq(appointments.appointmentDate, appointmentDate),
          ne(appointments.status, "cancelled"),
        ),
      );
    return rows.map((r) => r.timeSlot);
  } catch (error) {
    console.error("Database query failed in getBookedSlots:", error);
    throw new Error("Unable to verify slot availability.", { cause: error });
  }
}

function generateBookingRef(): string {
  const digits = crypto.randomInt(1000, 9999);
  return `CLN-${digits}`;
}

export async function createAppointmentAtomic(input: {
  doctorId: number;
  patientName: string;
  patientPhone: string;
  appointmentDate: string;
  timeSlot: string;
  notes?: string;
}) {
  try {
    const doctorRows = await db
      .select()
      .from(doctors)
      .where(eq(doctors.id, input.doctorId))
      .limit(1);

    const doctor = doctorRows[0];
    if (!doctor || !doctor.isActive) {
      throw new NotFoundError("Selected doctor is not available.");
    }

    const [year, month, day] = input.appointmentDate.split("-").map(Number);
    const dayOfWeek = new Date(Date.UTC(year, month - 1, day)).getUTCDay();
    if (!doctor.availableDays.includes(dayOfWeek)) {
      throw new SlotConflictError(
        "Doctor is not available on the selected date.",
      );
    }

    const existing = await db
      .select({ id: appointments.id })
      .from(appointments)
      .where(
        and(
          eq(appointments.doctorId, input.doctorId),
          eq(appointments.appointmentDate, input.appointmentDate),
          eq(appointments.timeSlot, input.timeSlot),
          ne(appointments.status, "cancelled"),
        ),
      )
      .limit(1);

    if (existing.length > 0) {
      throw new SlotConflictError("This time slot has already been booked.");
    }

    let bookingRef = generateBookingRef();
    for (let attempt = 0; attempt < 5; attempt++) {
      const refMatch = await db
        .select({ id: appointments.id })
        .from(appointments)
        .where(eq(appointments.bookingRef, bookingRef))
        .limit(1);
      if (refMatch.length === 0) break;
      bookingRef = generateBookingRef();
    }

    const [created] = await db
      .insert(appointments)
      .values({
        bookingRef,
        doctorId: input.doctorId,
        patientName: input.patientName.trim(),
        patientPhone: input.patientPhone.trim(),
        appointmentDate: input.appointmentDate,
        timeSlot: input.timeSlot,
        notes: (input.notes || "").trim(),
        status: "pending",
      })
      .returning();

    return { appointment: created, doctor };
  } catch (error: unknown) {
    if (error instanceof SlotConflictError || error instanceof NotFoundError) {
      throw error;
    }
    const pgCode =
      typeof error === "object" && error !== null && "code" in error
        ? String((error as { code?: unknown }).code)
        : "";
    if (pgCode === "23505") {
      throw new SlotConflictError("This time slot has already been booked.");
    }
    console.error("Database query failed in createAppointmentAtomic:", error);
    throw new Error("Failed to create appointment. Please try again.", {
      cause: error,
    });
  }
}

export async function getAppointmentByRef(bookingRef: string) {
  try {
    const normalized = bookingRef.trim().toUpperCase();
    const rows = await db
      .select({
        appointment: appointments,
        doctor: doctors,
      })
      .from(appointments)
      .innerJoin(doctors, eq(appointments.doctorId, doctors.id))
      .where(eq(appointments.bookingRef, normalized))
      .limit(1);

    return rows[0] ?? null;
  } catch (error) {
    console.error("Database query failed in getAppointmentByRef:", error);
    throw new Error("Unable to look up appointment.", { cause: error });
  }
}

export async function lookupAppointments(query: string) {
  try {
    const cleaned = query.trim();
    const upper = cleaned.toUpperCase();
    const rows = await db
      .select({
        appointment: appointments,
        doctor: doctors,
      })
      .from(appointments)
      .innerJoin(doctors, eq(appointments.doctorId, doctors.id))
      .where(
        or(
          eq(appointments.bookingRef, upper),
          eq(appointments.patientPhone, cleaned),
          ilike(appointments.patientPhone, `%${cleaned}%`),
        )!,
      )
      .orderBy(desc(appointments.appointmentDate), desc(appointments.createdAt))
      .limit(10);

    return rows;
  } catch (error) {
    console.error("Database query failed in lookupAppointments:", error);
    throw new Error("Unable to search appointments.", { cause: error });
  }
}

export async function getAdminAppointments(params: {
  date?: string;
  status?: string;
}) {
  try {
    const baseDate = params.date?.trim();
    const dateCondition = baseDate
      ? eq(appointments.appointmentDate, baseDate)
      : undefined;

    const allForDate = await db
      .select({
        status: appointments.status,
      })
      .from(appointments)
      .where(dateCondition);

    const kpis = {
      total: allForDate.length,
      confirmed: allForDate.filter((a) => a.status === "confirmed").length,
      pending: allForDate.filter((a) => a.status === "pending").length,
      completed: allForDate.filter((a) => a.status === "completed").length,
      cancelled: allForDate.filter((a) => a.status === "cancelled").length,
    };

    const conditions = [];
    if (dateCondition) conditions.push(dateCondition);
    if (params.status && params.status !== "all") {
      conditions.push(
        eq(appointments.status, params.status as AppointmentStatus),
      );
    }

    const list = await db
      .select({
        appointment: appointments,
        doctor: doctors,
      })
      .from(appointments)
      .innerJoin(doctors, eq(appointments.doctorId, doctors.id))
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(asc(appointments.appointmentDate), asc(appointments.timeSlot));

    return { kpis, appointments: list };
  } catch (error) {
    console.error("Database query failed in getAdminAppointments:", error);
    throw new Error("Unable to load reception schedule.", { cause: error });
  }
}

export async function updateAppointmentStatus(
  id: number,
  status: AppointmentStatus,
) {
  try {
    const [updated] = await db
      .update(appointments)
      .set({ status })
      .where(eq(appointments.id, id))
      .returning();

    if (!updated) {
      throw new NotFoundError("Appointment not found.");
    }
    return updated;
  } catch (error) {
    if (error instanceof NotFoundError) throw error;
    console.error("Database update failed in updateAppointmentStatus:", error);
    throw new Error("Failed to update appointment status.", { cause: error });
  }
}

export async function createDoctor(data: Omit<NewDoctor, "id" | "createdAt">) {
  try {
    const [created] = await db.insert(doctors).values(data).returning();
    return created;
  } catch (error) {
    console.error("Database insert failed in createDoctor:", error);
    throw new Error("Failed to create doctor profile.", { cause: error });
  }
}

export async function updateDoctor(
  id: number,
  data: Partial<Omit<NewDoctor, "id" | "createdAt">>,
) {
  try {
    const [updated] = await db
      .update(doctors)
      .set(data)
      .where(eq(doctors.id, id))
      .returning();

    if (!updated) {
      throw new NotFoundError("Doctor not found.");
    }
    return updated;
  } catch (error) {
    if (error instanceof NotFoundError) throw error;
    console.error("Database update failed in updateDoctor:", error);
    throw new Error("Failed to update doctor profile.", { cause: error });
  }
}

export async function deleteDoctor(id: number) {
  try {
    const [deleted] = await db
      .delete(doctors)
      .where(eq(doctors.id, id))
      .returning();
    if (!deleted) {
      throw new NotFoundError("Doctor not found.");
    }
    return deleted;
  } catch (error) {
    if (error instanceof NotFoundError) throw error;
    console.error("Database delete failed in deleteDoctor:", error);
    throw new Error("Failed to remove doctor.", { cause: error });
  }
}
