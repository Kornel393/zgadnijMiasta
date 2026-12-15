# Gdzie leży to miasto?

Gra przeglądarkowa w Next.js i Supabase. Gra losuje polskie miasto i pokazuje tylko jego nazwę. Gracz klika na pustej mapie Polski, gdzie według niego leży to miasto. Serwer liczy odległość i punkty. Gra ma 5 rund, a wyniki trafiają do rankingu TOP 20.

## Technologie

- Next.js 16 (App Router) i React 19
- Supabase (PostgreSQL)
- Leaflet i react-leaflet (mapa Esri bez nazw miast)
- Tailwind CSS 4 i komponenty w stylu shadcn/ui
- Dane miast: Poland Cities Database (Simplemaps, licencja MIT), plik `pl.csv`

## Jak to działa

1. Gracz wpisuje nick (2–20 znaków) i zaczyna grę.
2. W każdej rundzie widzi nazwę miasta i klika na mapie swój typ.
3. Po zatwierdzeniu serwer liczy odległość (wzór haversine) i punkty, a przeglądarka pokazuje prawdziwe położenie miasta.
4. Po 5 rundach gracz widzi podsumowanie, a wynik trafia do rankingu.

Przeglądarka dostaje tylko `id` i nazwę miasta. Współrzędne zna wyłącznie serwer, więc nie da się ich podejrzeć. Punkty też liczy serwer:

```
punkty = round(5000 * exp(-odległość_km / 150))
```

Maksymalny wynik gry to 25 000 punktów.

## Struktura projektu

| Plik | Zadanie |
| --- | --- |
| `src/components/Game.jsx` | Stan gry i ekran rundy |
| `src/components/StartScreen.jsx` | Ekran startowy z polem na nick |
| `src/components/EndScreen.jsx` | Podsumowanie po 5 rundach |
| `src/components/Leaderboard.jsx` | Ranking TOP 20 |
| `src/components/LeafletMap.jsx` | Mapa, znaczniki i linia odległości |
| `src/app/api/game/start/route.js` | Tworzy grę i losuje 5 miast |
| `src/app/api/game/guess/route.js` | Przyjmuje strzał, liczy odległość i punkty |
| `src/app/api/ranking/route.js` | Zwraca 20 najlepszych gier |
| `src/lib/geo.js` | Granice Polski, haversine, punktacja |
| `src/lib/validation.js` | Walidacja nicku i współrzędnych |
| `src/lib/supabaseAdmin.js` | Klient Supabase (tylko po stronie serwera) |

## Baza danych

| Obiekt | Opis |
| --- | --- |
| `pl_cities` | Tabela z danymi z `pl.csv` |
| `cities` | Widok używany przez grę, tylko miasta od 40 000 mieszkańców (kolumna `population_proper`) |
| `games` | Gra: `id`, `nick`, `status`, `total_score`, `created_at`, `finished_at` |
| `rounds` | Rundy gry: `game_id`, `round_number`, `city_id`, `guess_lat`, `guess_lng`, `distance_km`, `score`, `guessed_at` |
| `pick_random_cities(n)` | Funkcja SQL losująca `n` różnych miast |

## API

| Endpoint | Działanie |
| --- | --- |
| `POST /api/game/start` | Przyjmuje `{ nick }`, zwraca `{ gameId, city }` |
| `POST /api/game/guess` | Przyjmuje `{ gameId, lat, lng }`, zwraca odległość, punkty, prawdziwe miasto i następną rundę |
| `GET /api/ranking` | Zwraca 20 najlepszych zakończonych gier |

## Uruchomienie

1. Zainstaluj zależności:
   ```bash
   npm install
   ```
2. W Supabase (SQL Editor) uruchom skrypt tworzący tabele, widok i funkcję oraz załaduj miasta z `pl.csv` do tabeli `pl_cities`.
3. Nadaj uprawnienia serwerowi:
   ```sql
   grant usage on schema public to service_role;
   grant select on public.cities, public.pl_cities to service_role;
   grant all on public.games, public.rounds to service_role;
   grant usage, select on all sequences in schema public to service_role;
   ```
4. Utwórz plik `.env.local` (Supabase → Project Settings → API):
   ```
   SUPABASE_URL=https://TWOJ-PROJEKT.supabase.co
   SUPABASE_SERVICE_ROLE_KEY=twój_klucz_service_role
   ```
5. Uruchom grę:
   ```bash
   npm run dev
   ```

## Bezpieczeństwo

- Klucz `service_role` jest używany tylko w kodzie serwerowym. Plik `supabaseAdmin.js` ma `import "server-only"`.
- Plik `.env.local` jest w `.gitignore` i nie może trafić na GitHub.
- Serwer sprawdza nick i to, czy kliknięcie leży w granicach Polski.
- Tabele mają włączone Row Level Security, a dostęp ma tylko serwer.

## Najczęstsze problemy

| Objaw | Rozwiązanie |
| --- | --- |
| „Za mało miast w bazie.” | Załaduj dane z `pl.csv` i utwórz widok `cities` oraz funkcję `pick_random_cities` |
| 500 na `/api/ranking` lub `/api/game/*` | Utwórz tabele `games` i `rounds` oraz nadaj uprawnienia z kroku 3 |
| Brak połączenia z bazą | Sprawdź `.env.local` i zrestartuj `npm run dev` |