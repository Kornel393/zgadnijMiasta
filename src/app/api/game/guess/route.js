import { supabaseAdmin } from "@/lib/supabaseAdmin";
import { isGuessValid } from "@/lib/validation";
import { calcScore, haversineKm, ROUNDS_PER_GAME } from "@/lib/geo";

// Pomocnicza funkcja: zwraca do przeglądarki odpowiedź z błędem
function sendError(message, status) {
  return Response.json({ error: message }, { status: status });
}

export async function POST(req) {
  // KROK 1. Odczytujemy dane wysłane przez przeglądarkę
  const body = await req.json();
  const gameId = body.gameId;
  const lat = body.lat;
  const lng = body.lng;

  // KROK 2. Sprawdzamy, czy kliknięcie jest w Polsce
  if (!isGuessValid(lat, lng)) {
    return sendError("Współrzędne muszą leżeć w Polsce.", 400);
  }

  // KROK 3. Pobieramy grę z bazy
  const { data: game } = await supabaseAdmin
    .from("games")
    .select("status, total_score")
    .eq("id", gameId)
    .single();

  if (game === null) {
    return sendError("Nie ma takiej gry.", 404);
  }
  if (game.status === "finished") {
    return sendError("Ta gra jest już zakończona.", 409);
  }

  // KROK 4. Pobieramy wszystkie 5 rund tej gry (od pierwszej do ostatniej)
  const { data: rounds } = await supabaseAdmin
    .from("rounds")
    .select("id, round_number, city_id, guessed_at")
    .eq("game_id", gameId)
    .order("round_number", { ascending: true });

  if (rounds === null) {
    return sendError("Nie udało się pobrać rund.", 500);
  }

  // KROK 5. Szukamy pierwszej rundy, w której jeszcze nie oddano strzału
  let currentIndex = -1;
  for (let i = 0; i < rounds.length; i++) {
    if (rounds[i].guessed_at === null) {
      currentIndex = i;
      break; // znaleźliśmy, kończymy szukanie
    }
  }

  if (currentIndex === -1) {
    return sendError("Brak aktywnej rundy.", 409);
  }
  const round = rounds[currentIndex];

  // KROK 6. Pobieramy miasto z tej rundy (tu są jego prawdziwe współrzędne)
  const { data: city } = await supabaseAdmin
    .from("cities")
    .select("name, lat, lng")
    .eq("id", round.city_id)
    .single();

  if (city === null) {
    return sendError("Nie znaleziono miasta.", 500);
  }

  // KROK 7. Liczymy odległość i punkty
  const distanceKm = haversineKm(lat, lng, city.lat, city.lng);
  const score = calcScore(distanceKm);

  // KROK 8. Zapisujemy strzał w tabeli rounds
  const { error: roundError } = await supabaseAdmin
    .from("rounds")
    .update({
      guess_lat: lat,
      guess_lng: lng,
      distance_km: distanceKm,
      score: score,
      guessed_at: new Date().toISOString(),
    })
    .eq("id", round.id);

  if (roundError) {
    return sendError("Błąd zapisu strzału.", 500);
  }

  // KROK 9. Aktualizujemy sumę punktów w tabeli games
  const totalScore = game.total_score + score;
  const isLastRound = round.round_number === ROUNDS_PER_GAME;

  if (isLastRound) {
    // ostatnia runda: kończymy grę
    await supabaseAdmin
      .from("games")
      .update({
        total_score: totalScore,
        status: "finished",
        finished_at: new Date().toISOString(),
      })
      .eq("id", gameId);
  } else {
    // zwykła runda: zapisujemy tylko nową sumę punktów
    await supabaseAdmin.from("games").update({ total_score: totalScore }).eq("id", gameId);
  }

  // KROK 10. Przygotowujemy odpowiedź dla przeglądarki
  const result = {
    distanceKm: Math.round(distanceKm * 10) / 10, // zaokrąglenie do 1 miejsca po przecinku
    score: score,
    totalScore: totalScore,
    truth: { name: city.name, lat: city.lat, lng: city.lng },
    next: null, // po ostatniej rundzie zostaje null
  };

  // KROK 11. Jeśli to nie koniec gry, dodajemy następne miasto
  if (!isLastRound) {
    const nextRound = rounds[currentIndex + 1]; // następna runda z listy

    const { data: nextCity } = await supabaseAdmin
      .from("cities")
      .select("id, name")
      .eq("id", nextRound.city_id)
      .single();

    result.next = { id: nextCity.id, name: nextCity.name, round: nextRound.round_number };
  }

  return Response.json(result);
}