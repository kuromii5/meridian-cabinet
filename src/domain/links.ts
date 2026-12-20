import { order } from './order';

/**
 * Ссылка на PDF-счёт с учётом базового пути сборки (корень или подпапка GitHub Pages).
 * Vite всегда добавляет завершающий слэш к BASE_URL.
 */
export function invoiceHref(baseUrl: string = import.meta.env.BASE_URL): string {
  const base = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;
  return `${base}materials/${order.invoice.filename}`;
}
