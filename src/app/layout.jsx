// Importujemy style całej aplikacji (Tailwind i własne style)
import "./globals.css";

// Metadane strony: tekst na karcie przeglądarki i opis dla wyszukiwarek
export const metadata = {
  title: "Gdzie leży to miasto? Gra z mapą Polski",
  description: "Wylosujemy polskie miasto, a Ty wskaż na mapie, gdzie się ono znajduje.",
};

// Ustawienia widoku na telefonach: szerokość ekranu i brak powiększenia na starcie
export const viewport = { width: "device-width", initialScale: 1 };

// Główny układ strony. Wszystkie strony aplikacji są wyświetlane w miejscu {children}
export default function RootLayout({ children }) {
  return (
    <html lang="pl">
      <body>{children}</body>
    </html>
  );
}