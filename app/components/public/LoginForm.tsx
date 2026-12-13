"use client";

import { AlertCircle, Lock, Mail, Stethoscope } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useActionState } from "react";
import { authenticate } from "@/app/lib/actions";
import { Button } from "@/app/components/ui/button";
import { Card } from "@/app/components/ui/card";
import { Input, Label } from "@/app/components/ui/input";

export function LoginForm() {
  const t = useTranslations();
  const locale = useLocale();
  const [errorMessage, formAction, isPending] = useActionState(
    authenticate,
    undefined,
  );

  return (
    <Card className="w-full max-w-md p-8 shadow-sm">
      <div className="flex flex-col items-center text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal-600 text-white">
          <Stethoscope className="h-6 w-6" />
        </div>
        <h1 className="mt-4 text-2xl font-bold text-slate-900">
          {t("adminSignInTitle")}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          {t("adminSignInDesc")}
        </p>
      </div>

      <form action={formAction} className="mt-6 space-y-4">
        <input type="hidden" name="locale" value={locale} />

        {errorMessage && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-800"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
            <span>{errorMessage}</span>
          </div>
        )}

        <div className="space-y-1.5">
          <Label htmlFor="email">
            {locale === "ar" ? "البريد الإلكتروني" : "Email Address"}
          </Label>
          <div className="relative">
            <Mail className="pointer-events-none absolute top-1/2 -translate-y-1/2 inset-s-3.5 h-4 w-4 text-slate-400" />
            <Input
              id="email"
              name="email"
              type="email"
              dir="ltr"
              required
              placeholder="admin@clinic.com"
              className="ps-10"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="password">
            {locale === "ar" ? "كلمة المرور" : "Password"}
          </Label>
          <div className="relative">
            <Lock className="pointer-events-none absolute top-1/2 -translate-y-1/2 inset-s-3.5 h-4 w-4 text-slate-400" />
            <Input
              id="password"
              name="password"
              type="password"
              dir="ltr"
              required
              minLength={6}
              placeholder="••••••"
              className="ps-10"
            />
          </div>
        </div>

        <Button type="submit" size="lg" className="w-full" disabled={isPending}>
          {isPending
            ? locale === "ar"
              ? "جاري تسجيل الدخول..."
              : "Signing in..."
            : t("adminSignInBtn")}
        </Button>
      </form>
    </Card>
  );
}
