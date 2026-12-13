import type { Metadata } from "next";
import { Footer } from "@/app/components/public/Footer";
import { LoginForm } from "@/app/components/public/LoginForm";
import { Navbar } from "@/app/components/public/Navbar";
import { Suspense } from "react";

type PageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale } = await params;
  return {
    title:
      locale === "ar"
        ? "تسجيل الدخول | عيادة الشفاء الذكية"
        : "Sign In | Shifa Smart Clinic",
  };
}

export default async function LoginPage() {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50/60">
      <Navbar />
      <main className="flex flex-1 items-center justify-center px-4 py-12 sm:px-6 lg:px-8">
        <Suspense fallback={<LoginFormSkeleton />}>
          <LoginForm />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}

function LoginFormSkeleton() {
  return (
    <div className="w-full max-w-md space-y-8 rounded-2xl bg-white p-8 shadow-xl shadow-slate-200/50">
      <div className="h-8 w-48 animate-pulse rounded bg-slate-200 mx-auto" />
      <div className="space-y-4 pt-4">
        <div className="h-12 animate-pulse rounded bg-slate-100" />
        <div className="h-12 animate-pulse rounded bg-slate-100" />
        <div className="h-12 animate-pulse rounded bg-blue-100/50" />
      </div>
    </div>
  );
}
