import { Card } from "@/app/components/ui/card";
import { Skeleton } from "@/app/components/ui/skeleton";

export function DoctorsSectionSkeleton() {
  return (
    <section
      id="doctors"
      className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16"
    >
      <div className="mb-8 flex flex-col gap-6">
        <div>
          <Skeleton className="h-8 w-48 sm:h-9 sm:w-64" />
        </div>

        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <Skeleton className="h-11 w-full md:w-72 rounded-lg" />
          <Skeleton className="h-11 w-full md:w-48 rounded-lg" />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, idx) => (
          <Card key={idx} className="p-6">
            <div className="flex items-start gap-4">
              <Skeleton className="h-20 w-20 rounded-xl shrink-0" />
              <div className="flex-1 space-y-2.5">
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
                <Skeleton className="h-4 w-1/3" />
              </div>
            </div>
            <div className="mt-4 space-y-2">
              <Skeleton className="h-3.5 w-full" />
              <Skeleton className="h-3.5 w-5/6" />
            </div>
            <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4">
              <Skeleton className="h-5 w-20" />
              <Skeleton className="h-10 w-28 rounded-lg" />
            </div>
          </Card>
        ))}
      </div>
    </section>
  );
}
