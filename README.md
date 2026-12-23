# EstateHub

Platformă imobiliară realizată în cadrul proiectului **Dezvoltarea sistemelor Web** (Teodor & Cosmin).

Aplicația permite căutarea de proprietăți, crearea unui cont de utilizator sau de agent imobiliar și autentificarea prin JWT. Pagina principală prezintă un homepage imobiliar cu căutare rapidă, proprietăți recomandate, pași de utilizare și secțiune de contact.

## Structură

- `backend/` – API REST cu Express 5, MongoDB/Mongoose, JWT și bcrypt
- `frontend/` – React 19, TypeScript, Vite, Tailwind CSS și React Router DOM
- `web-next/` – bonus SEO: versiunea Next.js a paginilor publice, randată pe server, cu același API Express
- `e2e/` – test automat cap-coadă (Playwright) al fluxurilor publice

## Tehnologii

- **Frontend:** React 19, Vite, TypeScript, Tailwind CSS v4, React Router, Axios, Leaflet/OpenStreetMap (planificat), Vitest + React Testing Library
- **Backend:** Express 5, MongoDB + Mongoose, JSON Web Token, bcrypt, Helmet, CORS, Multer/Cloudinary (planificat pentru imagini), Vitest + Supertest

## Pornire locală

### 1. Backend

```bash
cd backend
npm install
copy .env.example .env
npm run dev
```

API-ul rulează implicit la `http://localhost:5000/api`.

Dacă `MONGODB_URI` nu este completat în `.env`, în dezvoltare backendul pornește automat o instanță MongoDB în memorie, iar datele se pierd la repornire. În acest mod se încarcă automat și datele demo (48 de anunțuri, 2 agenți, 1 utilizator). Pentru persistență se poate configura o instanță locală sau MongoDB Atlas, apoi:

```bash
npm run seed              # reîncarcă datele demo (șterge colecțiile existente)
npm run demo:price-drop   # scade prețul unei proprietăți favorite -> notificare pentru contul demo
```

Conturi demo (parola `Parola123`): `demo@estatehub.ro` (utilizator cu favorite și căutări salvate), `ana.popescu@estatehub.ro`, `mihai.ionescu@estatehub.ro` (agenți).

Variabile de mediu disponibile în `backend/.env.example`:

- `PORT` – portul serverului (implicit `5000`)
- `NODE_ENV` – `development` sau `production`
- `CLIENT_URL` – originea permisă de CORS, separat prin virgulă
- `MONGODB_URI` – conexiunea MongoDB
- `JWT_SECRET` – secretul pentru semnarea tokenelor (obligatoriu în producție)
- `JWT_EXPIRES_IN` – durata de valabilitate a tokenului (implicit `7d`)

### 2. Frontend

```bash
cd frontend
npm install
copy .env.example .env
npm run dev
```

Aplicația web rulează la `http://localhost:5173`. `frontend/.env.example` conține:

```env
VITE_API_URL=http://localhost:5000/api
```

## Conturi și autentificare

La înregistrare se poate alege rolul:

- **user** – salvează proprietăți favorite și căutări
- **agent** – publică și administrează anunțuri imobiliare

Parola trebuie să aibă între 8 și 72 de caractere și să conțină cel puțin o literă și o cifră. Tokenul JWT este salvat în `localStorage` sub cheia `estatehub_token` și trimis automat prin headerul `Authorization: Bearer <token>`.

### Endpointuri implementate

| Metodă | Endpoint | Descriere |
| --- | --- | --- |
| `GET` | `/api/health` | Verifică starea serverului |
| `POST` | `/api/auth/register` | Creează cont și returnează token + utilizator |
| `POST` | `/api/auth/login` | Autentifică utilizatorul și returnează token + utilizator |
| `GET` | `/api/auth/me` | Returnează utilizatorul autentificat (necesită token) |

#### Platforma publică și contul de utilizator (Teodor)

🔒 = necesită `Authorization: Bearer <token>`. Doar anunțurile cu `status: "published"` sunt expuse public.

| Metodă | Endpoint | Corp / query | Coduri |
| --- | --- | --- | --- |
| `GET` | `/api/properties` | `transactionType`, `propertyType`, `city`, `neighborhood`, `q`, `minPrice`, `maxPrice`, `minRooms`, `maxRooms`, `minArea`, `maxArea`, `minYear`, `maxYear`, `featured`, `sort` (`newest`, `oldest`, `price_asc`, `price_desc`, `area_asc`, `area_desc`, `price_sqm_asc`, `price_sqm_desc`, `year_desc`), `page`, `limit` (1–50) | 200 `{ data, pagination: { page, limit, total, totalPages } }`, 400 |
| `GET` | `/api/properties/facets` | — | 200 orașe, cartiere și intervale pentru filtre |
| `GET` | `/api/properties/compare?ids=a,b,c` | maximum 3 id-uri | 200 `{ data, missing }`, 400, 404 |
| `GET` | `/api/properties/:id` | — | 200 (cu agentul), 400 id invalid, 404 |
| `GET` | `/api/properties/:id/similar` | — | 200, 404 |
| `GET` | `/api/properties/:id/price-history` | — | 200 `{ currentPrice, currency, history }`, 404 |
| `POST` | `/api/properties/:id/contact` | `{ name, email, phone?, message }` (token opțional) | 201, 400, 404 |
| `GET` 🔒 | `/api/favorites` · `/api/favorites/ids` | — | 200, 401 |
| `POST` 🔒 | `/api/favorites` | `{ propertyId }` | 201, 400, 404, 409 deja salvat |
| `DELETE` 🔒 | `/api/favorites/:propertyId` | — | 204, 404 |
| `GET` 🔒 | `/api/saved-searches` | — | 200 (fiecare cu `resultCount`) |
| `POST` 🔒 | `/api/saved-searches` | `{ name, filters, alertsEnabled? }` | 201, 400, 409 nume duplicat |
| `PATCH` 🔒 | `/api/saved-searches/:id` | `{ name?, filters?, alertsEnabled? }` | 200, 400, 403, 404, 409 |
| `POST` 🔒 | `/api/saved-searches/:id/use` | — | 200, 403, 404 |
| `DELETE` 🔒 | `/api/saved-searches/:id` | — | 204, 403, 404 |
| `GET` 🔒 | `/api/notifications` | `?unread=true` | 200 `{ data, unread }` |
| `PATCH` 🔒 | `/api/notifications/:id/read` · `/api/notifications/read-all` | — | 200, 403, 404 |
| `GET` 🔒 | `/api/contact-requests` | — | 200 (agentul: primite; utilizatorul: trimise) |
| `PATCH` 🔒 | `/api/contact-requests/:id` | `{ status: "new" \| "read" \| "answered" }` | 200, 403, 404 |
| `POST` | `/api/contact` | `{ name, email, subject, message }` | 201, 400 |

