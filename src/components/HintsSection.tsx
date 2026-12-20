import { ChevronDown, Lightbulb } from 'lucide-react';
import { AccordionSection } from './AccordionSection';

interface HintsSectionProps {
  open: boolean;
  onToggle: () => void;
}

const HINTS: Array<{ id: string; question: string; answer: string }> = [
  {
    id: 'total',
    question: 'Почему итог может измениться?',
    answer:
      'Сумма считается только по подобранным позициям. Пока по позиции нет предложения поставщика, она не входит в итог — цена появится, когда подбор закончится, и итог пересчитается.',
  },
  {
    id: 'statuses',
    question: 'Чем статус заявки отличается от статуса оплаты?',
    answer:
      'Статус заявки показывает этап обработки: подбор, предложение, сборка, завершение. Статус оплаты — отдельная шкала: счёт не выставлен, не оплачен, оплачен или аннулирован. Например, счёт может быть уже выставлен, пока одна из позиций ещё в подборе.',
  },
  {
    id: 'pending',
    question: 'Что значит «В подборе»?',
    answer:
      'По этой позиции менеджер ещё ищет предложение поставщика. Цена и срок отгрузки появятся, когда вариант будет найден. Сейчас позиция не входит в итог, и оплачивать её не нужно.',
  },
  {
    id: 'help',
    question: 'Что делать, если нужна помощь?',
    answer:
      'Ответьте на письмо с заявкой или напишите менеджеру — он поможет с позициями, счётом или доставкой.',
  },
];

/** Необязательные подсказки: свёрнуты по умолчанию, внутри — короткие ответы на вопросы. */
export function HintsSection({ open, onToggle }: HintsSectionProps) {
  return (
    <AccordionSection
      id="hints"
      testId="hints"
      icon={<Lightbulb className="h-5 w-5" strokeWidth={2} />}
      iconClass="bg-amber-soft text-amber-deep"
      kicker="Подсказки"
      title="Полезно знать"
      summary="Короткие ответы на частые вопросы"
      open={open}
      onToggle={onToggle}
    >
      <div className="grid gap-2.5 border-t border-line-soft pt-5 sm:pt-6">
        {HINTS.map((hint) => (
          <details key={hint.id} className="hint-item" data-testid={`hint-${hint.id}`}>
            <summary>
              <span>{hint.question}</span>
              <ChevronDown className="hint-chevron h-5 w-5" strokeWidth={2.2} aria-hidden="true" />
            </summary>
            <p className="hint-body">{hint.answer}</p>
          </details>
        ))}
      </div>
    </AccordionSection>
  );
}
