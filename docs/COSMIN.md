# EstateHub — modulul Cosmin

## Funcționalități

- Panou agent cu sumar, anunțuri proprii, publicare și arhivare.
- Formular de creare și editare, coordonate introduse manual sau selectate pe hartă, fotografii JPG/PNG/WebP (maximum 10, 3 MB fiecare).
- Istoric de preț și notificări la scădere prin salvarea anunțului.
- Căutare în zona vizibilă a hărții, cu filtrare geospațială MongoDB.
- Preț mediu pe m² pe cartier, separat după oraș, tranzacție și monedă.
- Cereri de vizionare din pagina proprietății, calendar lunar, confirmare și anulare.
- Profil cu editarea numelui și inbox pentru solicitările de contact.

## Arhitectură

Frontendul React/Vite folosește clientul Axios comun. API-ul Express distribuie cererile către controllere și servicii. MongoDB/Mongoose păstrează utilizatori, proprietăți, favorite, căutări, notificări, solicitări și vizionări. Hărțile folosesc Leaflet și dale OpenStreetMap. Indexul 2dsphere al proprietăților permite căutarea în poligonul vizibil.

Fotografiile încărcate se păstrează în backend/uploads pe discul serverului și sunt servite prin /uploads. Pentru o instalare pe un serviciu cu disc efemer este necesar un volum persistent sau un serviciu de stocare extern. Fișierele încărcate care nu mai sunt asociate unui anunț rămân pe disc.

## Contract API

Răspunsurile de succes conțin success și data. Erorile conțin success și message, uneori errors.

| Metodă | Cale | Corp / parametri | Rezultat |
| --- | --- | --- | --- |
| GET | /api/agent/properties | — | 200, anunțuri proprii |
| POST | /api/agent/properties | title, transactionType, propertyType, price, rooms, area, address, location, images, features, status | 201, anunț; 400 date invalide |
| GET | /api/agent/properties/:id | — | 200, anunț; 404 negăsit |
| PATCH | /api/agent/properties/:id | câmpurile de modificat, inclusiv status | 200, anunț actualizat |
| POST | /api/agent/images | multipart, câmp images | 201, lista URL-urilor; 400 fișiere invalide |
| GET | /api/properties | filtre existente și west, south, east, north | 200, rezultate și paginare; 400 limite invalide |
| GET | /api/market-insights | city, transactionType, currency | 200, medii și număr de anunțuri |
| GET | /api/profile | — | 200, profil |
| PATCH | /api/profile | name | 200, profil actualizat |
| POST | /api/viewings/:id | startsAt ISO, note opțional | 201, cerere de vizionare |
| GET | /api/viewings | — | 200, vizionări |
| PATCH | /api/viewings/:id | status confirmed sau cancelled | 200, vizionare; 409 interval ocupat |

Location are forma GeoJSON { "type": "Point", "coordinates": [longitudine, latitudine] }. Stările anunțului sunt draft, published și archived.

## Pornire

Instrucțiunile generale și variabilele de mediu sunt în README.md și fișierele .env.example. Pornește backendul și frontendul în terminale separate. Pentru demonstrație se poate folosi un cont agent din datele demo. Datele din MongoDB în memorie se pierd la repornire.

## Verificare

- În backend rulează npm test.
- În frontend rulează npm test, npm run lint și npm run build.
- Verifică în interfață crearea unei ciorne, publicarea, editarea prețului, căutarea pe hartă și confirmarea unei vizionări.

Repository-ul echipei este https://github.com/Cosmin30/EstateApp .
