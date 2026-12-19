import type { Metadata } from "next";
import { HomeAside } from "@/components/site/Aside";
import { About, BenchCards, Contact, Education, Footer, Hero, Journey, WorkGrid } from "@/components/site/Home";
import { alternatesFor } from "@/i18n/alternates";
import { getDictionary, getLocale } from "@/i18n/get-dictionary";
import { homePath } from "@/lib/routes";
import { siteContent } from "./data";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { alternates: alternatesFor(locale) };
}

// The home page: who on the left; the statement, the measured results and the work on the right.
export default async function Home() {
  const [locale, dict] = await Promise.all([getLocale(), getDictionary()]);
  const { projects, jobs, studies } = await siteContent(locale);
  const other = locale === "es" ? "en" : "es";
  return (
    <div className="shell">
        <aside className="shell-aside">
          <HomeAside locale={locale} dict={dict} alternate={homePath(other)} name={dict.meta.title} />
        </aside>
        <main id="main" className="shell-main">
          <Hero locale={locale} dict={dict} />
          <BenchCards projects={projects} locale={locale} dict={dict} />
          <WorkGrid projects={projects} locale={locale} dict={dict} />
          <Journey jobs={jobs} locale={locale} dict={dict} />
          <Education studies={studies} locale={locale} dict={dict} />
          <About locale={locale} dict={dict} />
          <Contact locale={locale} dict={dict} />
          <Footer dict={dict} />
        </main>
    </div>
  );
}
