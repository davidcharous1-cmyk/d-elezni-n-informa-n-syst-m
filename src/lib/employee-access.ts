import { createContext, useContext } from 'react';
import { consistAuth } from './consist-auth';

export const functions = ['Strojvedoucí','Vlakvedoucí','Průvodčí','Stevard / minibarový personál','Dispečer','Vedoucí zaměstnanec','Administrátor'] as const;
export const states = { pending:'Čeká na schválení', approved:'Schválený', rejected:'Zamítnutý', suspended:'Pozastavený', disabled:'Deaktivovaný' };
export const pendingMessage = 'Vaše registrace čeká na schválení administrátorem.';
export type Employee = { id: string; discord: string; requested_function: string; assigned_function: string | null; status: keyof typeof states };
export const EmployeeContext = createContext<Employee | null>(null);
export const useEmployee = () => useContext(EmployeeContext);

export class EmployeeError extends Error {
  constructor(message: string, readonly status: number) { super(message); }
}

export async function employeeApi<T>(path: string, body?: unknown): Promise<T> {
  const headers = { Accept:'application/json' };
  const response = await fetch(`/api/employees/${path}`, body === undefined ? { headers, cache:'no-store' } : { method:'POST', headers:{ ...headers, 'Content-Type':'application/json' }, body:JSON.stringify(body) });
  const payload = response.headers.get('content-type')?.includes('application/json') ? await response.json() : null;
  if (!response.ok || !payload) throw new EmployeeError(response.status < 500 && payload?.message ? payload.message : 'Služba zaměstnaneckých účtů momentálně není dostupná.', response.status);
  return payload as T;
}

export async function signOutEmployee() {
  const result = await consistAuth.signOut({});
  if (result.error) throw new Error('Odhlášení se nezdařilo. Zkuste to znovu.');
}
