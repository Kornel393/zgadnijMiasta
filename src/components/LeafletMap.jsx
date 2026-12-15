"use client";

import { useEffect } from "react";
import { CircleMarker, MapContainer, Polyline, TileLayer, Tooltip, useMap, useMapEvents } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { POLAND_BOUNDS } from "@/lib/geo";

// Kolory na mapie (pasują do motywu z globals.css). Zmienisz je tutaj w jednym miejscu.
const GUESS_COLOR = "#b3412c"; // znacznik gracza: ceglasta czerwień
const TRUTH_COLOR = "#2f7d4f"; // prawdziwe miasto: zieleń
const LINE_COLOR = "#2b2a22"; // linia między nimi: ciemny brąz

// Komponent pomocniczy 1: reaguje na kliknięcie w mapę.
// Niczego nie rysuje (dlatego zwraca null), tylko nasłuchuje kliknięć.
function ClickHandler({ locked, onPick }) {
  useMapEvents({
    click(e) {
      // Gdy mapa jest zablokowana (po zatwierdzeniu strzału), ignorujemy kliknięcia
      if (!locked) {
        onPick({ lat: e.latlng.lat, lng: e.latlng.lng });
      }
    },
  });
  return null;
}

// Komponent pomocniczy 2: po strzale przybliża mapę tak, żeby było widać oba punkty.
function FitToResult({ guess, truth }) {
  const map = useMap(); // dostęp do obiektu mapy

  // useEffect uruchamia się za każdym razem, gdy zmieni się guess albo truth
  useEffect(() => {
    if (guess && truth) {
      map.fitBounds(
        [
          [guess.lat, guess.lng],
          [truth.lat, truth.lng],
        ],
        { padding: [60, 60], maxZoom: 9 }, // margines wokół punktów i limit przybliżenia
      );
    }
  }, [guess, truth, map]);

  return null;
}

// Główny komponent mapy
export default function LeafletMap({ guess, truth, locked, onPick }) {
  return (
    <MapContainer
      center={[52.1, 19.4]} // środek Polski
      zoom={6}
      minZoom={6} // nie da się oddalić bardziej
      maxBounds={POLAND_BOUNDS} // nie da się odsunąć mapy poza Polskę
      maxBoundsViscosity={1} // 1 = granica "twarda"
      style={{ height: "100%", width: "100%" }}
    >
      {/* Podkład mapy: szara mapa Esri bez nazw miast, żeby nie zdradzała odpowiedzi */}
      <TileLayer
        url="https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}"
        attribution="Tiles &copy; Esri"
        maxNativeZoom={16}
      />

      {/* Komponenty pomocnicze (nic nie rysują) */}
      <ClickHandler locked={locked} onPick={onPick} />
      <FitToResult guess={guess} truth={truth} />

      {/* Przerywana linia: tylko gdy są oba punkty (po strzale) */}
      {guess && truth && (
        <Polyline
          positions={[
            [guess.lat, guess.lng],
            [truth.lat, truth.lng],
          ]}
          pathOptions={{ color: LINE_COLOR, weight: 3, dashArray: "8 8" }}
        />
      )}

      {/* Znacznik gracza: pojawia się po pierwszym kliknięciu */}
      {guess && (
        <CircleMarker
          center={[guess.lat, guess.lng]}
          radius={10}
          pathOptions={{ color: "#fff", weight: 3, fillColor: GUESS_COLOR, fillOpacity: 1 }}
        >
          <Tooltip direction="top" offset={[0, -8]}>
            Twój typ
          </Tooltip>
        </CircleMarker>
      )}

      {/* Prawdziwe położenie miasta: pojawia się dopiero po zatwierdzeniu strzału */}
      {truth && (
        <CircleMarker
          center={[truth.lat, truth.lng]}
          radius={10}
          pathOptions={{ color: "#fff", weight: 3, fillColor: TRUTH_COLOR, fillOpacity: 1 }}
        >
          <Tooltip direction="top" offset={[0, -8]} permanent>
            {truth.name}
          </Tooltip>
        </CircleMarker>
      )}
    </MapContainer>
  );
}