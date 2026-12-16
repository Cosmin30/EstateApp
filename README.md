# EstateHub

Platformă imobiliară realizată în cadrul proiectului **Dezvoltarea sistemelor Web** (Teodor & Cosmin).

Aplicația permite căutarea de proprietăți, crearea unui cont de utilizator sau de agent imobiliar și autentificarea prin JWT. Pagina principală prezintă un homepage imobiliar cu căutare rapidă, proprietăți recomandate, pași de utilizare și secțiune de contact.

## Structură

- `backend/` – API REST cu Express 5, MongoDB/Mongoose, JWT și bcrypt
- `frontend/` – React 19, TypeScript, Vite, Tailwind CSS și React Router DOM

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

Dacă `MONGODB_URI` nu este completat în `.env`, în dezvoltare backendul pornește automat o instanță MongoDB în memorie, iar datele se pierd la repornire. Pentru persistență se poate configura o instanță locală sau MongoDB Atlas.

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

## Pagini implementate

- `/` – pagina principală imobiliară cu navbar, footer, căutare demo și proprietăți recomandate
- `/login` – autentificare (formular centrat)
- `/register` – înregistrare cu alegerea rolului (formular centrat)

## Echipă

- **Teodor** – homepage, listă proprietăți, detalii, favorite, căutări salvate, comparație, calculator ipotecar, API-uri publice
- **Cosmin** – autentificare și roluri, dashboard agent, administrare anunțuri, backend, hărți și geolocalizare
