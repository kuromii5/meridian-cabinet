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
      className="group inline-flex items-center gap-3 rounded-full py-1 pr-2 transition-opacity hover:opacity-90"
      aria-label="Меридиан — кабинет покупателя, к началу страницы"
    >
      <LogoMark className="h-10 w-10 shrink-0" />
      <span className="flex flex-col leading-none">
        <span className="font-display text-[0.92rem] font-semibold tracking-[0.14em] text-forest uppercase">
          Меридиан
        </span>
        {!compact && (
          <span className="mt-1.5 text-[0.72rem] font-medium tracking-wide text-muted">
            Кабинет покупателя
          </span>
        )}
      </span>
    </a>
  );
}
