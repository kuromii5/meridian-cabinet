interface LogoProps {
  /** Компактный вариант для мобильного заголовка. */
  compact?: boolean;
}

/** Фирменный знак «Меридиан»: глобус с оранжевой осью. */
export function LogoMark({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      className={className}
      role="img"
      aria-label="Логотип «Меридиан»"
    >
      <rect width="64" height="64" rx="18" fill="#12352C" />
      <circle cx="32" cy="32" r="17" fill="none" stroke="#F6F3EC" strokeWidth="3" />
      <ellipse cx="32" cy="32" rx="8" ry="17" fill="none" stroke="#F6F3EC" strokeWidth="3" />
      <path d="M15 32h34" stroke="#FF6D3E" strokeWidth="3.5" strokeLinecap="round" />
      <circle cx="32" cy="32" r="3.2" fill="#FF6D3E" />
    </svg>
  );
}

export function Logo({ compact = false }: LogoProps) {
  return (
    <a
      href="#top"
      className="group inline-flex shrink-0 items-center gap-2 rounded-full py-1 pr-1 transition-opacity hover:opacity-90 sm:gap-3 sm:pr-2"
      aria-label="Меридиан — кабинет покупателя, к началу страницы"
    >
      <LogoMark className="h-9 w-9 shrink-0 sm:h-10 sm:w-10" />
      <span className="flex flex-col leading-none">
        <span className="font-display text-[0.8rem] font-semibold tracking-[0.1em] text-forest uppercase sm:text-[0.92rem] sm:tracking-[0.14em]">
          Меридиан
        </span>
        {!compact && (
          <span className="mt-1.5 hidden text-[0.78rem] font-medium tracking-wide text-muted sm:block">
            Кабинет покупателя
          </span>
        )}
      </span>
    </a>
  );
}
