/** Типы данных заявки и производной модели экрана. */

export type RawItemStatus = 'matched' | 'pending';

export interface RawOrderItem {
  id: number;
  clientName: string;
  supplierName: string | null;
  supplierSku: string | null;
  quantity: number;
  unit: string;
  unitPriceKopecks: number | null;
  lineTotalKopecks: number | null;
  shippingEta: string | null;
  status: RawItemStatus;
}

export interface Payer {
  name: string;
  inn: string;
  kpp: string;
  address: string;
  email: string;
  isFictional: boolean;
  note: string;
}

export interface InvoiceInfo {
  number: string;
  filename: string;
  url: string;
  isTraining: boolean;
  note: string;
}

export interface RawOrder {
  number: string;
  paymentStatus: string;
  processedCount: number;
  totalCount: number;
  currency: string;
  totalKopecks: number;
  payer: Payer;
  invoice: InvoiceInfo;
  items: RawOrderItem[];
  processingNote: string;
}

/** Статус обработки заявки — отдельный от оплаты процесс. */
export type ProcessingStatus =
  | 'received'
  | 'matching'
  | 'clarification'
  | 'offer_ready'
  | 'fulfilment'
  | 'completed'
  | 'cancelled';

/** Статус оплаты по счёту. */
export type PaymentStatus = 'not_issued' | 'unpaid' | 'paid' | 'void';

/** Визуальный характер состояния: задаёт настроение и акценты карточки статуса. */
export type StatusTone =
  | 'calm'
  | 'paused'
  | 'action'
  | 'progress'
  | 'success'
  | 'cancelled';

export type ItemViewStatus = 'matched' | 'pending' | 'removed';

export interface ItemView {
  id: number;
  clientName: string;
  supplierName: string | null;
  supplierSku: string | null;
  quantity: number;
  unit: string;
  unitPriceKopecks: number | null;
  lineTotalKopecks: number | null;
  shippingEta: string | null;
  status: ItemViewStatus;
}

export type StepKey =
  | 'received'
  | 'matching'
  | 'offer'
  | 'fulfilment'
  | 'completed'
  | 'cancelled';

export type StepState = 'done' | 'current' | 'upcoming' | 'stopped';

export interface StepView {
  key: StepKey;
  label: string;
  hint: string;
  state: StepState;
  caption: string;
  /** Визуальный акцент шага. */
  tone: 'default' | 'attention' | 'success' | 'danger';
  /** Иконка в маркере шага. */
  marker: 'dot' | 'pause' | 'check' | 'cross' | 'none';
}

export interface InvoiceView {
  state: 'not_issued' | 'issued' | 'paid' | 'void';
  /** Короткая подпись-чип: «Не оплачен», «Оплачен» и т. д. */
  chip: string;
  /** Заголовок блока оплаты. */
  headline: string;
  /** Короткое пояснение к статусу оплаты. */
  text: string;
  /** Можно ли скачать PDF в этом состоянии. */
  canDownload: boolean;
  /** Подпись под кнопкой скачивания / вместо неё. */
  downloadNote: string;
  /** Сумма в счёте (null — счёт не выставлен). */
  amountKopecks: number | null;
  /** Короткое примечание к сумме и составу счёта. */
  amountNote: string;
}

export interface TotalsView {
  /** Есть ли оценённые позиции (что показать крупной цифрой). */
  hasTotal: boolean;
  totalKopecks: number;
  matchedCount: number;
  pendingCount: number;
  removedCount: number;
  totalCount: number;
  label: string;
  caption: string;
  /** Короткое пояснение, почему итог может измениться (или почему он окончательный). */
  changeNote: string | null;
  tone: 'neutral' | 'attention' | 'success';
}

export interface HeroView {
  statusLabel: string;
  statusSummary: string;
  actionRequired: boolean;
  /** Заголовок плашки действия: «Нужно ваше действие» / «От вас ничего не требуется». */
  actionTitle: string;
  actionText: string;
  /** Показывать ли кнопку скачивания счёта в карточке статуса. */
  showDownload: boolean;
}

export interface GuidanceView {
  now: string;
  next: string;
  fromYou: string;
}

export interface RequestView {
  scenarioId: ScenarioId;
  processing: ProcessingStatus;
  payment: PaymentStatus;
  tone: StatusTone;
  hero: HeroView;
  steps: StepView[];
  guidance: GuidanceView;
  totals: TotalsView;
  items: ItemView[];
  invoice: InvoiceView;
}

export type ScenarioId =
  | 'offer_ready'
  | 'received'
  | 'matching'
  | 'clarification'
  | 'fulfilment'
  | 'completed'
  | 'cancelled';

export interface ScenarioMeta {
  id: ScenarioId;
  /** Название состояния в переключателе состояний. */
  title: string;
  description: string;
  processing: ProcessingStatus;
  payment: PaymentStatus;
  tone: StatusTone;
}
