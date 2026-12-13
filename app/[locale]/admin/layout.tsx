import { AdminNavHeader } from "@/app/components/Admin/AdminNavHeader";
import { Footer } from "@/app/components/public/Footer";
import { Navbar } from "@/app/components/public/Navbar";
import { Suspense } from "react";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col">
      <Suspense fallback={<div className="h-16 bg-slate-100 animate-pulse" />}>
        <Navbar />
      </Suspense>
      
      <main className="flex-1">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <Suspense
            fallback={<div className="h-16 bg-slate-100 animate-pulse" />}
          >
            <AdminNavHeader />
          </Suspense>
          {children}
        </div>
      </main>
      <Footer />
    </div>
  );
}