#### Model de date (colecții noi)

| Colecție | Câmpuri principale |
| --- | --- |
| `properties` | `title`, `description`, `transactionType` (sale/rent), `propertyType`, `price` (> 0), `rooms` (≥ 1), `area` (> 0), `pricePerSqm` (calculat la salvare), `yearBuilt`, `address { city, neighborhood, street }`, `location` GeoJSON Point `[lng, lat]` cu index **2dsphere**, `images[]` (max. 10), `features[]`, `status` (draft/published/archived), `featured`, `agent` → User, `priceHistory[] { price, changedAt }`, `publishedAt` |
| `favorites` | `user`, `property` (pereche unică) |
| `savedsearches` | `user`, `name` (unic per utilizator), `filters`, `alertsEnabled`, `lastUsedAt` |
| `notifications` | `user`, `type: price_drop`, `property`, `title`, `message`, `data { oldPrice, newPrice, dropPercent, reason }`, `read` |
| `contactrequests` | `property`, `agent`, `user?`, `name`, `email`, `phone?`, `message`, `status` |
| `contactmessages` | `name`, `email`, `subject`, `message` |

**Notă pentru modulul agentului:** prețul se modifică prin `property.price = x; await property.save()` (nu `findByIdAndUpdate`), ca hook-urile modelului să actualizeze `pricePerSqm`, istoricul prețului și să trimită notificările de scădere. Componenta `frontend/src/components/map/PropertyMap.tsx` are deja clustere, marcaje cu preț și callback-ul `onBoundsChange`, pregătit pentru căutarea în zona vizibilă.

Răspunsurile de succes au forma `{ "success": true, "data": ... }`, iar erorile `{ "success": false, "message": "...", "errors"?: ... }`.

## Teste

```bash
cd backend
npm test
```

```bash
cd frontend
npm test
```

Frontend:

```bash
npm run lint
npm run build
```

Teste existente: backend 22 (7 autentificare + 15 platforma publică: filtre, paginare, preț/m², 404/400, comparare, contact, favorite 401/409, căutări salvate 403/409, istoric preț și notificări), frontend 25 (Vitest + React Testing Library cu mock Axios).

**Test automat cap-coadă (Playwright)** — `e2e/flows.e2e.js` parcurge aplicația reală în 19 verificări (filtre, sortare, login, favorite, detalii, contact agent, căutări salvate, comparare, calculator, notificare la scăderea prețului, 404). Cu API-ul și frontend-ul pornite, pe o bază persistentă (`MONGODB_URI`) cu datele demo:

```bash
cd e2e
npm install
npx playwright install chromium
npm test
```

### Bonus Next.js (SEO)

```bash
cd web-next
copy .env.example .env.local
npm install
npm run dev               # http://localhost:3000
```

Paginile `/`, `/properties` și `/properties/:id` sunt randate pe server din API-ul Express, cu titluri și descrieri dinamice, Open Graph, date structurate schema.org (`RealEstateListing`), `sitemap.xml` și `robots.txt`. Acțiunile interactive (favorite, comparare, contact) trimit către aplicația React (`NEXT_PUBLIC_APP_URL`). Pentru CORS nu este nevoie de nicio setare: cererile pleacă de pe serverul Next.

## Pagini implementate

- `/` – pagina principală imobiliară cu căutare rapidă (trimite la `/properties`) și proprietăți recomandate din API
- `/login` – autentificare (formular centrat)
- `/register` – înregistrare cu alegerea rolului (formular centrat)
- `/properties` – lista anunțurilor: filtre complete aplicate pe server, sortare, paginare, număr de rezultate, afișare listă sau hartă; filtrele rămân în URL
- `/properties/:id` – galerie foto, caracteristici, preț/m², hartă, istoricul prețului, formular de contact pentru agent, proprietăți similare
- `/favorites` – favoritele utilizatorului (necesită cont)
- `/saved-searches` – căutări salvate: aplicare, alerte de preț, ștergere (necesită cont)
- `/compare` – compararea a maximum 3 proprietăți (provocare)
- `/mortgage-calculator` – calculator de credit ipotecar (provocare)
- `/about`, `/contact`, pagina 404

## Echipă

- **Teodor** – homepage, listă proprietăți, detalii, favorite, căutări salvate, comparație, calculator ipotecar, API-uri publice
- **Cosmin** – autentificare și roluri, dashboard agent, administrare anunțuri, backend, hărți și geolocalizare

## Modul agent și predare

Documentația extinsă se găsește în [docs/COSMIN.md](docs/COSMIN.md), iar planul de susținere în [docs/PREZENTARE.md](docs/PREZENTARE.md).
