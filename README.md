<<<<<<< HEAD
# Zgadnij, gdzie jest miasto

Gra webowa (Next.js, JavaScript, Supabase, Leaflet). Gra losuje polskie miasto (min. 40 000 mieszkańców),
gracz klika na mapie, a serwer liczy odległość (wzór haversine) i punkty. Gra ma 5 rund, wynik trafia do rankingu.

## Uruchomienie
1. `npm install`
2. Skopiuj `.env.example` do `.env.local` i uzupełnij `SUPABASE_URL` oraz `SUPABASE_SERVICE_ROLE_KEY`.
3. W Supabase (SQL Editor) uruchom `sql/schema.sql`.
4. Pobierz z https://download.geonames.org/export/dump/ pliki `cities15000.zip` (rozpakuj) i `admin1CodesASCII.txt`, potem:
   `node scripts/prepare-cities.js cities15000.txt admin1CodesASCII.txt`
   i zaimportuj `cities.csv` w Table Editor -> `cities` -> Import data from CSV.
5. `npm run dev` i otwórz http://localhost:3000

## Tabele
- `cities` – id, name, voivodeship, population, lat, lng (PL, population >= 40000, bez feature_code PPLX).
- `games` – id, nick, total_score, finished, created_at.
- `rounds` – id, game_id, round_number, city_id, guess_lat, guess_lng, distance_km, score, answered, created_at.

## Bezpieczeństwo
Klucz `service_role` jest używany tylko na serwerze (trasy `/api`). Odległość i punkty liczy serwer,
a przeglądarka przed strzałem dostaje tylko id i nazwę miasta. Serwer odrzuca współrzędne spoza Polski,
zły nick, drugi strzał w tej samej rundzie i pominięcie rundy.
=======
# zgadnijMiasto
>>>>>>> 492f15636a0ddad4d1cc0bf48532519a32945e26
