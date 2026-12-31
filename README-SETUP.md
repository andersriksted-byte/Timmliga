# PadelLiga — webapp (etape 1)

En rigtig fler-bruger-webapp: Firebase-login (email + kode), delt liga-data i Firestore med
live-synkronisering, og hosting på GitHub Pages. Hver bruger logger ind som sig selv uden at
påvirke andre indloggede.

## Hvad der er i mappen

```
padelliga-app/
├─ index.html              # indgang (loader Tailwind + appen)
├─ vite.config.js          # RET "base" til dit repo-navn
├─ package.json
├─ firestore.rules         # sikkerhedsregler (indsæt i Firebase)
├─ .github/workflows/deploy.yml   # auto-deploy til GitHub Pages ved push
└─ src/
   ├─ firebase.js          # INDSÆT din Firebase-config her
   ├─ storage.js           # Firestore-backed window.storage (+ live-sync)
   ├─ AuthGate.jsx         # login/opret-login-skærm (Firebase email+kode)
   ├─ main.jsx             # binder det hele sammen
   └─ App.jsx              # selve appen
```

## Opsætning (du har Firebase + GitHub klar)

1. **Firebase-config** → åbn `src/firebase.js` og indsæt din egen config
   (Firebase-konsol → Projektindstillinger → Dine apps → Web).
2. **Slå login til** → Firebase-konsol → Authentication → Sign-in method →
   **Email/Password = Enabled**.
3. **Firestore** → opret databasen (production mode), og indsæt indholdet af
   `firestore.rules` under Firestore → Rules → Publish.
4. **Repo-navn** → i `vite.config.js` ret `base: "/REPLACE_WITH_REPO_NAME/"` til dit
   repo-navn (fx `/padelliga/`). Hedder repoet `<brugernavn>.github.io`, skal `base` være `/`.
5. **Læg koden i dit repo** og push til `main`.
6. **GitHub Pages** → repo → Settings → Pages → Source = **GitHub Actions**.
   Workflowen bygger og udgiver automatisk; URL'en vises under Actions/Pages.

## Kør lokalt (valgfrit)

```bash
npm install
npm run dev      # åbner en lokal udviklingsserver
npm run build    # bygger til dist/ (samme som CI gør)
```

## Sådan virker login og roller

- Man opretter et login med **email + kode** (Firebase). Dit login er personligt.
- Appen finder ud af **hvem du er** ud fra din email: har en kaptajn/administrator allerede
  tilmeldt dig med den email, bliver du automatisk logget ind som den spiller/kaptajn.
  Derfor: **brug den email, du er tilmeldt med.**
- Er din email ikke tilmeldt endnu, lander du på opret-profil — brug samme email.
- Der er ingen adgangskoder gemt i databasen længere; Firebase håndterer det sikkert.

## Hierarki (allerede i appen)

- **Administrator** opsætter ligaer og sender invitationer; kaptajner tilmelder hold og
  opretter spillere.
- **Kaptajner** planlægger kampe og indkalder egne spillere.
- **Spillere** logger ind, følger med og svarer på kampe hos deres kaptajn.
- Alle kan se **kampe, stillinger og præstationer** på tværs af hold.

## Etape 2 (mellem) — væg om privat kontaktinfo  ✅ indbygget

Kontaktoplysninger (email, telefon, adresse, noter) ligger nu bag en **database-væg**:
de gemmes i private hold-dokumenter (`teamPrivate/{teamId}`), og kun holdets egne medlemmer
(matchet på login-email) + administratorer kan læse dem. Alt det offentlige (ligaer, hold,
kampe, stillinger, præstationer) er fortsat synligt for alle indloggede. Det håndteres
automatisk i `src/storage.js` — appen selv er næsten uændret.

### Det skal du gøre for at aktivere væggen
1. **Indsæt reglerne** fra `firestore.rules` i Firestore → Rules → Publish (de er nu etape-2).
2. **Udpeg administrator(er):** opret i Firestore en collection `admins` med ét dokument pr.
   admin, hvor **dokument-id = adminens Firebase-uid** (findes under Authentication → Users).
   Indhold er ligegyldigt (fx `{ role: "admin" }`). Admin kan læse/skrive alt.
3. Log ind som en bruger og gem en ændring én gang — så flytter appen automatisk kontaktinfo
   ud i de private hold-dokumenter (migrering sker ved første gem).

### Sådan virker medlemskab
- En spiller hører til et hold via sit `teamId`. Holdets `memberEmails` (listen over hvem der
  må se holdets kontaktinfo) bygges automatisk ud fra spillernes emails + kaptajnen.
- Reglerne tjekker din **login-email** mod `memberEmails`. Brug derfor **samme email** til dit
  Firebase-login som du er tilmeldt holdet med (små/store bogstaver behandles ens).

### Forbehold (kan strammes i en etape 3)
- **Skrive-sikkerhed er "mellem":** en indlogget bruger kan oprette/overskrive et holds private
  dokument hvis de sætter sig selv på `memberEmails`. Det er fint for en betroet venne-liga, men
  for fuld beskyttelse kræves rolle-baserede regler (uid-model) — se `firestore.stage2.rules`
  og `stage2-walls-og-sikkerhed.md` for den fulde model.
- **Offentlig data** kan stadig skrives af alle indloggede (kun den PRIVATE kontaktinfo er
  vægget). Fuld rolle-styring af skrivninger er den næste udbygning.
- **Samtidige ændringer:** ved præcis samtidige redigeringer kan sidste gemning vinde (atomare
  skrivninger er en senere udbygning).
- **Tailwind via CDN:** fint til at komme i luften; kan skiftes til en Tailwind-build senere.
