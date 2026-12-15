import { POLAND_BOUNDS } from "./geo";

// Sprawdza nick. Zwraca true (dobry) albo false (zły).
export function isNickValid(nick) {
  // 1. Nick musi być tekstem
  if (typeof nick !== "string") {
    return false;
  }

  // 2. Liczymy długość bez spacji na początku i na końcu
  const length = nick.trim().length;

  // 3. Dobry nick ma od 2 do 20 znaków
  const longEnough = length >= 2;
  const shortEnough = length <= 20;

  return longEnough && shortEnough;
}

// Sprawdza, czy kliknięcie na mapie leży w granicach Polski.
export function isGuessValid(lat, lng) {
  // 1. Szerokość i długość geograficzna muszą być liczbami
  if (typeof lat !== "number" || typeof lng !== "number") {
    return false;
  }

  // 2. Wyciągamy granice Polski z pliku geo.js
  //    POLAND_BOUNDS = [[południe, zachód], [północ, wschód]]
  const south = POLAND_BOUNDS[0][0];
  const west = POLAND_BOUNDS[0][1];
  const north = POLAND_BOUNDS[1][0];
  const east = POLAND_BOUNDS[1][1];

  // 3. Sprawdzamy, czy punkt mieści się między granicami
  const latOk = lat >= south && lat <= north; // między południem a północą
  const lngOk = lng >= west && lng <= east; // między zachodem a wschodem

  return latOk && lngOk;
}