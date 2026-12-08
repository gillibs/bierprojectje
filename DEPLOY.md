# Adega and Forget — online zetten (Vercel)

De app draait op **Vercel**, met een **Neon Postgres**-database en **Vercel Blob** voor foto's.

## 1. Vercel-project
1. Log in op https://vercel.com met je GitHub-account.
2. **Add New → Project** → kies de repo `bierprojectje` → **Deploy**.
   (De eerste build mag mislukken: de database is nog niet gekoppeld.)

## 2. Database (Neon Postgres)
1. In je project: **Storage → Create → Neon (Postgres)** → gratis plan → **Connect** aan het project.
2. Vercel zet zelf `DATABASE_URL` en `DATABASE_URL_UNPOOLED` klaar.

## 3. Foto-opslag (Vercel Blob)
1. **Storage → Create → Blob**, kies toegang **Public** → **Connect** aan het project.
2. Vercel zet zelf `BLOB_READ_WRITE_TOKEN` klaar.

## 4. Eigen instellingen
**Settings → Environment Variables**, voeg toe:

| Naam | Waarde |
|---|---|
| `JWT_SECRET` | lange willekeurige tekst (nieuw, niet die van je pc) |
| `ADMIN_USERNAME` | je admin-gebruikersnaam |
| `ADMIN_PASSWORD` | je admin-wachtwoord |
| `ALLOW_REGISTRATION` | (optioneel) `true` als iedereen zich zelf mag registreren |

Een willekeurige tekst maken:
`node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`

## 5. Database vullen (één keer, vanaf je pc)
1. Kopieer in Vercel bij **Storage → je Neon-database → .env.local** de regels
   `DATABASE_URL` en `DATABASE_URL_UNPOOLED` naar je lokale `.env`.
2. Voer uit:
   ```
   npm install
   npx prisma db push
   npx prisma db seed
   ```
   Dit maakt de tabellen, de drankjes en je admin-account.

## 6. Code online zetten
```
git add -A
git commit -m "Ready for Vercel"
git push
```
Vercel bouwt en publiceert automatisch bij elke push. Je link staat bovenaan je project
(bv. `bierprojectje.vercel.app`).

## Lokaal werken daarna
`npm run dev` werkt gewoon. Je pc gebruikt dan dezelfde online database.
Wil je los testen, maak dan in Neon een aparte *branch* en gebruik die URL in je `.env`.

## Goed om te weten
- Bij elke build voert Vercel `prisma db push` uit, zodat de database de nieuwste structuur heeft.
  Wijzigingen die data zouden wissen worden geweigerd (dan faalt de build), dus je verliest niets per ongeluk.
- Foto's zijn openbaar via hun (onvoorspelbare) link, net als bij de meeste apps.
