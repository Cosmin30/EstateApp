/**
 * Date demonstrative: orașe/cartiere reale cu coordonate aproximative.
 * Generarea este deterministă (PRNG cu seed), ca baza de date să fie la fel la fiecare rulare.
 */
export const AREAS = [
  { city: 'București', neighborhood: 'Floreasca', lat: 44.4655, lng: 26.1006, sqm: 2900 },
  { city: 'București', neighborhood: 'Herăstrău', lat: 44.4745, lng: 26.0819, sqm: 3300 },
  { city: 'București', neighborhood: 'Dorobanți', lat: 44.4593, lng: 26.0909, sqm: 3100 },
  { city: 'București', neighborhood: 'Cotroceni', lat: 44.4325, lng: 26.0663, sqm: 2500 },
  { city: 'București', neighborhood: 'Titan', lat: 44.4199, lng: 26.1715, sqm: 1700 },
  { city: 'București', neighborhood: 'Drumul Taberei', lat: 44.4205, lng: 26.0318, sqm: 1750 },
  { city: 'București', neighborhood: 'Militari', lat: 44.4345, lng: 26.0108, sqm: 1500 },
  { city: 'Cluj-Napoca', neighborhood: 'Centru', lat: 46.7712, lng: 23.5897, sqm: 3200 },
  { city: 'Cluj-Napoca', neighborhood: 'Gheorgheni', lat: 46.7686, lng: 23.6262, sqm: 2700 },
  { city: 'Cluj-Napoca', neighborhood: 'Mărăști', lat: 46.7801, lng: 23.6123, sqm: 2600 },
  { city: 'Cluj-Napoca', neighborhood: 'Zorilor', lat: 46.7569, lng: 23.5781, sqm: 2800 },
  { city: 'Cluj-Napoca', neighborhood: 'Mănăștur', lat: 46.7577, lng: 23.5513, sqm: 2300 },
  { city: 'Iași', neighborhood: 'Copou', lat: 47.1772, lng: 27.5677, sqm: 1900 },
  { city: 'Iași', neighborhood: 'Tătărași', lat: 47.1634, lng: 27.6031, sqm: 1450 },
  { city: 'Iași', neighborhood: 'Păcurari', lat: 47.1716, lng: 27.5502, sqm: 1500 },
  { city: 'Iași', neighborhood: 'Centru', lat: 47.1617, lng: 27.5866, sqm: 1800 },
  { city: 'Brașov', neighborhood: 'Centrul Vechi', lat: 45.6427, lng: 25.5887, sqm: 2600 },
  { city: 'Brașov', neighborhood: 'Tractorul', lat: 45.6669, lng: 25.6084, sqm: 1900 },
  { city: 'Brașov', neighborhood: 'Răcădău', lat: 45.6275, lng: 25.6014, sqm: 1700 },
  { city: 'Timișoara', neighborhood: 'Fabric', lat: 45.7578, lng: 21.2445, sqm: 1700 },
  { city: 'Timișoara', neighborhood: 'Elisabetin', lat: 45.7461, lng: 21.2232, sqm: 2000 },
  { city: 'Timișoara', neighborhood: 'Complex Studențesc', lat: 45.7469, lng: 21.2389, sqm: 1650 },
  { city: 'Constanța', neighborhood: 'Mamaia', lat: 44.2453, lng: 28.6188, sqm: 2400 },
  { city: 'Constanța', neighborhood: 'Tomis', lat: 44.1858, lng: 28.6421, sqm: 1500 },
];

export const STREETS = [
  'Str. Lalelelor', 'Bd. Unirii', 'Str. Republicii', 'Calea Victoriei', 'Str. Avram Iancu', 'Bd. Independenței',
  'Str. Mihai Eminescu', 'Str. Florilor', 'Aleea Teilor', 'Str. Primăverii', 'Bd. Revoluției', 'Str. Carpaților',
];

const U = (id) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1400&q=80`;

/** Fotografii locale servite de frontend (frontend/public/images) — folosite ca imagine principală. */
export const LOCAL_COVERS = {
  house: ['/images/property-1.webp', '/images/property-2.webp', '/images/property-4.webp', '/images/property-5.webp', '/images/hero-house.webp'],
  apartment: ['/images/property-3.webp', '/images/property-6.webp'],
};

/** Fotografii suplimentare pentru galerie. */
export const IMAGE_SETS = {
  apartment: [
    '1502672260266-1c1ef2d93688', '1560448204-e02f11c3d0e2', '1493809842364-78817add7ffb',
    '1522708323590-d24dbb6b0267', '1505691938895-1758d7feb511', '1484154218962-a197022b5858',
    '1586023492125-27b2c045efd7', '1556909114-f6e7ad7d3136', '1560185007-cde436f6a4d0',
  ].map(U),
  house: [
    '1512917774080-9991f1c4c750', '1568605114967-8130f3a36994', '1570129477492-45c003edd2be',
    '1600596542815-ffad4c1539a9', '1600585154340-be6161a56a0c', '1613490493576-7fde63acd811',
    '1600607687939-ce8a6c25118c',
  ].map(U),
};

export const FEATURES = [
  'Balcon', 'Parcare', 'Lift', 'Centrală proprie', 'Aer condiționat', 'Mobilat', 'Utilat', 'Boxă',
  'Grădină', 'Terasă', 'Loc de joacă', 'Pază', 'Aproape de metrou', 'Vedere panoramică', 'Smart home',
];

export const TITLES = {
  apartment: ['Apartament luminos', 'Apartament modern', 'Apartament renovat', 'Apartament spațios', 'Penthouse elegant'],
  studio: ['Garsonieră cochetă', 'Studio modern', 'Garsonieră renovată'],
  house: ['Casă cu grădină', 'Vilă individuală', 'Casă tip duplex', 'Casă renovată'],
};

/** PRNG determinist (mulberry32). */
export function createRandom(seed = 22) {
  let a = seed;
  const next = () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    next,
    int: (min, max) => Math.floor(next() * (max - min + 1)) + min,
    pick: (arr) => arr[Math.floor(next() * arr.length)],
    sample: (arr, n) => [...arr].sort(() => next() - 0.5).slice(0, n),
  };
}
