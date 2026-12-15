import Leaderboard from "@/components/Leaderboard";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ROUNDS_PER_GAME } from "@/lib/geo";

export default function EndScreen({ nick, totalScore, results, onRestart }) {
  // Maksymalny wynik w grze: 5 rund po 5000 punktów
  const maxScore = ROUNDS_PER_GAME * 5000;

  // Szukamy najlepszej rundy (tej z największą liczbą punktów)
  let bestIndex = 0;
  for (let i = 0; i < results.length; i++) {
    if (results[i].score > results[bestIndex].score) {
      bestIndex = i;
    }
  }

  return (
    <main className="mx-auto max-w-2xl space-y-6 px-4 py-8">
      {/* Duży blok z wynikiem, na kolorze głównym motywu */}
      <section className="rounded-xl bg-primary p-8 text-center text-primary-foreground">
        <p className="text-sm uppercase tracking-widest opacity-80">Koniec gry</p>
        <h1 className="mt-2 font-serif text-3xl font-bold">Dobra robota, {nick.trim()}!</h1>
        <p className="mt-6 text-7xl font-bold">{totalScore}</p>
        <p className="mt-1 opacity-80">punktów z {maxScore}</p>
      </section>

      {/* Lista rund: każda runda to osobny wiersz-kafelek */}
      <Card>
        <CardHeader>
          <CardTitle className="font-serif text-xl">Twoje rundy</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {results.map((result, index) => (
            <div
              key={index}
              className={
                index === bestIndex
                  ? "flex items-center gap-4 rounded-lg border bg-accent p-3"
                  : "flex items-center gap-4 rounded-lg border bg-card p-3"
              }
            >
              {/* Kółko z numerem rundy */}
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary font-bold text-primary-foreground">
                {index + 1}
              </div>

              {/* Nazwa miasta i odległość */}
              <div className="flex-1">
                <p className="font-semibold">{result.city}</p>
                <p className="text-sm text-muted-foreground">{result.distanceKm} km od celu</p>
              </div>

              {/* Punkty z tej rundy; przy najlepszej rundzie dodatkowy podpis */}
              <div className="text-right">
                <p className="text-xl font-bold text-truth">+{result.score}</p>
                {index === bestIndex && <p className="text-xs text-muted-foreground">najlepsza runda</p>}
              </div>
            </div>
          ))}

          <Button size="lg" className="w-full" onClick={onRestart}>
            Zagraj jeszcze raz
          </Button>
        </CardContent>
      </Card>

      {/* Ranking na dole strony */}
      <Leaderboard />
    </main>
  );
}