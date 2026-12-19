import type { Metadata, Viewport } from "next";
import { Geist_Mono } from "next/font/google";
import localFont from "next/font/local";
import { Intro } from "@/components/site/Intro";
import { Keyboard } from "@/components/site/Keyboard";
import { introScript } from "@/components/site/intro-script";
import { locales } from "@/i18n/config";
import { alternatesFor, siteUrl } from "@/i18n/alternates";
import { getDictionary, getLocale } from "@/i18n/get-dictionary";
import { siteContent } from "./data";
import "../globals.css";

// Switzer (Indian Type Foundry, Fontshare, ITF Free Font License: src/fonts/Switzer-LICENSE.txt),
// self-hosted. Geist Mono comes from Google Fonts under the SIL Open Font License.
const switzer = localFont({
  src: "../../fonts/Switzer-Variable.woff2",
  variable: "--font-switzer",
  weight: "100 900",
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export const viewport: Viewport = { themeColor: "#070708", colorScheme: "dark" };

export async function generateMetadata(): Promise<Metadata> {
  const [dict, locale] = await Promise.all([getDictionary(), getLocale()]);
  return {
    metadataBase: siteUrl,
    title: { default: dict.meta.title, template: `%s · ${dict.meta.title}` },
    description: dict.meta.description,
    alternates: alternatesFor(locale),
    openGraph: { title: dict.meta.title, description: dict.meta.description, locale: locale === "es" ? "es_ES" : "en_GB", type: "website" },
  };
}

export default async function RootLayout({ children }: LayoutProps<"/[lang]">) {
  const [locale, dict] = await Promise.all([getLocale(), getDictionary()]);
  const { projects, jobs } = await siteContent(locale);
  return (
    <html
      lang={locale}
      className={`${switzer.variable} ${geistMono.variable} antialiased`}
      // The intro script below may mark <html> before React hydrates it.
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: introScript }} />
      </head>
      <body className="bg-frame font-sans text-fg">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-key focus:bg-signal focus:px-3 focus:py-2 focus:text-on-signal">
          {dict.nav.skip}
        </a>
        <div id="site">{children}</div>
        <Keyboard
          locale={locale}
          projects={projects.map((p) => ({ slug: p.slug, title: p.data.title }))}
          copy={{ ...dict.keyboard, home: dict.nav.home, sections: { work: dict.nav.work, journey: dict.nav.journey, education: dict.nav.education, about: dict.nav.about, contact: dict.nav.contact } }}
        />
        <Intro copy={dict.intro} projects={projects.length} jobs={jobs.length} />
      </body>
    </html>
  );
}
