import { GeistSans } from "geist/font/sans";
import "@fontsource/jetbrains-mono/400.css";
import "./style.css";
export const metadata = {
  metadataBase: new URL(
    process.env.SITE_URL ||
      (process.env.VERCEL_PROJECT_PRODUCTION_URL
        ? "https://" + process.env.VERCEL_PROJECT_PRODUCTION_URL
        : "http://127.0.0.1:3000"),
  ),
  title: "DeepTrace • Media forensics",
  description: "Investigate the digital. Understand the authentic.",
  openGraph: {
    title: "DeepTrace",
    description: "A private media investigation workspace.",
    images: ["/preview.png"],
  },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={GeistSans.className}>{children}</body>
    </html>
  );
}
