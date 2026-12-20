/**
 * Декоративный фон страницы: цветные пятна, концентрические окружности
 * у углов, точечная сетка и лёгкое зерно. Не перехватывает события и скрыт
 * от вспомогательных технологий.
 */
export function PageBackdrop() {
  return (
    <div className="page-backdrop" aria-hidden="true">
      <div className="backdrop-glow backdrop-glow-a" />
      <div className="backdrop-glow backdrop-glow-b" />
      <div className="backdrop-glow backdrop-glow-c" />

      <svg
        className="backdrop-rings backdrop-rings-tr"
        viewBox="0 0 560 560"
        fill="none"
      >
        <circle cx="280" cy="280" r="252" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="280" cy="280" r="196" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="280" cy="280" r="140" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="280" cy="280" r="84" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="280" cy="28" r="7" fill="var(--color-orange)" />
        <circle cx="108" cy="108" r="4" fill="var(--color-forest)" opacity="0.5" />
      </svg>

      <svg
        className="backdrop-rings backdrop-rings-bl"
        viewBox="0 0 560 560"
        fill="none"
      >
        <circle cx="280" cy="280" r="252" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="280" cy="280" r="196" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="280" cy="280" r="140" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="280" cy="280" r="84" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="532" cy="280" r="7" fill="var(--color-orange)" />
        <circle cx="452" cy="452" r="4" fill="var(--color-forest)" opacity="0.5" />
      </svg>

      <div className="backdrop-grain" />
    </div>
  );
}
