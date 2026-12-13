import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { DoctorForm } from '@/app/components/Admin/Doctors/DoctorForm';
import { Card } from '@/app/components/ui/card';
import { Skeleton } from '@/app/components/ui/skeleton';
import { getDoctorById } from '@/app/db/queries';

async function EditDoctorContent({
  params,
}: {
  params: Promise<{ doctorId: string }>;
}) {
  const { doctorId } = await params;
  const id = Number(doctorId);
  if (!Number.isInteger(id) || id <= 0) {
    notFound();
  }

  const doctor = await getDoctorById(id);
  if (!doctor) {
    notFound();
  }

  return <DoctorForm doctor={doctor} />;
}

export default function EditDoctorPage({
  params,
}: {
  params: Promise<{ doctorId: string }>;
}) {
  return (
    <Suspense
      fallback={
        <Card className="max-w-3xl p-8 space-y-4">
          <Skeleton className="h-8 w-56" />
          <Skeleton className="h-11 w-full" />
          <Skeleton className="h-24 w-full" />
        </Card>
      }
    >
      <EditDoctorContent params={params} />
    </Suspense>
  );
}
