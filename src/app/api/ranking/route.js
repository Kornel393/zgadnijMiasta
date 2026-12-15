import { supabaseAdmin } from "@/lib/supabaseAdmin";

export async function GET() {
  // KROK 1. Pobieramy z bazy 20 najlepszych zakończonych gier
  const { data, error } = await supabaseAdmin
    .from("games") // tabela games
    .select("id, nick, total_score") // tylko te trzy kolumny
    .eq("status", "finished") // tylko gry zakończone
    .order("total_score", { ascending: false }) // najwięcej punktów na górze
    .order("finished_at", { ascending: true }) // przy remisie wygrywa ten, kto skończył wcześniej
    .limit(20); // maksymalnie 20 wyników

  // KROK 2. Jeśli baza zwróciła błąd, odsyłamy informację o błędzie
  if (error) {
    return Response.json({ error: "Nie udało się wczytać rankingu." }, { status: 500 });
  }

  // KROK 3. Wszystko dobrze, odsyłamy listę gier do przeglądarki
  return Response.json({ games: data });
}