import { ShieldCheck } from "lucide-react";
import { Status } from "@/components/AgendaTable";
import RegistryEditor, { optionsOf } from "@/components/RegistryEditor";
import { accountStates, demoAccounts, demoRoles, permissions } from "@/demo/modules";
import { useDemoStorage } from "@/demo/storage";

export default function AdministrationAgenda() {
  const [accounts, saveAccounts] = useDemoStorage("accounts", demoAccounts);
  const [roles, saveRoles] = useDemoStorage("roles", demoRoles);
  const roleName = (id: string) => roles.find((role) => role.id === id)?.name ?? "—";

  return <>
    <p className="flex items-start gap-2.5 rounded-lg border bg-card px-4 py-3 text-sm text-muted-foreground"><ShieldCheck aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary" /> Tato evidence neřídí přístup do aplikace. Ukázkové role ani oprávnění neovlivňují skutečné přihlášení. Nevkládejte hesla ani osobní údaje.</p>
    <RegistryEditor title="Uživatelé" addLabel="Přidat uživatele" rows={accounts} saveRows={saveAccounts}
      search={(row) => [...Object.values(row), roleName(row.role)].join(" ")}
      validate={(row, others) => others.some((item) => item.username.toLowerCase() === row.username.toLowerCase()) ? "Toto uživatelské jméno už existuje." : ""}
      filters={[{ label: "Role", options: roles.map(({ name }) => name), value: (row) => roleName(row.role) }, { label: "Stav", options: accountStates, value: (row) => row.status }]}
      fields={[
        { key: "name", label: "Zobrazované jméno" }, { key: "username", label: "Ukázkové uživatelské jméno", max: 60 },
        { key: "role", label: "Role", kind: "select", options: roles.map(({ id, name }) => ({ value: id, label: name })) },
        { key: "status", label: "Stav", kind: "select", options: optionsOf(accountStates), initial: "Aktivní" },
      ]}
      columns={[
        { label: "Jméno", render: (row) => <strong className="text-primary">{row.name}</strong> },
        { label: "Uživatelské jméno", render: (row) => row.username }, { label: "Role", render: (row) => roleName(row.role) },
        { label: "Stav", render: (row) => <Status>{row.status}</Status> },
      ]} />
    <RegistryEditor title="Role a oprávnění" addLabel="Přidat roli" rows={roles} saveRows={saveRoles}
      search={(row) => `${row.name} ${row.permissions.split("|").join(" ")}`}
      validate={(row, others) => row.name.toLocaleLowerCase("cs-CZ") !== "všichni" && !others.some((item) => item.name.toLocaleLowerCase("cs-CZ") === row.name.toLocaleLowerCase("cs-CZ")) ? "" : "Tento název role již existuje nebo je vyhrazený."}
      filters={[]}
      fields={[{ key: "name", label: "Název role", max: 60 }, { key: "permissions", label: "Oprávnění role", kind: "checks", options: optionsOf(permissions), optional: true }]}
      columns={[
        { label: "Role", render: (row) => <strong className="text-primary">{row.name}</strong> },
        { label: "Oprávnění", render: (row) => row.permissions ? <div className="flex min-w-[160px] flex-wrap gap-1.5">{row.permissions.split("|").map((permission) => <Status key={permission}>{permission}</Status>)}</div> : "Bez oprávnění" },
        { label: "Přiřazení uživatelé", render: (row) => accounts.filter((account) => account.role === row.id).length },
      ]} />
  </>;
}
