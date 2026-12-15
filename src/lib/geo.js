// Granice Polski: [[południe, zachód], [północ, wschód]]
// Używamy ich do ograniczenia mapy i do sprawdzania kliknięć.
export const POLAND_BOUNDS = [
  [48.9, 13.9], // lewy dolny róg (południowy zachód)
  [55.0, 24.3], // prawy górny róg (północny wschód)
];

// Ile rund ma jedna gra
export const ROUNDS_PER_GAME = 5;

// Stałe używane do liczenia
const EARTH_RADIUS_KM = 6371; // promień Ziemi w kilometrach
const MAX_POINTS = 5000; // tyle punktów dostaje się za trafienie co do metra
const POINTS_FALL_KM = 150; // im większa liczba, tym wolniej maleją punkty z odległością

// Zamienia stopnie na radiany (wzór potrzebuje radianów)
function toRadians(degrees) {
  return (degrees * Math.PI) / 180;
}

// Liczy odległość w kilometrach między dwoma punktami na Ziemi (wzór haversine).
// Punkt 1 = (lat1, lng1), punkt 2 = (lat2, lng2).
export function haversineKm(lat1, lng1, lat2, lng2) {
  // 1. Różnice współrzędnych w radianach
  const diffLat = toRadians(lat2 - lat1);
  const diffLng = toRadians(lng2 - lng1);

  // 2. Szerokości geograficzne obu punktów w radianach
  const lat1Rad = toRadians(lat1);
  const lat2Rad = toRadians(lat2);

  // 3. Elementy wzoru haversine
  const sinLat = Math.sin(diffLat / 2);
  const sinLng = Math.sin(diffLng / 2);
  const sinLatSquared = sinLat * sinLat;
  const sinLngSquared = sinLng * sinLng;

  const a = sinLatSquared + Math.cos(lat1Rad) * Math.cos(lat2Rad) * sinLngSquared;

  // 4. Kąt między punktami, a na koniec odległość = kąt * promień Ziemi
  const angle = 2 * Math.asin(Math.sqrt(a));
  return EARTH_RADIUS_KM * angle;
}

// Zamienia odległość (km) na punkty: 0 km = 5000 pkt, im dalej, tym mniej.
export function calcScore(distanceKm) {
  const points = MAX_POINTS * Math.exp(-distanceKm / POINTS_FALL_KM);
  return Math.round(points); // zaokrąglamy do pełnych punktów
}