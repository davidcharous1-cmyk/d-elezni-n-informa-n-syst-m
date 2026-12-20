import { useEffect, useState } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { EmployeeContext, EmployeeError, employeeApi, type Employee } from '@/lib/employee-access';
import AuthShell from '@/pages/auth/AuthShell';
import { Button } from '@/components/ui/button';

export default function EmployeeGate() {
  const location = useLocation();
  const [check, setCheck] = useState<{ key: string; user?: Employee; error?: boolean }>();
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    let current = true;
    void employeeApi<Employee>('session').then((user) => {
      if (current) setCheck({ key: location.key, user });
    }).catch((error) => {
      if (current) setCheck({ key: location.key, error: !(error instanceof EmployeeError && error.status === 401) });
    });
    return () => { current = false; };
  }, [location.key, retry]);
  if (check?.key !== location.key && !check?.user) return <AuthShell title="Ověřujeme přístup" text="Probíhá kontrola zaměstnanecké relace." />;
  if (check?.error) return <AuthShell title="Přístup nelze ověřit" text="Služba zaměstnaneckých účtů momentálně neodpovídá."><Button onClick={() => setRetry((value) => value + 1)}>Zkusit znovu</Button></AuthShell>;
  if (!check?.user || check.user.status !== 'approved') return <Navigate replace to="/auth/prihlaseni" state={{ next: location.pathname + location.search }} />;
  return <EmployeeContext.Provider value={check.user}><Outlet /></EmployeeContext.Provider>;
}
