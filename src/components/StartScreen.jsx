import Leaderboard from "@/components/Leaderboard";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

// Dane z Game.jsx:
// nick, setNick - wpisany nick i funkcja do jego zmiany
// onStart       - funkcja uruchamiana po wysłaniu formularza
// busy          - true, gdy czekamy na serwer
// error         - tekst błędu (pusty, jeśli wszystko w porządku)
export default function StartScreen({ nick, setNick, onStart, busy, error }) {
  // Przycisk jest zablokowany, gdy czekamy na serwer albo nick jest za krótki
  const buttonDisabled = busy || nick.trim().length < 2;

  return (
    <main className="mx-auto max-w-2xl space-y-6 px-4 py-8">
      {/* Duży baner na górze, na kolorze głównym motywu */}
      <section className="rounded-xl bg-primary p-8 text-center text-primary-foreground">
        <h1 className="font-serif text-4xl font-bold">Gdzie leży to miasto?</h1>
        <p className="mx-auto mt-3 max-w-md opacity-90">
          Pokażemy Ci nazwę polskiego miasta, a Ty zaznaczysz jego położenie na pustej mapie. Masz pięć rund, a im
          mniejszy błąd, tym więcej punktów.
        </p>
      </section>

      {/* Karta z formularzem */}
      <Card>
        <CardHeader>
          <CardTitle className="font-serif text-xl">Zaczynamy</CardTitle>
        </CardHeader>
        <CardContent>
          {/* onSubmit: uruchamia się po kliknięciu przycisku albo naciśnięciu Enter */}
          <form onSubmit={onStart} className="grid gap-3">
            <Label htmlFor="nick">Wpisz swój nick (2–20 znaków)</Label>
            <Input
              id="nick"
              className="bg-white"
              value={nick}
              onChange={(e) => setNick(e.target.value)} // przy każdej literze zapisujemy nick
              minLength={2}
              maxLength={20}
              required
            />
            <Button type="submit" size="lg" disabled={buttonDisabled}>
              {busy ? "Przygotowuję grę…" : "Start"}
            </Button>
          </form>

          {/* Komunikat błędu pokazujemy tylko wtedy, gdy jakiś jest */}
          {error && (
            <Alert variant="destructive" className="mt-4">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      {/* Trzy kafelki z krótką instrukcją */}
      <section className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-lg border bg-card p-4 text-center">
          <p className="text-3xl font-bold text-truth">1</p>
          <p className="mt-1 text-sm">Przeczytaj nazwę miasta</p>
        </div>
        <div className="rounded-lg border bg-card p-4 text-center">
          <p className="text-3xl font-bold text-truth">2</p>
          <p className="mt-1 text-sm">Kliknij na mapie, gdzie ono leży</p>
        </div>
        <div className="rounded-lg border bg-card p-4 text-center">
          <p className="text-3xl font-bold text-truth">3</p>
          <p className="mt-1 text-sm">Sprawdź wynik i zbieraj punkty</p>
        </div>
      </section>

      {/* Ranking na dole strony */}
      <Leaderboard />
    </main>
  );
}