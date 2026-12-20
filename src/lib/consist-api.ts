export type Vehicle = { code: string; type: string };
export type Receipt = { userId: string; name: string; opened: string | null; acknowledged: string | null; push: string };
export type Change = { id: string; train_no: string; train_name: string; service_date: string; origin: string; destination: string; previous: Vehicle[]; replacement: Vehicle[]; reason: string; effective_at: string; priority: string; author_name: string; created_at: string; approved_at: string | null; published_at: string | null; approver: string | null; publisher: string | null; is_update: boolean; status: string; recipients: Receipt[] };
export type History = { changes: Change[]; employees: { id: string; name: string }[]; user: string; dispatcher: boolean; name: string; pushKey: string };

export class ConsistError extends Error {
  constructor(message: string, readonly status: number) { super(message); }
}

export async function consistApi<T>(action: string, body?: unknown): Promise<T> {
  const headers = { Accept: 'application/json' };
  const response = await fetch(`/api/consist/${action}`, body === undefined ? { cache: 'no-store', headers } : { method: 'POST', headers: { ...headers, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  if (!response.headers.get('content-type')?.includes('application/json')) throw new ConsistError('Server železniční evidence není dostupný.', response.ok ? 502 : response.status);
  const payload = await response.json();
  if (!response.ok) throw new ConsistError(response.status >= 500 ? 'Server železniční evidence momentálně není dostupný.' : payload.message ?? 'Akci se nepodařilo dokončit.', response.status);
  return payload as T;
}

const clock = new Intl.DateTimeFormat('cs-CZ', { timeZone: 'Europe/Prague', dateStyle: 'medium', timeStyle: 'short' });
const day = new Intl.DateTimeFormat('cs-CZ', { timeZone: 'UTC', dateStyle: 'medium' });
export const displayTime = (value: string | null) => value ? clock.format(new Date(value)) : '—';
export const displayDay = (value: string) => day.format(new Date(value));
