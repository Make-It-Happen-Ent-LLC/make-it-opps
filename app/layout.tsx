import { Analytics } from "@vercel/analytics/next";
import Script from "next/script";
import { gaMeasurementId } from "../lib/analytics";
import "@fontsource/anton/latin-400.css";
import "@fontsource/instrument-serif/latin-400-italic.css";
import "@fontsource/dm-mono/latin-500.css";
import "@fontsource-variable/instrument-sans/wght.css";
import "./globals.css";
export const metadata = { title: "DJ YS — Jordan Townsend", description: "DJ and emcee based in Minneapolis–Saint Paul." };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  // GA only when a real measurement ID is configured in env; absent/malformed
  // renders no gtag at all. Vercel Web Analytics is enabled on the
  // dj-ys-official project and collects via <Analytics/> below.
  const gaId = gaMeasurementId();
  return (
    <html lang="en">
      <body>
        {children}
        <Analytics />
        {gaId ? (
          <>
            <Script src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`} strategy="afterInteractive" />
            <Script id="ga-init" strategy="afterInteractive">
              {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${gaId}');`}
            </Script>
          </>
        ) : null}
      </body>
    </html>
  );
}
