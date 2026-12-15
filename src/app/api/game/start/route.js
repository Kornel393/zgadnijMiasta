import { supabaseAdmin } from "@/lib/supabaseAdmin";
import { isNickValid } from "@/lib/validation";
import { ROUNDS_PER_GAME } from "@/lib/geo";

// Pomocnicza funkcja: zwraca do przeglądarki odpowiedź z błędem
function sendError(message, status) {
  return Response.json({ error: message }, { status: status });
}

export async function POST(req) {
  // KROK 1. Odczytujemy nick wysłany przez przeglądarkę
  const body = await req.json();

  // KROK 2. Sprawdzamy nick (2-20 znaków)
  if (!isNickValid(body.nick)) {
    return sendError("Nick musi mieć od 2 do 20 znaków.", 400);
  }
  const nick = body.nick.trim(); // trim() usuwa spacje z początku i końca

  // KROK 3. Losujemy 5 miast (funkcja pick_random_cities jest w bazie)
  const { data: cities } = await supabaseAdmin.rpc("pick_random_cities", { n: ROUNDS_PER_GAME });

  if (cities === null || cities.length < ROUNDS_PER_GAME) {
    return sendError("Za mało miast w bazie.", 500);
  }

  // KROK 4. Tworzymy nową grę w tabeli games
  const { data: game } = await supabaseAdmin
    .from("games")
    .insert({ nick: nick })
    .select("id")
    .single();

  if (game === null) {
    return sendError("Nie udało się utworzyć gry.", 500);
  }

  // KROK 5. Przygotowujemy 5 rund (każda runda dostaje jedno z wylosowanych miast)
  const rounds = [];
  for (let i = 0; i < cities.length; i++) {
    rounds.push({
      game_id: game.id,
      round_number: i + 1, // numery rund: 1, 2, 3, 4, 5
      city_id: cities[i].id,
    });
  }

  // KROK 6. Zapisujemy rundy w tabeli rounds
  const { error } = await supabaseAdmin.from("rounds").insert(rounds);

  if (error) {
    // nie udało się zapisać rund, więc usuwamy grę, żeby nie została pusta
    await supabaseAdmin.from("games").delete().eq("id", game.id);
    return sendError("Nie udało się utworzyć rund.", 500);
  }

  // KROK 7. Odsyłamy do przeglądarki id gry i pierwsze miasto
  // (współrzędne miasta zostają na serwerze, przeglądarka dostaje tylko nazwę)//
  return Response.json({
    gameId: game.id,
    city: { id: cities[0].id, name: cities[0].name, round: 1 },
  });
}