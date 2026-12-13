"use client";
import { Stethoscope } from "lucide-react";
import Image from "next/image";
import { useState } from "react";

export function DoctorAvatar({
  src,
  alt,
  className = "h-20 w-20",
}: {
  src: string;
  alt: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`${className} flex shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-teal-50 text-teal-700`}
        aria-label={alt}
      >
        <Stethoscope className="h-7 w-7" />
      </div>
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      width={80}
      height={80}
      loading="lazy"
      onError={() => setFailed(true)}
      className={`${className} shrink-0 rounded-xl border border-slate-200 object-cover bg-slate-100`}
    />
  );
}
