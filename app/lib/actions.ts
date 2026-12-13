"use server";
import { revalidatePath } from "next/cache";
import {
  createAppointmentAtomic,
  createDoctor,
  deleteDoctor,
  NotFoundError,
  SlotConflictError,
  updateAppointmentStatus,
  updateDoctor,
} from "@/app/db/queries";
import type { Appointment, AppointmentStatus, Doctor } from "@/app/db/schema";
import { createAppointmentSchema, doctorFormSchema } from "./validators";
import { APIError } from "better-auth/api";
import { headers } from "next/headers";
import { auth } from "@/app/lib/auth";
import z from "zod";
import { redirect } from "next/navigation";

async function requireAdmin() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });
  if (!session?.user) {
    throw new Error("Unauthorized: Admin access required.");
  }
  return session.user;
}

export interface BookingActionState {
  status: "idle" | "success" | "error";
  message?: string;
  fieldErrors?: Record<string, string[]>;
  bookingRef?: string;
}

export async function createAppointmentAction(
  _prevState: BookingActionState,
  formData: FormData,
): Promise<BookingActionState> {
  const raw = {
    doctorId: formData.get("doctorId"),
    appointmentDate: String(formData.get("appointmentDate") || ""),
    timeSlot: String(formData.get("timeSlot") || ""),
    patientName: String(formData.get("patientName") || ""),
    patientPhone: String(formData.get("patientPhone") || ""),
    notes: String(formData.get("notes") || ""),
  };

  const parsed = createAppointmentSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      status: "error",
      message: "Please check the highlighted fields.",
      fieldErrors: z.flattenError(parsed.error).fieldErrors,
    };
  }

  let bookingRef = "";

  try {
    const { appointment } = await createAppointmentAtomic(parsed.data);
    bookingRef = appointment.bookingRef;

    revalidatePath("/");
    revalidatePath("/admin");
  } catch (error) {
    console.error("Booking Action Error:", error);
    if (error instanceof SlotConflictError) {
      return {
        status: "error",
        message: "SLOT_CONFLICT",
      };
    }
    if (error instanceof NotFoundError) {
      return {
        status: "error",
        message: "Selected doctor is not available.",
      };
    }
    return {
      status: "error",
      message: "Failed to create appointment. Please try again.",
    };
  }

  const locale = String(formData.get("locale") || "ar");
  redirect(`/${locale}/ticket/${bookingRef}`);
}

export interface DoctorActionState {
  status: "idle" | "success" | "error";
  message?: string;
  fieldErrors?: Record<string, string[]>;
  doctor?: Doctor;
}

export async function saveDoctorAction(
  doctorId: number | null,
  _prevState: DoctorActionState,
  formData: FormData,
): Promise<DoctorActionState> {
  await requireAdmin();

  const daysRaw = formData.getAll("availableDays").map((v) => Number(v));
  const raw = {
    nameAr: String(formData.get("nameAr") || ""),
    nameEn: String(formData.get("nameEn") || ""),
    specialtyAr: String(formData.get("specialtyAr") || ""),
    specialtyEn: String(formData.get("specialtyEn") || ""),
    bioAr: String(formData.get("bioAr") || ""),
    bioEn: String(formData.get("bioEn") || ""),
    consultationFee: formData.get("consultationFee"),
    avatarUrl: String(formData.get("avatarUrl") || ""),
    availableDays: daysRaw,
    isActive:
      formData.get("isActive") === "true" || formData.get("isActive") === "on",
  };

  const parsed = doctorFormSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      status: "error",
      message: "Please review the doctor profile fields.",
      fieldErrors: z.flattenError(parsed.error).fieldErrors,
    };
  }

  try {
    const doctor = doctorId
      ? await updateDoctor(doctorId, parsed.data)
      : await createDoctor(parsed.data);

    revalidatePath("/");
    revalidatePath("/admin");

    return {
      status: "success",
      doctor,
    };
  } catch {
    return {
      status: "error",
      message: "Failed to save doctor profile.",
    };
  }
}

export async function updateAppointmentStatusAction(
  appointmentId: number,
  status: AppointmentStatus,
): Promise<{ ok: boolean; appointment?: Appointment; error?: string }> {
  try {
    await requireAdmin();
    const appointment = await updateAppointmentStatus(appointmentId, status);

    revalidatePath("/");
    revalidatePath("/admin");

    return { ok: true, appointment };
  } catch {
    return { ok: false, error: "Status update failed" };
  }
}

export async function deleteDoctorAction(
  doctorId: number,
): Promise<{ ok: boolean; error?: string }> {
  try {
    await requireAdmin();
    await deleteDoctor(doctorId);

    revalidatePath("/");
    revalidatePath("/admin");

    return { ok: true };
  } catch {
    return { ok: false, error: "Delete failed" };
  }
}

export async function authenticate(
  _prevState: string | undefined,
  formData: FormData,
) {
  const email = String(formData.get("email") || "").trim();
  const password = String(formData.get("password") || "");
  const locale = String(formData.get("locale") || "ar");

  try {
    await auth.api.signInEmail({
      body: {
        email,
        password,
      },
      headers: await headers(),
    });
  } catch (error) {
    if (error instanceof APIError) {
      return locale === "ar"
        ? "البريد الإلكتروني أو كلمة المرور غير صحيحة."
        : "Invalid email or password.";
    }
    return locale === "ar"
      ? "حدث خطأ أثناء تسجيل الدخول."
      : "Something went wrong during sign in.";
  }

  redirect(`/${locale}/admin`);
}

export async function logoutAction(locale = "ar") {
  await auth.api.signOut({
    headers: await headers(),
  });
  redirect(`/${locale}/login`);
}
