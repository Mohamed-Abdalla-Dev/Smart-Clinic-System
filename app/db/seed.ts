import { count } from 'drizzle-orm';
import { auth } from '../lib/auth';
import { db } from './index';
import { appointments, doctors, user } from './schema';

let seededChecked = false;

export const INITIAL_DOCTORS = [
  {
    nameAr: "د. سارة المنصوري",
    nameEn: "Dr. Sarah Al-Mansouri",
    specialtyAr: "طب الأسنان",
    specialtyEn: "Dentistry",
    bioAr:
      "استشارية طب وتجميل الأسنان وزراعة الأسنان الرقمية بخبرة تتجاوز 12 عاماً في العناية الدقيقة بصحة الفم.",
    bioEn:
      "Senior Consultant in Cosmetic Dentistry and Digital Implantology with over 12 years of precision oral care.",
    consultationFee: 120,
    avatarUrl: "/images/doctor_dental_female_1795703716458.jpg",
    availableDays: [0, 1, 2, 3, 4, 6],
    isActive: true,
  },
  {
    nameAr: "د. خالد الورفلي",
    nameEn: "Dr. Khaled Al-Warfalli",
    specialtyAr: "الجلدية",
    specialtyEn: "Dermatology",
    bioAr:
      "أخصائي الأمراض الجلدية والعلاج بالليزر الطبي وتشخيص الحالات المزمنة بأحدث البروتوكولات المعتمدة.",
    bioEn:
      "Specialist in Clinical Dermatology, Medical Laser Therapy, and evidence-based skin diagnostics.",
    consultationFee: 150,
    avatarUrl: "/images/doctor_dermatology_male_1795703716638.jpg",
    availableDays: [0, 1, 2, 3, 4],
    isActive: true,
  },
  {
    nameAr: "د. ليلى الفيتوري",
    nameEn: "Dr. Layla Al-Fitouri",
    specialtyAr: "الأطفال",
    specialtyEn: "Pediatrics",
    bioAr:
      "استشارية طب الأطفال وحديثي الولادة ومتابعة النمو والتطعيمات الدورية في بيئة مريحة للطفل والأسرة.",
    bioEn:
      "Consultant Pediatrician specializing in neonatal care, childhood development, and preventive immunization.",
    consultationFee: 100,
    avatarUrl: "/images/doctor_pediatrics_female_1795703716770.jpg",
    availableDays: [0, 1, 2, 3, 4, 6],
    isActive: true,
  },
  {
    nameAr: "د. أحمد السويحلي",
    nameEn: "Dr. Ahmed Al-Suwayhli",
    specialtyAr: "المختبر",
    specialtyEn: "Laboratory",
    bioAr:
      "استشاري التحاليل الطبية وعلم الأمراض السريري، إشراف مباشر على الفحوصات الشاملة والهرمونية السريعة.",
    bioEn:
      "Consultant in Clinical Pathology and Diagnostic Laboratory Medicine, overseeing rapid comprehensive panels.",
    consultationFee: 85,
    avatarUrl: "/images/doctor_lab_male_1795703716348.jpg",
    availableDays: [0, 1, 2, 3, 4, 6],
    isActive: true,
  },
  {
    nameAr: "د. نورة بن عامر",
    nameEn: "Dr. Noura Ben Amer",
    specialtyAr: "طب الأسنان",
    specialtyEn: "Dentistry",
    bioAr:
      "أخصائية تقويم الأسنان وعلاج الجذور المجهري للأطفال والبالغين بدقة عالية وبدون ألم.",
    bioEn:
      "Specialist in Orthodontics and Microscopic Endodontics for adults and children with gentle, pain-free protocols.",
    consultationFee: 135,
    avatarUrl: "/images/doctor_dental_female_1795703716458.jpg",
    availableDays: [0, 2, 3, 4, 6],
    isActive: true,
  },
  {
    nameAr: "د. طارق الغرياني",
    nameEn: "Dr. Tarek Al-Gharyani",
    specialtyAr: "الأطفال",
    specialtyEn: "Pediatrics",
    bioAr:
      "أخصائي طب الأطفال وحساسية الصدر والربو عند الأطفال مع خطط متابعة دورية شاملة.",
    bioEn:
      "Pediatric Pulmonology & Allergy Specialist focused on respiratory wellness and structured follow-up care.",
    consultationFee: 110,
    avatarUrl: "/images/doctor_dermatology_male_1795703716638.jpg",
    availableDays: [1, 2, 3, 4, 6],
    isActive: true,
  },
];

function formatDateYMD(offsetDays: number): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export async function ensureSeededDatabase(): Promise<void> {
  if (seededChecked) return;

  //  Adding the primary administrator account if there are no users
  const [{ userCount }] = await db.select({ userCount: count() }).from(user);
  if (Number(userCount) === 0) {
    await auth.api.signUpEmail({
      body: {
        name: 'Clinic Admin',
        email: 'admin@clinic.com',
        password: '123456',
        nameAr: 'مدير العيادة',
        nameEn: 'Clinic Admin',
        role: 'admin',
      },
    });
    console.log('✅ تم إنشاء حساب المدير عبر Better Auth (admin@clinic.com / 123456)');
  }

  const [{ value }] = await db.select({ value: count() }).from(doctors);
  if (Number(value) > 0) {
    seededChecked = true;
    return;
  }

  const insertedDoctors = await db
    .insert(doctors)
    .values(INITIAL_DOCTORS)
    .returning();

  const today = formatDateYMD(0);
  const tomorrow = formatDateYMD(1);

  if (insertedDoctors.length >= 4) {
    await db
      .insert(appointments)
      .values([
        {
          bookingRef: "CLN-4821",
          doctorId: insertedDoctors[0].id,
          patientName: "محمد عبدالله القذافي",
          patientPhone: "+218912345678",
          appointmentDate: today,
          timeSlot: "10:00 AM",
          notes: "فحص دوري وتنظيف أسنان",
          status: "confirmed",
        },
        {
          bookingRef: "CLN-5190",
          doctorId: insertedDoctors[1].id,
          patientName: "فاطمة الزهراء الترهوني",
          patientPhone: "+218923456789",
          appointmentDate: today,
          timeSlot: "11:30 AM",
          notes: "استشارة جلدية أولية",
          status: "pending",
        },
        {
          bookingRef: "CLN-6304",
          doctorId: insertedDoctors[2].id,
          patientName: "يوسف علي المبروك",
          patientPhone: "+218918765432",
          appointmentDate: today,
          timeSlot: "09:30 AM",
          notes: "متابعة تطعيمات الطفل",
          status: "completed",
        },
        {
          bookingRef: "CLN-7412",
          doctorId: insertedDoctors[3].id,
          patientName: "آمنة سالم الشريف",
          patientPhone: "+218945678901",
          appointmentDate: tomorrow,
          timeSlot: "10:30 AM",
          notes: "تحليل شامل للفيتامينات",
          status: "pending",
        },
      ])
      .onConflictDoNothing();
  }

  seededChecked = true;
}

ensureSeededDatabase()
  .then(() => {
    console.log('The active database has been fully populated!✅');
    process.exit(0);
  })
  .catch((err) => {
    console.error('An error occurred:❌', err);
    process.exit(1);
  });
