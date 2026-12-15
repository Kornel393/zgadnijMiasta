"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function Leaderboard() {
  // ---------- STAN (to, co React ma zapamiętać) ----------
  const [games, setGames] = useState(null); // lista gier; null = jeszcze się wczytuje
  const [error, setError] = useState(false); // true, gdy nie udało się pobrać rankingu

  // ---------- POBRANIE DANYCH ----------
  // useEffect z pustą tablicą [] uruchamia się raz, zaraz po pokazaniu komponentu
  useEffect(() => {
    async function loadRanking() {
      try {
        const res = await fetch("/api/ranking", { cache: "no-store" }); // no-store: zawsze świeże dane
        const data = await res.json();
        if (!res.ok) {
          setError(true);
          return;
        }
        setGames(data.games);
      } catch (err) {
        setError(true);
      }
    }
    loadRanking();
  }, []);

  // ---------- CO POKAZAĆ ----------
  // Zmienna content przechowuje to, co wyświetlimy w karcie. Zależy od sytuacji:
  let content;

  if (error) {
    // 1. Błąd pobierania
    content = <p className="text-destructive">Nie udało się wczytać rankingu.</p>;
  } else if (games === null) {
    // 2. Dane jeszcze się wczytują
    content = <p className="text-muted-foreground">Wczytuję ranking…</p>;
  } else if (games.length === 0) {
    // 3. Baza jest pusta, nikt nie skończył gry
    content = <p>Nikt jeszcze nie skończył gry. Możesz być pierwszy!</p>;
  } else {
    // 4. Są wyniki: robimy listę wierszy
    content = (
      <ol className="space-y-2">
        {games.map((game, index) => {
          // Trzy pierwsze miejsca dostają podświetlone tło, reszta zwykłe
          let rowClass = "flex items-center gap-3 rounded-lg border bg-card px-3 py-2";
          if (index < 3) {
            rowClass = "flex items-center gap-3 rounded-lg border bg-accent px-3 py-2";
          }

          return (
            <li key={game.id} className={rowClass}>
              {/* Kółko z miejscem w rankingu */}
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
                {index + 1}
              </span>

              {/* Nick gracza */}
              <span className="flex-1 truncate font-medium">{game.nick}</span>

              {/* Wynik */}
              <span className="font-bold text-truth">{game.total_score} pkt</span>
            </li>
          );
        })}
      </ol>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-serif text-xl">Najlepsi gracze (TOP 20)</CardTitle>
      </CardHeader>
      <CardContent>{content}</CardContent>
    </Card>
  );
}