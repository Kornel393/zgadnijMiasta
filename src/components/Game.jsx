"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import EndScreen from "@/components/EndScreen";
import StartScreen from "@/components/StartScreen";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { ROUNDS_PER_GAME } from "@/lib/geo";

// Mapę ładujemy dopiero w przeglądarce (Leaflet nie działa na serwerze)
const LeafletMap = dynamic(() => import("./LeafletMap"), { ssr: false });

// Funkcja pomocnicza: wysyła dane do naszego API i zwraca odpowiedź.
// Jeśli serwer odpowie błędem, rzucamy wyjątek z jego komunikatem.
async function sendPost(url, data) {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  const json = await res.json();
  if (!res.ok) {
    throw new Error(json.error);
  }
  return json;
}

export default function Game() {
  // ---------- STAN APLIKACJI (to, co React ma zapamiętać) ----------

  // Faza gry: "start" -> "guessing" -> "revealed" -> (kolejna runda) ... -> "finished"
  const [phase, setPhase] = useState("start");

  const [nick, setNick] = useState(""); // nick gracza
  const [error, setError] = useState(""); // komunikat błędu
  const [busy, setBusy] = useState(false); // true, gdy czekamy na serwer

  const [gameId, setGameId] = useState(null); // id gry z bazy
  const [city, setCity] = useState(null); // aktualne miasto: { id, name, round }
  const [guess, setGuess] = useState(null); // kliknięcie gracza: { lat, lng }
  const [reveal, setReveal] = useState(null); // odpowiedź serwera po strzale
  const [totalScore, setTotalScore] = useState(0); // suma punktów
  const [results, setResults] = useState([]); // wyniki wszystkich rund

  // ---------- FUNKCJE ----------

  // Rozpoczęcie gry (po kliknięciu "Zacznij grę")
  async function startGame(e) {
    e.preventDefault(); // zapobiega przeładowaniu strony po wysłaniu formularza
    setError("");
    setBusy(true);
    try {
      const data = await sendPost("/api/game/start", { nick: nick });
      setGameId(data.gameId);
      setCity(data.city);
      setGuess(null);
      setReveal(null);
      setTotalScore(0);
      setResults([]);
      setPhase("guessing");
    } catch (err) {
      setError(err.message);
    }
    setBusy(false);
  }

  // Wysłanie strzału (po kliknięciu "Zatwierdź")
  async function sendGuess() {
    setError("");
    setBusy(true);
    try {
      const data = await sendPost("/api/game/guess", {
        gameId: gameId,
        lat: guess.lat,
        lng: guess.lng,
      });
      // Zapamiętujemy wynik tej rundy do podsumowania na końcu
      const newResult = { city: data.truth.name, distanceKm: data.distanceKm, score: data.score };
      setReveal(data);
      setTotalScore(data.totalScore);
      setResults([...results, newResult]); // stare wyniki + nowy
      setPhase("revealed");
    } catch (err) {
      setError(err.message);
    }
    setBusy(false);
  }

  // Przejście do następnej rundy albo do podsumowania
  function goToNextRound() {
    if (reveal.next === null) {
      setPhase("finished"); // to była ostatnia runda
      return;
    }
    setCity(reveal.next);
    setGuess(null);
    setReveal(null);
    setPhase("guessing");
  }

  // ---------- CO POKAZAĆ NA EKRANIE ----------

  // Ekran startowy
  if (phase === "start") {
    return <StartScreen nick={nick} setNick={setNick} onStart={startGame} busy={busy} error={error} />;
  }

  // Ekran końcowy
  if (phase === "finished") {
    return <EndScreen nick={nick} totalScore={totalScore} results={results} onRestart={() => setPhase("start")} />;
  }

  // Kropki pokazujące postęp: wypełnione = zakończone rundy, jasna = obecna runda
  const dots = [];
  for (let i = 1; i <= ROUNDS_PER_GAME; i++) {
    let dotClass = "h-2.5 w-2.5 rounded-full bg-primary-foreground opacity-30"; // runda jeszcze przed nami
    if (i < city.round) {
      dotClass = "h-2.5 w-2.5 rounded-full bg-primary-foreground"; // runda skończona
    }
    if (i === city.round) {
      dotClass = "h-2.5 w-2.5 rounded-full bg-accent"; // runda trwająca
    }
    dots.push(<span key={i} className={dotClass} />);
  }

  // Ekran rundy: góra (nazwa miasta), środek (mapa), dół (przyciski)
  return (
    <div className="flex h-dvh flex-col">
      {/* GÓRA: ciemny pasek z nazwą miasta */}
      <header className="flex items-center justify-between gap-3 bg-primary px-4 py-3 text-primary-foreground">
        <div className="text-sm">
          <p className="opacity-70">Punkty</p>
          <p className="text-xl font-bold">{totalScore}</p>
        </div>

        <div className="text-center">
          <h1 className="font-serif text-3xl font-bold sm:text-4xl">{city.name}</h1>
          <div className="mt-2 flex justify-center gap-2">{dots}</div>
        </div>

        <div className="text-right text-sm">
          <p className="opacity-70">Runda</p>
          <p className="text-xl font-bold">
            {city.round}/{ROUNDS_PER_GAME}
          </p>
        </div>
      </header>

      {/* ŚRODEK: mapa */}
      <div className="relative min-h-0 flex-1">
        <LeafletMap
          guess={guess}
          truth={reveal ? reveal.truth : null}
          locked={phase === "revealed"}
          onPick={setGuess}
        />
      </div>

      {/* DÓŁ: podpowiedź i przyciski */}
      <footer className="flex flex-wrap items-center justify-between gap-3 border-t bg-card px-4 py-4">
        {/* Faza zgadywania */}
        {phase === "guessing" && (
          <>
            <span className="text-sm text-muted-foreground">
              {guess ? "Kliknij ponownie, aby przesunąć znacznik." : "Kliknij na mapie miejsce, w którym leży to miasto."}
            </span>
            <Button size="lg" className="w-full sm:w-auto" onClick={sendGuess} disabled={guess === null || busy}>
              {busy ? "Liczę…" : "Sprawdź"}
            </Button>
          </>
        )}

        {/* Faza po strzale: pokazujemy wynik */}
        {phase === "revealed" && (
          <>
            <span>
              Pudło o <strong className="text-truth">{reveal.distanceKm} km</strong>, zdobywasz{" "}
              <strong>{reveal.score} pkt</strong>
            </span>
            <Button size="lg" className="w-full sm:w-auto" onClick={goToNextRound}>
              {reveal.next === null ? "Pokaż wynik końcowy" : "Dalej"}
            </Button>
          </>
        )}

        {/* Komunikat błędu (jeśli jakiś jest) */}
        {error && (
          <Alert variant="destructive" className="w-full">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
      </footer>
    </div>
  );
}