import type { Metadata } from "next";
import { Suspense } from "react";
import { HeroSection } from "@/app/components/public/HeroSection";
import { DoctorsSearchSection } from "@/app/components/Doctors/DoctorsSearchSection";
import { DoctorsSectionSkeleton } from "@/app/components/Doctors/DoctorsSectionSkeleton";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  return {
    title:
      locale === "ar"
        ? "عيادة الشفاء الذكية | حجز المواعيد الطبية"
        : "Shifa Smart Clinic | Instant Medical Booking",
  };
}

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ query?: string; specialty?: string }>;
}) {
  return (
    <div className="bg-white">
      <HeroSection />

      <Suspense fallback={<DoctorsSectionSkeleton />}>
        <DoctorsSearchSection searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
