import { Skeleton } from "@/app/components/ui/skeleton";

export function DoctorsListSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
        {Array.from({ length: 6 }).map((_, index) => (
          <div
            key={index}
            className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 sm:p-6 border border-slate-200 rounded-xl bg-white shadow-sm gap-4"
          >
            <div className="flex items-center gap-4 w-full sm:w-auto">
              <Skeleton className="h-16 w-16 rounded-xl shrink-0" />
              <div className="space-y-2 flex-1">
                <div className="flex items-center gap-2">
                  <Skeleton className="h-3 w-16" />
                  <Skeleton className="h-3 w-3 rounded-full" />
                  <Skeleton className="h-3 w-8" />
                </div>
                <Skeleton className="h-5 w-32 sm:w-40" />
                <Skeleton className="h-4 w-16" />
              </div>
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto justify-start mt-2 sm:mt-0 pt-3 sm:pt-0 border-t sm:border-t-0 border-slate-100">
              <Skeleton className="h-9 w-20 rounded-lg" />
              <Skeleton className="h-9 w-16 rounded-lg" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
