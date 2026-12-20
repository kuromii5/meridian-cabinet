import type { ReactNode } from 'react';

interface CollapsibleProps {
  open: boolean;
  id?: string;
  className?: string;
  testId?: string;
  children: ReactNode;
}

/**
 * Плавно раскрывающаяся область (grid-template-rows: 0fr → 1fr).
 * В закрытом виде содержимое скрыто (visibility + inert), поэтому в него
 * нельзя попасть с клавиатуры и его не видно скринридеру.
 */
export function Collapsible({
  open,
  id,
  className = '',
  testId,
  children,
}: CollapsibleProps) {
  return (
    <div
      id={id}
      className={`collapse-grid ${open ? 'is-open' : ''} ${className}`}
      data-testid={testId}
      data-open={open}
      aria-hidden={!open}
    >
      <div className="collapse-inner">
        <div className="collapse-content" inert={!open}>
          {children}
        </div>
      </div>
    </div>
  );
}
