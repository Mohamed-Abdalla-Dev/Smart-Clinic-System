import type { Metadata } from "next";
import { NextIntlClientProvider, hasLocale } from "next-intl";
import { getMessages } from "next-intl/server";
import { notFound } from "next/navigation";
import { cairo, ibmPlexMono, plusJakartaSans } from "@/app/components/ui/fonts";
import { routing } from "../i18n/routing";
import "@/app/globals.css";

export const metadata: Metadata = {
  title: "عيادة الشفاء الذكية | Shifa Smart Clinic",
  description: "نظام حجز المواعيد وإدارة العيادات الطبية",
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}>) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  const messages = await getMessages();
  const dir = locale === "ar" ? "rtl" : "ltr";

  return (
    <html
      lang={locale}
      dir={dir}
      data-scroll-behavior="smooth"
      className={`${cairo.variable} ${plusJakartaSans.variable} ${ibmPlexMono.variable}`}
    >
      <body className=" min-h-screen bg-background text-foreground antialiased">
        <NextIntlClientProvider messages={messages}>
          {children}
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
