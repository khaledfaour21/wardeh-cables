import type { AppProps } from "next/app";
import "@fontsource/cairo/arabic-800.css";
import "@fontsource/montserrat/latin-700.css";
import "@fontsource/montserrat/latin-800.css";
import "../styles/globals.css";
import "../styles/cable-showcase.css";
export default function App({ Component, pageProps }: AppProps) {
  return <Component {...pageProps} />;
}
