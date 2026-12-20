import { test, expect } from "@playwright/test";

test.use({ viewport: { width: 1440, height: 900 } });

test("Assign a newly registered railway line and a vehicle to a train", async ({ page }) => {
  const train = "R 726";
  const lineCode = "E2E-L26";
  const lineName = "Zkušební odpolední linka";
  const vehicleCode = "DEMO-L01";

  // This regression covers the local demonstration registry; employee authentication is tested separately against Neon.
  await page.route('**/api/employees/session', (route) => route.fulfill({ json: { id: '100001', discord: 'e2e-dispecer', requested_function: 'Dispečer', assigned_function: 'Dispečer', status: 'approved' } }));
  await page.goto("/");
  const navigation = page.getByRole("navigation", { name: "Hlavní navigace" });
  await navigation.getByRole("link", { name: "Železniční linky", exact: true }).click();
  await page.getByRole("button", { name: "Přidat linku" }).click();
  await page.getByRole("textbox", { name: "Označení linky" }).fill(lineCode);
  await page.getByRole("textbox", { name: "Název linky" }).fill(lineName);
  await page.getByRole("combobox", { name: "Kategorie vlaku", exact: true }).filter({ has: page.getByRole("option", { name: "Vyberte možnost" }) }).selectOption({ label: "Rychlík" });
  await page.getByRole("textbox", { name: "Trasa (výchozí a cílová stanice)" }).fill("Modelová stanice D → Modelová stanice B");
  await page.getByRole("textbox", { name: "Zastávky v pořadí jízdy" }).fill("Modelová stanice D → Modelová stanice C → Modelová stanice B");
  await page.getByRole("button", { name: "Uložit", exact: true }).click();
  await expect(page.getByRole("row").filter({ hasText: lineCode })).toContainText(lineName);

  await navigation.getByRole("link", { name: "Vlaky", exact: true }).click();
  await page.getByRole("button", { name: "Přiřadit linku a vozidlo" }).click();
  await page.getByRole("combobox", { name: "Vlak", exact: true }).selectOption(train);
  await page.getByRole("combobox", { name: "Železniční linka", exact: true }).selectOption({ label: `${lineCode} · ${lineName}` });
  await page.getByRole("combobox", { name: "Vozidlo", exact: true }).selectOption({ label: `${vehicleCode} · Elektrická lokomotiva A` });
  await page.getByRole("button", { name: "Uložit přiřazení" }).click();

  const trainRow = page.getByRole("table", { name: "Evidence vlakových spojů" }).getByRole("row").filter({ hasText: train });
  const lineLink = trainRow.getByRole("link", { name: lineCode, exact: true });
  const vehicleLink = trainRow.getByRole("link", { name: vehicleCode, exact: true });
  await expect(lineLink).toBeVisible();
  await expect(vehicleLink).toBeVisible();
  await page.reload();
  await expect(lineLink).toBeVisible();
  await expect(vehicleLink).toBeVisible();

  await lineLink.click();
  const lineRow = page.getByRole("table", { name: "Evidence železničních linek" }).getByRole("row").filter({ hasText: lineCode });
  await expect(lineRow.getByRole("link", { name: train, exact: true })).toBeVisible();

  await navigation.getByRole("link", { name: "Vozidla", exact: true }).click();
  const vehicleRow = page.getByRole("table", { name: "Evidence vozidel" }).getByRole("row").filter({ hasText: vehicleCode });
  await expect(vehicleRow.getByRole("link", { name: /R 726/ })).toBeVisible();
});
