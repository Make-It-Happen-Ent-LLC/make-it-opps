import "@fontsource/anton/latin-400.css";
import "@fontsource/instrument-serif/latin-400-italic.css";
import "@fontsource/dm-mono/latin-500.css";
import "@fontsource-variable/instrument-sans/wght.css";
import "./globals.css";
export const metadata = { title: "DJ YS — Jordan Townsend", description: "DJ and emcee based in Minneapolis–Saint Paul." };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
