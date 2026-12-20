# Zaměstnanecké účty

## Přístup a první administrátor

Vstup je na `/auth/prihlaseni`; neschválený účet nemá přístup do interních stránek ani chráněného API. Hesla a relace spravuje Neon Auth. Zaměstnanci se přihlašují osobním ID; pracovní e-mail slouží k obnově hesla. Zapněte u Neon Auth přihlašování a registraci e-mailem a heslem, ověřte nastavení doručování e-mailů a nastavte skutečnou HTTPS doménu aplikace jako důvěryhodný původ. Aplikace vyžaduje server Nitro a serverové proměnné `DATABASE_URL`, `NEON_AUTH_BASE_URL` ukazující na stejnou větev. Schéma spravované v Dyad přeneste také na produkční větev.

1. První správce se zaregistruje běžným způsobem a uloží si přidělené osobní ID. Samotná volba požadované funkce „Administrátor“ mu žádná práva nedá.
2. Správce databáze mimo aplikaci ověří totožnost prvního správce. V Neon Console v `employee_access` vyhledá přesné `personal_id`, ověří vazbu na správný `auth_id` a v jedné transakci nastaví `assigned_function = 'Administrátor'`, `status = 'approved'` a zapíše do `employee_audit` ruční zřízení správce s jeho aktérem. Pro přístup prvního správce k evidenci souprav přidá také jeho `auth_id` (jako text) do `consist_members` s `role = 'dispatcher'` a odpovídajícím `display_name`. Další schválení už řeší aplikace a členství doplní automaticky. Nikdy neaktivujte první účet podle samotného požadavku na roli.
3. Správce se přihlásí osobním ID a v nabídce účtu otevře **Zaměstnanecké účty**. Toto je skutečná evidence, nikoli dřívější demonstrační sekce **Administrace**. Z registrace samé nelze získat oprávnění a změny v ukázkové sekci na ně nemají vliv.

Číslo je přidělené databázovou sekvencí. Vazbu na identitu chrání unikátní klíče a databázový trigger; s účty pracujte změnou stavu, nikoliv mazáním. Telefonní číslo je v neveřejné databázové tabulce; API ho poskytne vlastníkovi a schválenému správci. Databázi zpřístupňujte jen serveru a správci, provoz používejte přes HTTPS a omezte oprávnění produkčního připojení. Přímé klientské rozhraní k tabulkám je zakázáno. Před provozem doplňte schválené zásady ochrany soukromí a retenční pravidla organizace. Na hraně provozu nastavte limity požadavků; aplikace navíc vede databázové limity podle osobního ID a připojení, nepřijímá neověřené přeposílané IP hlavičky.

Pokud vytvoření identity v Neon Auth uspěje, ale zápis evidence kvůli výpadku ne, účet se sám nepovolí. Správce ověří existující identitu a dořeší registraci; nesmí spojovat duplicity podle neověřeného e-mailu. Nikomu neposílejte heslo.

## SMS přes Twilio

V Twilio vytvořte **Messaging Service**, přiřaďte oprávněného odesílatele, povolte české mobilní destinace a nastavte útratu a upozornění. Do produkčního správce tajemství vložte `EMPLOYEE_TWILIO_ACCOUNT_SID` (`AC…`), `EMPLOYEE_TWILIO_AUTH_TOKEN` a `EMPLOYEE_TWILIO_MESSAGING_SERVICE_SID` (`MG…`). Nikdy nepoužívejte veřejné `VITE_*` proměnné ani neukládejte token do repozitáře. Pro testovací větev nechte SMS bránu vypnutou. Pro příjem při použití zkušebního účtu platí omezení Twilio na ověřená čísla.

Bez konfigurace uživatel vždy uvidí ID a informaci, že žádná SMS nebyla odeslána. Stav přijetí bránou není dokladem doručení: aplikace nevyhodnocuje potvrzení od operátora. Modul zasílá registrační SMS; **automatické provozní SMS nejsou součástí této integrace**. Provozní modul souprav dál používá zvlášť konfigurovaný Web Push. Před ostrým provozem vyzkoušejte skutečné doručení SMS i obnovovacího e-mailu na kontrolovaných adresách a telefonech.
