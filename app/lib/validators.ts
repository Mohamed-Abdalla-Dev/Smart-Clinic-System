import { z } from "zod";

export const CLINIC_SPECIALTIES = [
  { ar: "طب الأسنان", en: "Dentistry" },
  { ar: "الجلدية", en: "Dermatology" },
  { ar: "الأطفال", en: "Pediatrics" },
  { ar: "المختبر", en: "Laboratory" },
] as const;

export const APPOINTMENT_STATUSES = [
  "pending",
  "confirmed",
  "completed",
  "cancelled",
] as const;

export const createAppointmentSchema = z.object({
  doctorId: z.coerce.number().int().positive(),
  appointmentDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid appointment date format"),
  timeSlot: z.string().min(3, "Please select a time slot").max(30),
  patientName: z
    .string()
    .trim()
    .min(2, "Patient full name must be at least 2 characters")
    .max(120),
  patientPhone: z
    .string()
    .trim()
    .regex(/^[+\d][\d\s-]{6,18}$/, "Please enter a valid phone number"),
  notes: z.string().trim().max(500).optional().default(""),
});

export const updateAppointmentStatusSchema = z.object({
  status: z.enum(APPOINTMENT_STATUSES),
});

export const doctorFormSchema = z.object({
  nameAr: z.string().trim().min(2).max(120),
  nameEn: z.string().trim().min(2).max(120),
  specialtyAr: z.string().trim().min(2).max(80),
  specialtyEn: z.string().trim().min(2).max(80),
  bioAr: z.string().trim().min(10).max(800),
  bioEn: z.string().trim().min(10).max(800),
  consultationFee: z.coerce.number().int().min(10).max(10000),
  avatarUrl: z
    .string()
    .trim()
    .min(1)
    .refine(
      (val) => val.startsWith("/src/assets/") || val.startsWith("https://"),
      "Avatar URL must be a valid clinical asset path or HTTPS URL",
    ),
  availableDays: z
    .array(z.number().int().min(0).max(6))
    .min(1, "Select at least one working day"),
  isActive: z.boolean().default(true),
});

export type CreateAppointmentInput = z.infer<typeof createAppointmentSchema>;
export type DoctorFormInput = z.infer<typeof doctorFormSchema>;
