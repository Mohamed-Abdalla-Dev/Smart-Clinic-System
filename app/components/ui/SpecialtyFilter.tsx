'use client';

import { useLocale, useTranslations } from 'next-intl';
import { useSearchParams } from 'next/navigation';
import { useOptimistic, useTransition } from 'react';
import { usePathname, useRouter } from '@/app/i18n/navigation';
import { cn } from '@/app/lib/utils';
import { CLINIC_SPECIALTIES } from '@/app/lib/validators';

export function SpecialtyFilter() {
  const t = useTranslations();
  const locale = useLocale();
  const searchParams = useSearchParams();
  const { replace } = useRouter();
  const pathname = usePathname();

  const urlSpecialty = searchParams.get('specialty') ?? 'all';
  const [isPending, startTransition] = useTransition();
  const [optimisticSpecialty, setOptimisticSpecialty] = useOptimistic(urlSpecialty);

  const handleSpecialtyClick = (specialtyKey: string) => {
    if (specialtyKey === optimisticSpecialty) return;

    const params = new URLSearchParams(searchParams.toString());
    if (specialtyKey === 'all') {
      params.delete('specialty');
    } else {
      params.set('specialty', specialtyKey);
    }
    const qs = params.toString();

    startTransition(() => {
      setOptimisticSpecialty(specialtyKey);
      replace(`${pathname}${qs ? `?${qs}` : ''}`, { scroll: false });
    });
  };

  return (
    <div
      role="tablist"
      aria-label="Specialty Filter"
      className="flex flex-wrap items-center gap-1.5 rounded-lg bg-slate-100 p-1"
    >
      <button
        type="button"
        role="tab"
        aria-selected={optimisticSpecialty === 'all'}
        onClick={() => handleSpecialtyClick('all')}
        className={cn(
          'rounded-md px-3.5 py-2 text-xs font-semibold transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer',
          optimisticSpecialty === 'all'
            ? cn('bg-white text-teal-700 shadow-sm', isPending && 'animate-pulse')
            : 'text-slate-600 hover:text-slate-900'
        )}
      >
        {t('allSpecialties')}
      </button>

      {CLINIC_SPECIALTIES.map((spec) => {
        const isSelected =
          optimisticSpecialty === spec.ar || optimisticSpecialty === spec.en;
        return (
          <button
            key={spec.en}
            type="button"
            role="tab"
            aria-selected={isSelected}
            onClick={() => handleSpecialtyClick(spec.ar)}
            className={cn(
              'rounded-md px-3.5 py-2 text-xs font-semibold transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer',
              isSelected
                ? cn('bg-white text-teal-700 shadow-sm', isPending && 'animate-pulse')
                : 'text-slate-600 hover:text-slate-900'
            )}
          >
            {locale === 'ar' ? spec.ar : spec.en}
          </button>
        );
      })}
    </div>
  );
}


