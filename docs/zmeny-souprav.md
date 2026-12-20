# Mimořádné změny souprav

## Přístup

Modul je na `/zmeny-souprav`. V produkci nasaďte aplikaci s **Nitro serverem** (samotný statický výstup Vite API neobslouží). Použijte HTTPS. Na serveru musí být `DATABASE_URL` a `NEON_AUTH_BASE_URL` pro tutéž větev Neon. V Neon Auth povolte přihlášení e-mailem a heslem a přidejte veřejný původ aplikace mezi důvěryhodné původy. Schéma modulu se spravuje v Neon/Dyad a musí být propagováno i do produkční větve.

Správce připraví pracovní účty v Neon Auth. V tabulce `consist_members` pak pro každý účet založí řádek: `user_id` je skutečné ID účtu z Neon Auth (nikoli e-mail), `display_name` je jméno pro audit a `role` je `dispatcher` nebo `employee`. Tyto role spravuje správce databáze, nikoli ukázková Administrace aplikace. Bez řádku není přístup povolen. Deaktivaci pracovního účtu a jeho zařízení řešte v Neon Auth a v tabulce `consist_devices` (`enabled=false` pro dané `user_id`); historické řádky nemažte.

Dispečer uloží návrh, schválí ho a samostatně zveřejní. Po zveřejnění se změna zobrazí pouze vybraným zaměstnancům a dispečerům. Historie eviduje autora, schvalujícího, zveřejňujícího i časy těchto akcí. Řazení se ukládá v pořadí vozidel a každá další změna se zakládá jako nový záznam. Časy platnosti se zadávají v časovém pásmu Prahy.

## Web Push (volitelná externí konfigurace)

V produkčním správci proměnných nastavte výhradně na serveru:

| Proměnná | Hodnota |
|---|---|
| `CONSIST_VAPID_PUBLIC_KEY` | Veřejná část páru P-256 VAPID v nepodšifrovaném zápisu base64url bez `=` (87 znaků). |
| `CONSIST_VAPID_PRIVATE_KEY` | Soukromá část stejného páru v base64url bez `=` (43 znaků). |
| `CONSIST_VAPID_SUBJECT` | Kontaktní adresa správce ve tvaru `mailto:provoz@vase-domena.cz`. |
| `CONSIST_DEVICE_KEY` | Náhodných 32 bytů z důvěryhodného správce tajemství, zakódovaných v base64. |

Jednorázový pár VAPID vytvořte pomocí generátoru klíčů v důvěryhodném prostředí, například funkcí `generateVAPIDKeys()` knihovny `web-push`, a uložte soukromou část do správce tajemství. Klíče neukládejte do repozitáře ani do proměnných `VITE_*`. Použijte stálé klíče; při jejich výměně je nutné zařízení znovu zaregistrovat a řízeně obnovit šifrované registrace. Není potřeba účet Firebase: doručovací adresu poskytne prohlížeč. Povolené jsou Web Push endpointy Chromium/FCM, Apple a Mozilla.

Zařízení otevře aplikaci v samostatném okně HTTPS a zaměstnanec klikne na **Aktivovat upozornění**. Na Androidu použijte podporovaný prohlížeč, např. Chrome. Na iOS/iPadOS 16.4+ nejdříve přidejte aplikaci ze Safari na plochu a otevřete ji z ikony. Náhled v iframe není určený pro ověřování oprávnění Web Push. Ověřte skutečným zveřejněním nové změny a fyzickým zařízením; záznamy zveřejněné bez konfigurace se zpětně neposílají.

**Přijato push službou** znamená úspěšnou odpověď poskytovatele, ne doručení na telefon. Standardní Web Push neposkytuje spolehlivý doklad doručení, proto je označeno jako neověřené. Otevření vzniká až při zobrazení autentizovaného detailu a potvrzení až po akci zaměstnance. Zpráva na zamčené obrazovce obsahuje jen stručné oznámení, citlivé podrobnosti zůstávají v evidenci. Databázová fronta se vytváří společně se zveřejněním; dosud nevyzvednuté položky lze odeslat ze stránky detailu. Pokud byl požadavek už předán, ale jeho konečný výsledek není známý, neodesílá se automaticky znovu, aby nevznikaly duplicitní zprávy.
