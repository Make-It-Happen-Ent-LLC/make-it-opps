import "./globals.css";
export const metadata = { title: "DJ YS — local json-render preview", description: "Standalone DJ YS catalog/spec preview (local only)" };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
