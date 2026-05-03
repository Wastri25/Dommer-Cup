# Dommer-Cup

Web-app for fotballdommere på turnering. Dommere logger inn, registrerer kampene sine, og admin tar ut Excel-rapport for utbetaling.

- **Frontend**: React + Vite + Tailwind CSS
- **Backend**: Supabase (Postgres + Auth + RLS)
- **Hosting**: GitHub Pages

## Oppsett

### 1. Supabase

1. Opprett et nytt prosjekt på [supabase.com](https://supabase.com).
2. Åpne **SQL Editor** og kjør i rekkefølge:
   - `supabase/migrations/0001_init.sql`
   - `supabase/migrations/0002_rls.sql`
3. Legg til admin-e-post(er):
   ```sql
   insert into public.admin_emails (email) values ('din@admin.no');
   ```
4. Hent **Project URL** og **anon public key** fra Settings → API.

### 2. Lokal utvikling

```bash
cp .env.example .env.local
# Fyll inn VITE_SUPABASE_URL og VITE_SUPABASE_ANON_KEY i .env.local
npm install
npm run dev
```

App-en kjører nå på `http://localhost:5173/dommer-cup/`.

### 3. Deploy til GitHub Pages

1. På GitHub: **Settings → Secrets and variables → Actions** → legg inn `VITE_SUPABASE_URL` og `VITE_SUPABASE_ANON_KEY`.
2. **Settings → Pages** → Source: **GitHub Actions**.
3. Push til `main` — workflowen `.github/workflows/deploy.yml` bygger og publiserer automatisk.
4. App-en blir tilgjengelig på `https://<bruker>.github.io/dommer-cup/`.

## Roller

- **Dommer**: registrerer seg selv med fullt navn, e-post, telefon, adresse, bankkontonummer. Kan registrere kamper og se egen historikk.
- **Admin**: e-post må være i `admin_emails`. Kan se alle dommere, godkjenne/avvise kamper, eksportere utbetalingsrapport.

## Flyt

`Innsendt → Godkjent / Avvist`. Bare godkjente kamper havner i utbetalingsrapporten.

Dommer kan ikke endre eller slette egne innsendte kamper — kun admin.
